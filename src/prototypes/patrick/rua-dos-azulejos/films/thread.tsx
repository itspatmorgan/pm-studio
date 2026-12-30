/** @studio-id k3wmmqb3n651hs37 */
// The films as the thread they're for on X. Its words are in _thread/posts.json, and are saved there as they're edited here.
import { callFunction } from '@module/functions';
import type savePosts from '../_functions/save-posts';
import avatar from '../_thread/avatar.jpg';
import { filmsIn } from '../_thread/films';
import { Posts } from '../_thread/posts';
import file from '../_thread/posts.json';
import address from '../_thread/posts.json?url';
import { Thread } from '../_thread/Thread';
import meta from '../meta.json';

const posts = new Posts(file, address, next => callFunction<typeof savePosts>(meta, 'save-posts', next));
// Taken here, so a change to the file doesn't reload the view under whoever is typing.
if (import.meta.hot) import.meta.hot.accept(['../_thread/posts.json', '../_thread/posts.json?url'], posts.sync);

const films = filmsIn(
  'films',
  import.meta.glob<{ status?: string }>('./*/v*.tsx', { eager: true, import: 'visual' }),
  import.meta.glob<string>('../hosted-media/films/*.mp4', { eager: true, import: 'default', query: '?url' }),
);

export default function RuaThread() {
  return <Thread by={{ name: 'Patrick Morgan', handle: 'itspatmorgan', picture: avatar }} posts={posts} films={films} />;
}
