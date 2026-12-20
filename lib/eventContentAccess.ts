import 'server-only';
import { createHash, timingSafeEqual } from 'crypto';
import { supabaseAdmin as supabase } from './supabaseAdmin';
import { getUserEventLessonProgress } from './eventProgressService';

// Same statuses /api/event-enrollment-check treats as enrolled.
const ENROLLED_STATUSES = ['registered', 'attended', 'completed'];

export type EventContentTarget = {
  /** myuni_event_sections.id the notes belong to */
  sectionId: string;
  eventId: string;
  /** true when the id was a myuni_event_lessons row, false for a section */
  isLesson: boolean;
  lessonType: string | null;
};

/**
 * Resolve a lesson id or a section id (both are used as progress ids) to its
 * section and event. Returns null when neither exists.
 */
export async function resolveEventContentTarget(id: string): Promise<EventContentTarget | null> {
  const { data: lesson } = await supabase
    .from('myuni_event_lessons')
    .select('section_id, lesson_type')
    .eq('id', id)
    .maybeSingle();

  const sectionId: string = lesson?.section_id || id;
  const { data: section } = await supabase
    .from('myuni_event_sections')
    .select('event_id')
    .eq('id', sectionId)
    .maybeSingle();

  if (!section?.event_id) return null;
  return {
    sectionId,
    eventId: section.event_id,
    isLesson: Boolean(lesson?.section_id),
    lessonType: lesson?.lesson_type ?? null,
  };
}

export async function isEnrolledInEvent(userId: string, eventId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('myuni_event_enrollments')
    .select('attendance_status')
    .eq('user_id', userId)
    .eq('event_id', eventId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data && ENROLLED_STATUSES.includes(data.attendance_status));
}

async function sectionHasSecretKeyNote(sectionId: string): Promise<boolean> {
  const { count, error } = await supabase
    .from('myuni_event_notes')
    .select('id', { count: 'exact', head: true })
    .eq('section_id', sectionId)
    .eq('is_active', true)
    .eq('content_type', 'secret_key');
  if (error) throw error;
  return (count ?? 0) > 0;
}

/**
 * True when marking this progress id complete must go through secret-key
 * verification: a notes lesson (or a section used as its own lesson) whose
 * section holds an active secret_key note, and that is not complete yet.
 * Video and quiz lessons in the same section are not gated.
 */
export async function isCompletionLockedBySecretKey(userId: string, progressId: string): Promise<boolean> {
  const target = await resolveEventContentTarget(progressId);
  if (!target) return false;
  if (target.isLesson && target.lessonType !== 'notes') return false;
  if (!(await sectionHasSecretKeyNote(target.sectionId))) return false;

  const progress = await getUserEventLessonProgress(userId, progressId);
  return !progress.is_completed;
}

/** Case-insensitive, whitespace-trimmed, constant-time comparison. */
export function secretKeyMatches(provided: string, expected: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value.trim().toLowerCase()).digest();
  return timingSafeEqual(digest(provided), digest(expected));
}
