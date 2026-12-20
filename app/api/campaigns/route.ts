import { NextRequest, NextResponse } from 'next/server';
import { getPublicCacheHeaders } from '@/lib/publicCache';
import { getCachedPublicCampaign, type DiscountRow } from '@/lib/publicCampaign';

function formatCampaign(campaign: DiscountRow, locale: string) {
  const localizedTitle =
    locale === 'en'
      ? campaign.campaign_name_en || campaign.campaign_name || campaign.code
      : campaign.campaign_name || campaign.code;
  const localizedDescription =
    locale === 'en'
      ? campaign.campaign_description_en ||
        campaign.campaign_description ||
        `${campaign.discount_amount}% discount code`
      : campaign.campaign_description || `${campaign.discount_amount}% indirim kodu`;

  return {
    id: campaign.id,
    title: localizedTitle,
    description: localizedDescription,
    type: 'discount' as const,
    discount_percentage:
      campaign.discount_type === 'percentage' ? campaign.discount_amount : null,
    discount_amount: campaign.discount_type === 'fixed' ? campaign.discount_amount : null,
    code: campaign.code,
    valid_until: campaign.valid_until,
    image:
      campaign.campaign_cover_image ||
      'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&h=600&fit=crop&crop=center',
    is_featured: Boolean(campaign.is_campaign),
    is_active: true,
    category: 'İndirim',
    usage_count: campaign.usage_count || 0,
    max_usage: campaign.max_usage || 0,
    campaign_name: localizedTitle,
    campaign_description: localizedDescription,
    created_at: campaign.created_at,
    discount_type: campaign.discount_type,
    applicable_courses: campaign.applicable_courses || [],
    campaign_slug: campaign.campaign_slug || null,
  };
}

export async function GET(request: NextRequest) {
  try {
    const locale = (request.nextUrl.searchParams.get('locale') || 'tr').toLowerCase();
    const campaign = await getCachedPublicCampaign();
    return NextResponse.json(
      {
        success: true,
        data: campaign ? [formatCampaign(campaign, locale)] : [],
      },
      { headers: getPublicCacheHeaders() }
    );
  } catch (error) {
    console.error('[campaigns] Request failed:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
