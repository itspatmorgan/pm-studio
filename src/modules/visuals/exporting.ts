// Exporting from the app: Export picks on a project's Overview and Export pick on a visual's card menu
// (ProjectOverview.tsx), and Export PNG on a version's menu (VisualPage.tsx). Each asks the module's route (server.ts,
// export) to draw PNG files at the format's exact size into the project's exports/ folder, in the theme you're looking
// at, then offers to show them in Finder. Only in a running studio on your computer: the deployed site writes no files.
import { callModule, revealInFinder, type Prototype } from '#studio/data';
import { toast } from '#studio/components';

export const canExport = () => import.meta.env.DEV;

type Answer = { exported: { visual: string; file: string }[]; skipped: { visual: string; reason: string }[] };

/** Exports `what` (a project's ID, a visual's <project>/<folder>, or a version's ID) from the project `proto`; `label`
 * names it while it runs. */
export function exportVisuals(proto: Prototype, what: string[], label: string) {
  const request = callModule<Answer>('visuals', 'export', {
    what,
    dark: document.documentElement.classList.contains('dark'),
    base: new URL(import.meta.env.BASE_URL, window.location.origin).href,
  }).then(answer => {
    if (!answer.exported.length) throw new Error(answer.skipped.length ? 'Nothing to export: no pick yet.' : 'Nothing to export.');
    return answer;
  });
  void toast
    .promise(request, {
      loading: { title: `Exporting ${label}`, type: 'loading' },
      success: ({ exported, skipped }: Answer) => {
        // The file's place in the project, such as exports/hero-1120x720.png, or hosted-media/exports/… while Media is on.
        const first = exported[0]!.file.split(/\/src\/visuals\/[^/]+\//).at(-1)!;
        return {
          title: [
            exported.length === 1 ? `Exported ${first}` : `Exported ${exported.length} PNGs to ${first.slice(0, first.lastIndexOf('/'))}`,
            skipped.length && `${skipped.length} with no pick yet`,
          ]
            .filter(Boolean)
            .join(' · '),
          actionProps: { children: 'Show in Finder', onClick: () => void revealInFinder(proto, first) },
        };
      },
      error: (error: unknown) => ({
        title: error instanceof Error ? error.message : 'Couldn’t export.',
        type: 'error',
      }),
    })
    .catch(() => {});
}
