import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { parseEnvironment } from '@/server/config/environment';
import '../styles/fonts.css';
import '../styles/globals.css';
export const metadata: Metadata = {
  title: 'Ruqio | Engineering preview',
  robots: { index: false, follow: false },
};
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  parseEnvironment(process.env);
  return (
    <html lang={await getLocale()}>
      <body>{children}</body>
    </html>
  );
}
