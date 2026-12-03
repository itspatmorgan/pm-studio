// Exporting from the app. Export on a project's Overview, Export pick on a visual's card menu (ProjectOverview.tsx) and
// Export on a version's menu (VisualPage.tsx) open the Export dialog (ExportDialog.tsx), which lists every file before
// anything is drawn. Exporting asks the module's route (server.ts, export) to draw them at each format's exact size,
// encoded for the web, into the project's exports/ folder, then offers to show them in Finder. Only in a running studio
// on your computer: the deployed site writes no files.
import { callModule, revealInFinder, type Prototype } from '#studio/data';
import { toast } from '#studio/components';
import type { ExportSettings } from './exportPlan.ts';

export const canExport = () => import.meta.env.DEV;

type Answer = { exported: { visual: string; file: string; bytes: number }[]; skipped: { visual: string; reason: string }[] };

export const fileSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Exports `what` (a project's ID, a visual's <project>/<folder>, or a version's ID) from the project `proto`, with these
 * settings; `label` names it while it runs. */
export function exportVisuals(proto: Prototype, what: string[], label: string, settings: ExportSettings) {
  const request = callModule<Answer>('visuals', 'export', {
    what,
    ...settings,
    base: new URL(import.meta.env.BASE_URL, window.location.origin).href,
  }).then(answer => {
    if (!answer.exported.length) throw new Error(answer.skipped.length ? 'Nothing to export: no pick yet.' : 'Nothing to export.');
    return answer;
  });
  void toast
    .promise(request, {
      loading: { title: `Exporting ${label}`, type: 'loading' },
      success: ({ exported }: Answer) => {
        // The file's place in the project, such as exports/hero-1120x720.webp.
        const first = exported[0]!.file.split('/').slice(-2).join('/');
        const total = fileSize(exported.reduce((sum, file) => sum + file.bytes, 0));
        return {
          title: exported.length === 1 ? `Exported ${first} · ${total}` : `Exported ${exported.length} files to exports · ${total}`,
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
