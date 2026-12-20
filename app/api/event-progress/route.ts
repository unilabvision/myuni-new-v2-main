import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { updateUserEventProgress, markEventLessonCompleted } from '@/lib/eventProgressService';
import { isCompletionLockedBySecretKey } from '@/lib/eventContentAccess';

/**
 * PATCH /api/event-progress
 * Body: { sectionId | lessonId, ...progress fields }
 * Or: { sectionId, markCompleted: true }
 */
export async function PATCH(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const sectionId = String(body.sectionId || body.lessonId || '').trim();
    if (!sectionId) {
      return NextResponse.json(
        { success: false, error: 'sectionId or lessonId is required' },
        { status: 400 }
      );
    }

    // A lesson gated by a secret_key note can only be completed through
    // /api/event-content/verify-key. Without this check, one PATCH with
    // is_completed: true (or markCompleted) skipped the key entirely.
    const wantsCompletion = body.markCompleted === true || body.is_completed === true;
    const completionLocked = wantsCompletion && (await isCompletionLockedBySecretKey(userId, sectionId));

    if (body.markCompleted === true) {
      if (completionLocked) {
        return NextResponse.json(
          { success: false, error: 'secret_key_required' },
          { status: 403 }
        );
      }
      const data = await markEventLessonCompleted(
        userId,
        sectionId,
        typeof body.watch_time_seconds === 'number' ? body.watch_time_seconds : undefined
      );
      return NextResponse.json({ success: true, data });
    }

    const progressData: Record<string, unknown> = {};
    const fields = [
      'watch_time_seconds',
      'is_completed',
      'last_position_seconds',
      'notes',
      'quiz_score',
      'quiz_attempts',
      'last_quiz_attempt_at',
      'video_watch_count',
      'last_video_watch_at',
    ] as const;

    for (const field of fields) {
      if (body[field] !== undefined) {
        progressData[field] = body[field];
      }
    }

    // Keep saving watch time / notes for a locked lesson, just not completion.
    if (completionLocked) {
      delete progressData.is_completed;
      if (Object.keys(progressData).length === 0) {
        return NextResponse.json({ success: true, completionBlocked: true });
      }
    }

    if (Object.keys(progressData).length === 0) {
      return NextResponse.json({ success: false, error: 'No updates provided' }, { status: 400 });
    }

    const data = await updateUserEventProgress(userId, sectionId, progressData);
    return NextResponse.json({ success: true, data, ...(completionLocked ? { completionBlocked: true } : {}) });
  } catch (error) {
    console.error('PATCH /api/event-progress error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
