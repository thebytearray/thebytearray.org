import { llmsFullTxt } from '../lib/llms';
import { getGuides, getPosts } from '../lib/posts';

export async function GET() {
  const posts = (await getPosts()).filter((post) => !post.data.draft);
  const guides = (await getGuides()).filter((guide) => !guide.data.draft);
  return new Response(llmsFullTxt(posts, guides), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
