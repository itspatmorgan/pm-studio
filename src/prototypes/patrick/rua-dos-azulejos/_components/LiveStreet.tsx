// What the maker does on the live street: hands out invites to build with Nano Banana, and takes guests' houses down.
import { useEffect, useState } from 'react';
import { makePass, type Pass, passes, removeOnline, savedOnline, switchPass } from '@module/functions';
import { Button } from '@/systems/material/components/button';
import { TextField } from '@/systems/material/components/text-field';
import { filesOf } from '../_data/guestHouses';
import type { SavedHouse } from '../_data/savedHouses';
import { inviteLink } from '../_lib/invite';
import meta from '../meta.json';
import styles from './MakerSheet.module.css';

const HOUSES_EACH = 5;
const MOST_NAME = 28;
const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'That didn’t work. Try again.');

function CopyInvite({ link }: { link: string }) {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  return copied === 'failed' ? (
    <input className={styles.link} readOnly value={link} aria-label="Invite link" onFocus={event => event.target.select()} />
  ) : (
    <Button
      variant="tonal"
      onClick={() =>
        navigator.clipboard.writeText(link).then(
          () => setCopied('yes'),
          () => setCopied('failed'),
        )
      }
    >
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
      <section>
        <p className={styles.note} role="status">
          {error ? 'The live street couldn’t be reached.' : 'Checking the live street…'}
        </p>
        {error && (
          <Button variant="text" className={styles.again} onClick={() => setTries(tries + 1)}>
            Try again
          </Button>
        )}
      </section>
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
      <section>
        <p className={styles.note}>
          Each link lets someone build {HOUSES_EACH} houses on the live street. {dollars(live.cents)} spent this month.
        </p>
        <form
          className={styles.invite}
          onSubmit={event => {
            event.preventDefault();
            if (name.trim() && !isBusy) void invite();
          }}
        >
          <TextField label="Who it’s for" value={name} maxLength={MOST_NAME} autoComplete="off" onChange={event => setName(event.target.value)} />
          <Button type="submit" disabled={!name.trim() || isBusy}>
            Invite
          </Button>
        </form>
        {error && (
          <p className={styles.note} role="alert">
            {error}
          </p>
        )}
        <ul>
          {invites.map(pass => (
            <li key={pass.token} className={styles.row}>
              <span className={styles.words}>
                <strong>{pass.name}</strong>
                <small>
                  {pass.calls.tile ?? 0} of {pass.uses} built{pass.isOff && ', turned off'}
                </small>
              </span>
              {!pass.isOff && <CopyInvite link={inviteLink(new URL(address, site).href, pass.token)} />}
              <Button
                variant="text"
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
            </li>
          ))}
        </ul>
      </section>

      {houses.length > 0 && (
        <section>
          <h3>Guests’ houses</h3>
          <ul>
            {houses.map(house => (
              <li key={house.id} className={styles.row}>
                <span className={styles.words}>
                  <strong>{house.title}</strong>
                  <small>{asked === house.id ? 'This can’t be undone.' : house.creatorName ? `By ${house.creatorName}` : 'No name given'}</small>
                </span>
                {asked === house.id && (
                  <Button variant="text" onClick={() => setAsked(null)}>
                    Keep
                  </Button>
                )}
                <Button
                  variant="tonal"
                  disabled={isBusy}
                  onClick={() => {
                    if (asked !== house.id) return setAsked(house.id);
                    return change(async () => {
                      await removeOnline(meta, Object.values(filesOf(house.id)));
                      return { houses: houses.filter(each => each.id !== house.id) };
                    });
                  }}
                >
                  Take down
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
