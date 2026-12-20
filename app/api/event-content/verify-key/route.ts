import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin as supabase } from '@/lib/supabaseAdmin';
import { markEventLessonCompleted } from '@/lib/eventProgressService';
import {
  isEnrolledInEvent,
  resolveEventContentTarget,
  secretKeyMatches,
} from '@/lib/eventContentAccess';

const MAX_KEY_LENGTH = 200;

/**
 * POST /api/event-content/verify-key
 * Body: { noteId, key, progressId }
 *
 * Checks a secret_key note's answer on the server and, when it matches, marks
 * the lesson (progressId) complete. The key itself never leaves the server.
 * Wrong answers return 200 with correct: false; /api is rate limited by the
 * middleware.
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const noteId = typeof body.noteId === 'string' ? body.noteId.trim() : '';
    const progressId = typeof body.progressId === 'string' ? body.progressId.trim() : '';
    const key = typeof body.key === 'string' ? body.key : '';
    if (!noteId || !progressId || !key.trim() || key.length > MAX_KEY_LENGTH) {
      return NextResponse.json(
        { success: false, error: 'noteId, progressId and key are required' },
        { status: 400 }
      );
    }

    const { data: note, error: noteError } = await supabase
      .from('myuni_event_notes')
      .select('id, section_id, content_type, secret_key, is_active')
      .eq('id', noteId)
      .maybeSingle();
    if (noteError) throw noteError;
    if (!note || !note.is_active || note.content_type !== 'secret_key' || !note.secret_key) {
      return NextResponse.json({ success: false, error: 'Note not found' }, { status: 404 });
    }

    // The lesson being completed must belong to the note's section, so one
    // known key cannot complete unrelated lessons.
    const target = await resolveEventContentTarget(progressId);
    if (!target || target.sectionId !== note.section_id) {
      return NextResponse.json(
        { success: false, error: 'progressId does not belong to this note' },
        { status: 400 }
      );
    }
    if (target.isLesson && target.lessonType !== 'notes') {
      return NextResponse.json(
        { success: false, error: 'progressId must be a notes lesson' },
        { status: 400 }
      );
    }
    if (!(await isEnrolledInEvent(userId, target.eventId))) {
      return NextResponse.json({ success: false, error: 'Not enrolled' }, { status: 403 });
    }

    if (!secretKeyMatches(key, note.secret_key)) {
      return NextResponse.json({ success: true, correct: false });
    }

    await markEventLessonCompleted(userId, progressId);
    return NextResponse.json({ success: true, correct: true });
  } catch (error) {
    console.error('POST /api/event-content/verify-key error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
