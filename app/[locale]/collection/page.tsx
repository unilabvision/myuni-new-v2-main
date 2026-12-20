import type { Metadata } from 'next';
import CollectionPageClient from './CollectionPageClient';

const SITE = 'https://www.myunilab.net';

// The listing UI is a client component; this server wrapper adds its metadata
// here rather than in a layout, which would leak the canonical URL into [slug] pages.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tr = locale === 'tr';
  return {
    title: tr ? 'Koleksiyon: Ders Notları, Dergiler ve E-Kitaplar | MyUNI' : 'Collection: Lecture Notes, Magazines and E-books | MyUNI',
    description: tr
      ? 'Ders notları, özel dergiler ve e-kitaplar. MyUNI dijital koleksiyonunu keşfedin ve hemen okumaya başlayın.'
      : 'Lecture notes, exclusive magazines and e-books. Explore the MyUNI digital collection and start reading instantly.',
    alternates: {
      canonical: `${SITE}/${tr ? 'tr' : 'en'}/collection`,
      languages: { tr: `${SITE}/tr/collection`, en: `${SITE}/en/collection` },
    },
  };
}

export default function Page() {
  return <CollectionPageClient />;
}
