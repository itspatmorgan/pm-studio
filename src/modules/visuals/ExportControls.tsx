// The controls every export uses: Export options (the sizes and themes files are drawn at, remembered in this browser),
// and the two actions, Download and Save to project, which say where the files go. Overview shows them in its
// selection bar; menus offer the same actions with the options shown beside them.
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, CloudUploadIcon, Download01Icon } from '@hugeicons/core-free-icons';
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#studio/components';
import { optionsLabel, useExportOptions, type ExportOptions } from './exporting.ts';
import type { Scale, Theme } from './saved.ts';

const SCALES: { value: Scale; label: string }[] = [
  { value: 1, label: '1× · the format’s size' },
  { value: 2, label: '2× · twice the pixels' },
];
const THEMES: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

// A choice toggled in or out of a list, keeping at least one.
const toggled = <T,>(list: T[], value: T) => (list.includes(value) ? (list.length > 1 ? list.filter(v => v !== value) : list) : [...list, value]);

/** Export options as a menu: a button showing the current choice, with the sizes and themes to draw at. */
export function ExportOptionsMenu() {
  const [options, setOptions] = useExportOptions();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='ghost' size='sm' aria-label={`Export options: ${optionsLabel(options)}`}>
            {optionsLabel(options)}
            <HugeiconsIcon icon={ArrowDown01Icon} data-icon='inline-end' />
          </Button>
        }
      />
      <DropdownMenuContent align='end' side='top' className='min-w-48'>
        <ExportOptionItems options={options} onChange={setOptions} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ExportOptionItems({ options, onChange }: { options: ExportOptions; onChange: (next: ExportOptions) => void }) {
  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Size</DropdownMenuLabel>
        {SCALES.map(({ value, label }) => (
          <DropdownMenuCheckboxItem
            key={value}
            checked={options.scales.includes(value)}
            closeOnClick={false}
            onCheckedChange={() => onChange({ ...options, scales: toggled(options.scales, value) })}
          >
            {label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        {THEMES.map(({ value, label }) => (
          <DropdownMenuCheckboxItem
            key={value}
            checked={options.themes.includes(value)}
            closeOnClick={false}
            onCheckedChange={() => onChange({ ...options, themes: toggled(options.themes, value) })}
          >
            {label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuGroup>
    </>
  );
}

/** Download and Save to project, side by side. Save is left out when it isn't offered (Media off, or not a maintainer). */
export function ExportButtons({ onDownload, onSave }: { onDownload: () => void; onSave?: () => void }) {
  return (
    <>
      <Button variant='outline' size='sm' onClick={onDownload} title='Draw the files and download them to this computer. Nothing is kept in the studio.'>
        <HugeiconsIcon icon={Download01Icon} data-icon='inline-start' />
        Download
      </Button>
      {onSave && (
        <Button size='sm' onClick={onSave} title='Draw the files and keep them with the project, in the cloud for everyone with access to the repository.'>
          <HugeiconsIcon icon={CloudUploadIcon} data-icon='inline-start' />
          Save to project
        </Button>
      )}
    </>
  );
}
