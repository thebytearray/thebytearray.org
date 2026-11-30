import type { APIContext } from 'astro';
import { postMarkdown } from '../../lib/llms';
import { getGuides, type Post } from '../../lib/posts';

export async function getStaticPaths() {
  const guides = (await getGuides()).filter((guide) => !guide.data.draft);
  return guides.map((guide) => ({ params: { id: guide.id }, props: { post: guide } }));
}

export function GET({ props }: APIContext<{ post: Post }>) {
  return new Response(postMarkdown(props.post), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
