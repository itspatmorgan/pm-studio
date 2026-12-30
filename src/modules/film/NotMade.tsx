// A video's page before its edit is made: that there's nothing to play yet, with a prompt to hand your agent, as an empty view has.
import { useState } from 'react';
import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '#studio/components';

/** `path` is the video's file, from the repository's root. */
export function NotMade({ path }: { path: string }) {
  const prompt = `In ${path}, make a video of `;
  const [copied, setCopied] = useState(false);
  return (
    <div className='flex min-h-0 flex-1 items-center justify-center overflow-auto p-8'>
      <Empty className='max-w-md flex-none border py-10'>
        <EmptyHeader>
          <EmptyTitle>Nothing filmed yet</EmptyTitle>
          <EmptyDescription>Ask your agent to make this video. Describe what it should show and where it will be seen.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className='max-w-none flex-row items-center gap-2 rounded-lg bg-muted py-1.5 pr-1.5 pl-3 text-left'>
          {/* The full path is copied; the shorter one fits the frame. */}
          <code className='min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground' title={prompt}>
            In {path.split('/').slice(3).join('/')}, make a video of
          </code>
          <Button
            size='sm'
            variant='ghost'
            onClick={() => {
              void navigator.clipboard.writeText(prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? 'Copied' : 'Copy prompt'}
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
