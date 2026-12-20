export { default, generateMetadata } from '../../mentorluk/[slug]/page';

// Segment config must be declared in this file: Next.js reads it statically
// and does not follow re-exports. Same values as mentorluk/[slug].
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}
