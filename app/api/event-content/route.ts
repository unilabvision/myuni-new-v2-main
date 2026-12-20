import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin as supabase } from '@/lib/supabaseAdmin';
import { isEnrolledInEvent, resolveEventContentTarget } from '@/lib/eventContentAccess';

/**
 * GET /api/event-content?sectionId=<section or lesson id>
 *
 * Notes and videos of an event section, for enrolled users only. The browser
 * used to read these tables with the public key; RLS hides them from it, and
 * the rows carried each note's secret_key. Notes are returned without
 * secret_key: `requires_key` tells the UI to ask for it, and
 * /api/event-content/verify-key checks it.
 */
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const id = (request.nextUrl.searchParams.get('sectionId') || '').trim();
    if (!id) {
      return NextResponse.json({ success: false, error: 'sectionId is required' }, { status: 400 });
    }

    const target = await resolveEventContentTarget(id);
    if (!target) {
      return NextResponse.json({ success: false, error: 'Section not found' }, { status: 404 });
    }
    if (!(await isEnrolledInEvent(userId, target.eventId))) {
      return NextResponse.json({ success: false, error: 'Not enrolled' }, { status: 403 });
    }

    const [notesResult, videosResult] = await Promise.all([
      supabase
        .from('myuni_event_notes')
        // secret_key is deliberately not selected.
        .select('id, title, content, content_type, file_url, is_ai_generated, order_index')
        .eq('section_id', target.sectionId)
        .eq('is_active', true)
        .order('order_index', { ascending: true }),
      supabase
        .from('myuni_event_videos')
        .select('id, lesson_id, title, description, vimeo_id, video_url, thumbnail_url, duration_seconds, order_index')
        .eq('lesson_id', target.sectionId)
        .order('order_index', { ascending: true }),
    ]);

    if (notesResult.error) console.error('Error fetching event notes:', notesResult.error);
    if (videosResult.error) console.error('Error fetching event videos:', videosResult.error);

    const notes = (notesResult.data || []).map((note) => ({
      ...note,
      requires_key: note.content_type === 'secret_key',
    }));

    return NextResponse.json({
      success: true,
      data: { notes, videos: videosResult.data || [], quicks: [] },
    });
  } catch (error) {
    console.error('GET /api/event-content error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
