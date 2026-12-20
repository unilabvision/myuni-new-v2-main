import { Metadata } from 'next';
import LocalizedNotFound from './LocalizedNotFound';

// not-found.tsx receives no params, so the title stays bilingual; the body
// picks the language from the URL in LocalizedNotFound.
export const metadata: Metadata = {
  title: '404 - Sayfa Bulunamadı | Page Not Found',
  description: 'Aradığınız sayfa bulunamadı. The page you are looking for does not exist.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1
};

export default function NotFound() {
  return <LocalizedNotFound />;
}
