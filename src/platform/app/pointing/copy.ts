// What's open and selected as words to paste, for an agent that can't reach this studio, such as one in the cloud.
import { toast } from '@/platform/systems/studio/components/toast';
import type { Here } from './pointing';

type Told = Omit<Here, 'pointedAt'> & {
  pointedAt?: { name: string; view?: string; written: { name: string; at: string }[] };
};

async function words() {
  const reply = await fetch('/__studio/here');
  const { here } = (await reply.json()) as { here: Told };
  const { title: _, address: __, file, type: ___, pointedAt, ...rest } = here;
  return [
    file && `In ${pointedAt?.view ?? file}`,
    pointedAt && `Pointing at: ${pointedAt.name}`,
    ...(pointedAt?.written ?? []).map(({ name, at }) => `- ${name}, ${at}`),
    ...Object.entries(rest).map(
      ([key, value]) => `${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
    ),
  ]
    .filter(Boolean)
    .join('\n');
}

/** Copies it, and says whether it did. A copy that fails says so itself. */
export async function copyHere() {
  try {
    // Given as a promise, since Safari only lets a page copy while it's handling the click.
    await navigator.clipboard.write([
      new ClipboardItem({ 'text/plain': words().then(text => new Blob([text], { type: 'text/plain' })) }),
    ]);
    return true;
  } catch {
    toast.add({ title: 'Couldn’t copy. Try again.' });
    return false;
  }
}
