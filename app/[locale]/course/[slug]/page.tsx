// app/[locale]/course/[slug]/page.tsx
import { notFound } from 'next/navigation';
import CourseDetailPage from '../../../components/pages/kurs/[slug]/page';
import { getCourseBySlug } from '../../../../lib/courseService';

interface CourseDetailProps {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export default async function Page({ params }: CourseDetailProps) {
  const resolvedParams = await params;

  let courseData: Awaited<ReturnType<typeof getCourseBySlug>> | undefined;
  try {
    courseData = await getCourseBySlug(resolvedParams.slug, resolvedParams.locale);
  } catch (error) {
    // DB error: render the page and let the client show its error state
    // rather than telling crawlers the course does not exist.
    console.error('[course-page] Failed to load course:', error);
  }

  // Unknown slug: answer 404. notFound() throws, so it stays outside the try/catch.
  if (courseData === null) notFound();

  const courseParams = Promise.resolve({
    locale: resolvedParams.locale,
    courseType: 'course',
    slug: resolvedParams.slug
  });

  return <CourseDetailPage params={courseParams} />;
}
