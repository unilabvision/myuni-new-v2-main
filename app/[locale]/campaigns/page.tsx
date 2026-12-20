import type { Metadata } from 'next';
import CampaignsPageClient from './CampaignsPageClient';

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
    title: tr ? 'Kampanyalar ve İndirimler | MyUNI' : 'Campaigns and Discounts | MyUNI',
    description: tr
      ? 'Özel indirimler ve kampanyalarla MyUNI eğitimlerini uygun fiyatlarla alın. Arkadaşlarını davet et, indirim kazan.'
      : 'Get MyUNI courses at better prices with special discounts and campaigns. Invite friends and earn discounts.',
    alternates: {
      canonical: tr ? `${SITE}/tr/kampanyalar` : `${SITE}/en/campaigns`,
      languages: { tr: `${SITE}/tr/kampanyalar`, en: `${SITE}/en/campaigns` },
    },
  };
}

export default function Page() {
  return <CampaignsPageClient />;
}
