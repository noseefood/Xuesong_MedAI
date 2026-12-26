import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import { getConfig } from '@/lib/config';
import { themeScript } from '@/lib/theme';
import { withBasePath } from '@/lib/utils';

const serif = localFont({
  src: '../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--font-newsreader',
  adjustFontFallback: 'Times New Roman',
});

const sans = localFont({
  src: '../../node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
  weight: '200 900',
  variable: '--font-source-sans',
});

export function generateMetadata(): Metadata {
  const { site, author } = getConfig();
  return {
    title: { default: site.title, template: `%s | ${site.title}` },
    description: site.description,
    keywords: [author.name, 'PhD', 'Research', author.institution],
    authors: [{ name: author.name }],
    creator: author.name,
    publisher: author.name,
    icons: { icon: withBasePath(site.favicon) },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      title: site.title,
      description: site.description,
      siteName: `${author.name}'s Academic Website`,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const config = getConfig();
  const lastUpdated = process.env.NEXT_PUBLIC_LAST_UPDATED || config.site.last_updated;

  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} light`} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <a className="skip-link" href="#main">Skip to content</a>
        <Navigation
          items={config.navigation}
          siteTitle={config.site.title}
          enableOnePageMode={config.features.enable_one_page_mode}
        />
        <main className="flex-1" id="main">{children}</main>
        <Footer lastUpdated={lastUpdated} />
      </body>
    </html>
  );
}
