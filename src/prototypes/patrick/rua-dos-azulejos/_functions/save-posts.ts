// Keeps the thread's words, edited in its view (videos/thread.tsx), in _thread/posts.json: each video's post by the video's name, in order.
import { defineFunction, FunctionError } from '@module/functions';

const NAME = /^[a-z0-9][a-z0-9-]{0,60}$/;

export default defineFunction({
  secrets: [],
  saves: ['_thread'],
  published: false,
  input(body: unknown): Record<string, string> {
    const posts = body && typeof body === 'object' && !Array.isArray(body) ? Object.entries(body) : [];
    if (!posts.length || posts.some(([video, words]) => !NAME.test(video) || typeof words !== 'string' || words.length > 10_000))
      throw new FunctionError('Send each video’s post.');
    return Object.fromEntries(posts);
  },
  async run({ input, save }) {
    await save('_thread/posts.json', `${JSON.stringify(input, null, 2)}\n`);
    return { saved: true };
  },
});
