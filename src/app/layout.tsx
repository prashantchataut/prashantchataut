import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Newsreader, Tiro_Devanagari_Hindi } from 'next/font/google';
import './globals.css';

// Next has no fallback metrics for Newsreader, so Georgia stands in unadjusted.
const serif = Newsreader({ subsets: ['latin'], axes: ['opsz'], style: ['normal', 'italic'], variable: '--newsreader', display: 'swap', adjustFontFallback: false, fallback: ['Georgia'] });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--instrument', display: 'swap' });
// Glyph reads Nepali too, so there has to be a face to print it in.
const nepali = Tiro_Devanagari_Hindi({ weight: '400', subsets: ['devanagari'], variable: '--tiro', display: 'swap', preload: false });

const url = 'https://knowprashant.vercel.app';
const description = 'Prashant Chataut builds AI models at Consica Labs, and apps of his own: Kairos, Apex LLM, Luminos and Retra.';
const card = { url: '/og/home.jpg', width: 1200, height: 630, alt: 'Prashant written in smoke across a blue sky, above a bank of clouds.' };

export const metadata: Metadata = {
    metadataBase: new URL(url),
    title: { default: 'Prashant Chataut', template: '%s by Prashant Chataut' },
    description,
    authors: [{ name: 'Prashant Chataut' }],
    icons: { icon: '/favicon-pixel.svg' },
    openGraph: { title: 'Prashant Chataut', description, url, siteName: 'Prashant Chataut', type: 'website', locale: 'en', images: [card] },
    twitter: { card: 'summary_large_image', title: 'Prashant Chataut', description, images: [card] },
    alternates: { canonical: './' },
};

export const viewport: Viewport = { themeColor: '#2f6fd6' };

const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Prashant Chataut',
    url,
    jobTitle: 'Model builder',
    worksFor: { '@type': 'Organization', name: 'Consica Labs', url: 'https://ai.consicalabs.com/' },
    sameAs: ['https://github.com/prashantchataut', 'https://instagram.com/prashantchataut_'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${nepali.variable}`}>
            <body>
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
                {children}
            </body>
        </html>
    );
}
