import type { Metadata, Viewport } from 'next';
import { Tiro_Devanagari_Hindi } from 'next/font/google';
import './home.css';

// Glyph reads Nepali as well as English, so the typeface has to be able to answer in both.
const tiro = Tiro_Devanagari_Hindi({ weight: '400', style: ['normal', 'italic'], subsets: ['latin', 'devanagari'], variable: '--tiro', display: 'swap' });

const url = 'https://knowprashant.vercel.app';
const description = 'Prashant Chataut builds AI models at Consica Labs, and apps of his own: Kairos, Retra, Luminos and Apex LLM.';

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

export const viewport: Viewport = { themeColor: '#19519c' };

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
        <html lang="en" className={tiro.variable}>
            <body>
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
                {children}
            </body>
        </html>
    );
}
