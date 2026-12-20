import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here. Cart and
// search results are per-visitor pages with no search value: keep them
// out of the index but let crawlers follow their links.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'tr' ? 'Sepetim | MyUNI' : 'My Cart | MyUNI',
    robots: { index: false, follow: true },
  };
}

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
