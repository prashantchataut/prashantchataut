import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Newsreader, Tiro_Devanagari_Hindi } from 'next/font/google';
import './home.css';

const serif = Newsreader({ subsets: ['latin'], axes: ['opsz'], style: ['normal', 'italic'], variable: '--newsreader', display: 'swap' });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--instrument', display: 'swap' });
// Glyph reads Nepali too, so there has to be a face to print it in.
const nepali = Tiro_Devanagari_Hindi({ weight: '400', subsets: ['devanagari'], variable: '--tiro', display: 'swap', preload: false });

const url = 'https://knowprashant.vercel.app';
const description = 'Prashant Chataut builds AI models at Consica Labs, and apps of his own: Kairos, Apex LLM, Luminos and Retra.';

export const metadata: Metadata = {
    metadataBase: new URL(url),
    title: 'Prashant Chataut',
    description,
    authors: [{ name: 'Prashant Chataut' }],
    icons: { icon: '/favicon-pixel.svg' },
    openGraph: { title: 'Prashant Chataut', description, url, siteName: 'Prashant Chataut', type: 'website', locale: 'en' },
    twitter: { card: 'summary_large_image', title: 'Prashant Chataut', description },
    alternates: { canonical: url },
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

export default function HomeLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${serif.variable} ${sans.variable} ${nepali.variable}`}>
            <body>
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
                {children}
            </body>
        </html>
    );
}
