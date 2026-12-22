// What the maker does on the live street: hands out invites to build with Nano Banana, and takes guests' houses down.
import { useEffect, useState } from 'react';
import { makePass, type Pass, passes, removeOnline, savedOnline, switchPass } from '@module/functions';
import { Button } from '@/systems/material/components/button';
import { TextField } from '@/systems/material/components/text-field';
import { filesOf } from '../_data/guestHouses';
import type { SavedHouse } from '../_data/savedHouses';
import { inviteLink } from '../_lib/invite';
import { useCopyLink } from '../_lib/useCopyLink';
import meta from '../meta.json';
import { Note, Row, Section } from './MakerParts';

const HOUSES_EACH = 5;
const MOST_NAME = 28;
const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'That didn’t work. Try again.');

function CopyInvite({ link }: { link: string }) {
  const { copied, copy, reset } = useCopyLink(link);
  // biome-ignore lint/correctness/useExhaustiveDependencies: timed from the copy, not from each render.
  useEffect(() => {
    if (copied !== 'yes') return;
    const timer = window.setTimeout(reset, 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);
  // Where nothing can copy for them, it's there to copy by hand.
  if (copied === 'failed')
    return <TextField label="Copy this link" readOnly autoFocus value={link} className="w-[240px]" onFocus={event => event.target.select()} />;
  return (
    <Button variant="tonal" icon={copied ? 'check' : undefined} onClick={() => void copy()}>
      {copied ? 'Copied' : 'Copy link'}
    </Button>
  );
}

export function LiveStreet({ address }: { /** The street's own address on any site. */ address: string }) {
  const [live, setLive] = useState<{ invites: Pass[]; cents: number; site: string; houses: SavedHouse[] } | null>(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [tries, setTries] = useState(0);
  const [asked, setAsked] = useState<string | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `tries` asks again.
  useEffect(() => {
    let isOpen = true;
    setError('');
    Promise.all([passes(meta), savedOnline(meta, '_houses')]).then(
      ([{ passes: invites, cents, site }, files]) =>
        isOpen && setLive({ invites, cents, site, houses: files.map(file => JSON.parse(file.content) as SavedHouse) }),
      problem => isOpen && setError(messageOf(problem)),
    );
    return () => {
      isOpen = false;
    };
  }, [tries]);

  /** Changes the live site, and then what's shown here. */
  const change = async (act: () => Promise<Partial<NonNullable<typeof live>>>) => {
    setIsBusy(true);
    setError('');
    try {
      const next = await act();
      setLive(now => now && { ...now, ...next });
    } catch (problem) {
      setError(messageOf(problem));
    }
    setIsBusy(false);
  };

  if (!live)
    return (
      <div className="flex flex-col items-start gap-2">
        <Note isAlert={Boolean(error)}>{error ? 'The live street couldn’t be reached.' : 'Checking the live street…'}</Note>
        {error && (
          <Button variant="tonal" onClick={() => setTries(tries + 1)}>
            Try again
          </Button>
        )}
      </div>
    );

  const { invites, houses, site } = live;
  const invite = () =>
    change(async () => {
      const { token } = await makePass(meta, name, HOUSES_EACH);
      setName('');
      return { invites: [{ token, name: name.trim(), uses: HOUSES_EACH, isOff: false, madeAt: Date.now(), calls: {} }, ...invites] };
    });

  return (
    <>
      <section className="flex flex-col gap-4">
        <Note>
          Each link lets someone build {HOUSES_EACH} houses on the live street. {dollars(live.cents)} spent this month.
        </Note>
        <form
          onSubmit={event => {
            event.preventDefault();
            if (name.trim() && !isBusy) void invite();
          }}
        >
          <TextField
            label="Who it’s for"
            value={name}
            maxLength={MOST_NAME}
            autoComplete="off"
            onChange={event => setName(event.target.value)}
            trailing={
              <Button type="submit" disabled={!name.trim() || isBusy}>
                Invite
              </Button>
            }
          />
        </form>
        {error && <Note isAlert>{error}</Note>}
        {invites.length > 0 && (
          <ul>
            {invites.map(pass => (
              <Row key={pass.token} title={pass.name} status={`${pass.calls.tile ?? 0} of ${pass.uses} built${pass.isOff ? ', turned off' : ''}`}>
                {!pass.isOff && <CopyInvite link={inviteLink(new URL(address, site).href, pass.token)} />}
                <Button
                  variant="text"
                  className={pass.isOff ? '-mr-4' : 'min-[600px]:-mr-4'}
                  disabled={isBusy}
                  aria-label={`Turn ${pass.isOff ? 'on' : 'off'} ${pass.name}’s invite`}
                  onClick={() =>
                    change(async () => {
                      await switchPass(meta, pass.token, !pass.isOff);
                      return { invites: invites.map(each => (each.token === pass.token ? { ...each, isOff: !pass.isOff } : each)) };
                    })
                  }
                >
                  {pass.isOff ? 'Turn on' : 'Turn off'}
                </Button>
              </Row>
            ))}
          </ul>
        )}
      </section>

      {houses.length > 0 && (
        <Section title="Guests’ houses">
          <ul>
            {houses.map(house => {
              const isAsked = asked === house.id;
              return (
                <Row
                  key={house.id}
                  title={house.title}
                  status={isAsked ? 'Take it down for good? This can’t be undone.' : house.creatorName ? `By ${house.creatorName}` : 'No name given'}
                >
                  {isAsked && (
                    <Button variant="text" onClick={() => setAsked(null)}>
                      Keep
                    </Button>
                  )}
                  <Button
                    variant={isAsked ? 'tonal' : 'text'}
                    className={isAsked ? undefined : '-mr-4'}
                    disabled={isBusy}
                    onClick={() => {
                      if (!isAsked) return setAsked(house.id);
                      return change(async () => {
                        await removeOnline(meta, Object.values(filesOf(house.id)));
                        return { houses: houses.filter(each => each.id !== house.id) };
                      });
                    }}
                  >
                    Take down
                  </Button>
                </Row>
              );
            })}
          </ul>
        </Section>
      )}
    </>
  );
}
