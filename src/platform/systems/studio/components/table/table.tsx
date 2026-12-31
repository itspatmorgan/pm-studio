import * as React from 'react';
import { ArrowDown02Icon, ArrowUp02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from '#studio/runtime';
import { Button } from '../button/index.ts';

/** `stickyHeader` keeps the header in view while the page scrolls. The table then can't scroll sideways by itself, so give
 * its columns widths that fit. */
function Table({ className, stickyHeader, ...props }: React.ComponentProps<'table'> & { stickyHeader?: boolean }) {
  return (
    <div
      data-slot='table-container'
      data-sticky-header={stickyHeader || undefined}
      className={cn('group/table relative w-full', !stickyHeader && 'overflow-x-auto')}
    >
      <table data-slot='table' className={cn('w-full caption-bottom text-sm', className)} {...props} />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot='table-header' className={cn('[&_tr]:border-b', className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return <tbody data-slot='table-body' className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot='table-footer'
      className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot='table-row'
      className={cn(
        'border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted',
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot='table-head'
      className={cn(
        'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0',
        // Its line is drawn inside it, since a stuck cell leaves its row's border behind.
        'group-data-sticky-header/table:sticky group-data-sticky-header/table:top-(--studio-bar-room,0rem) group-data-sticky-header/table:z-10 group-data-sticky-header/table:bg-background group-data-sticky-header/table:shadow-[inset_0_-1px_var(--border)]',
        className,
      )}
      {...props}
    />
  );
}

/** A header that sorts by its column. `sorted` is how the table is sorted by it now, if it is. */
function TableSortHead({
  sorted,
  onSort,
  align = 'left',
  children,
  ...props
}: Omit<React.ComponentProps<'th'>, 'align'> & {
  sorted?: 'ascending' | 'descending';
  onSort(): void;
  align?: 'left' | 'right';
}) {
  return (
    <TableHead aria-sort={sorted ?? 'none'} {...props}>
      <div className={cn('flex', align === 'right' && 'justify-end')}>
        <Button
          variant='ghost'
          size='sm'
          onClick={onSort}
          className={cn('group/sort', align === 'right' ? '-mr-2.5 flex-row-reverse' : '-ml-2.5')}
        >
          {children}
          <HugeiconsIcon
            icon={sorted === 'ascending' ? ArrowUp02Icon : ArrowDown02Icon}
            aria-hidden
            className={cn(
              'text-muted-foreground',
              !sorted && 'opacity-0 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100',
            )}
          />
        </Button>
      </div>
    </TableHead>
  );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot='table-cell'
      className={cn('p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0', className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption data-slot='table-caption' className={cn('mt-4 text-sm text-muted-foreground', className)} {...props} />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableSortHead, TableRow, TableCell, TableCaption };
