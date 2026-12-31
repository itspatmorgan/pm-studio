import { Skeleton } from '@/platform/systems/studio/components/skeleton';

export const Default = () => (
  <div role='status' aria-label='Loading' className='flex items-center gap-3'>
    <Skeleton className='h-7 w-11' />
    <Skeleton className='h-4 w-40' />
  </div>
);
