import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortHead,
} from '@/platform/systems/studio/components/table';

export const Default = () => (
  <div className='w-full max-w-md rounded-lg border border-border'>
    <Table>
      <TableHeader>
        <TableRow className='hover:bg-transparent'>
          <TableHead>Prop</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Default</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className='font-mono text-xs'>variant</TableCell>
          <TableCell className='font-mono text-xs'>string</TableCell>
          <TableCell className='font-mono text-xs'>"default"</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className='font-mono text-xs'>disabled</TableCell>
          <TableCell className='font-mono text-xs'>boolean</TableCell>
          <TableCell className='font-mono text-xs text-muted-foreground'>—</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
);

const FILES = [
  { name: 'Opening', size: 24 },
  { name: 'Street', size: 12 },
  { name: 'Bells', size: 3 },
];
export const Sortable = () => {
  const [by, setBy] = useState<'name' | 'size'>('size');
  const [down, setDown] = useState(true);
  const sort = (next: 'name' | 'size') => {
    setDown(next === by ? !down : next === 'size');
    setBy(next);
  };
  const sorted = (column: 'name' | 'size') => (column === by ? (down ? 'descending' : 'ascending') : undefined);
  const files = FILES.toSorted(
    (a, b) => (down ? -1 : 1) * (by === 'size' ? a.size - b.size : a.name.localeCompare(b.name)),
  );
  return (
    <div className='w-full max-w-md'>
      <Table>
        <TableHeader>
          <TableRow className='hover:bg-transparent'>
            <TableSortHead sorted={sorted('name')} onSort={() => sort('name')}>
              Name
            </TableSortHead>
            <TableSortHead align='right' sorted={sorted('size')} onSort={() => sort('size')}>
              Size
            </TableSortHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {files.map(({ name, size }) => (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
              <TableCell className='text-right tabular-nums'>{size} MB</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
