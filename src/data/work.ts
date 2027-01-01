export type Work = {
    id: string;
    name: string;
    about: string;
    links: { label: string; href: string }[];
    film?: { width: number; height: number; alt: string };
};

export const work: Work[] = [
    {
        id: 'glyph',
        name: 'Glyph OCR',
        about: 'Reads Nepali and English from a photo of a page, printed or handwritten. The model is 9 MB and runs in your browser. Built with Nikit Hamal at Consica Labs.',
        links: [
            { label: 'Playground', href: 'https://ai.consicalabs.com/playground/?model=glyph' },
            { label: 'Model card', href: 'https://huggingface.co/NikitHamal/glyph-ocr' },
            { label: 'Source', href: 'https://github.com/prashantchataut/ocr' },
        ],
    },
    {
        id: 'retra',
        name: 'Retra',
        about: 'A Game Boy Advance emulator for Android. I wrote the core in C++, and a game for it called Mochi Hop. Not finished yet.',
        links: [{ label: 'Source', href: 'https://github.com/prashantchataut/Retra' }],
        film: { width: 960, height: 960, alt: 'Mochi, a round pink fruit, bouncing on a lilac handheld that is running Mochi Hop.' },
    },
    {
        id: 'nebians',
        name: 'NEBians',
        about: 'Notes, textbooks, past papers and a forum for students and their teachers. I’m one of its developers.',
        links: [
            { label: 'Website', href: 'https://nebians.consica.com.np/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.neb.ians' },
        ],
        film: { width: 960, height: 960, alt: 'A stack of books with one open on top, a page turning.' },
    },
    {
        id: 'kairos',
        name: 'Kairos',
        about: 'An Android app with one word and one quote a day. It also keeps letters you write to yourself, sealed until the day you choose.',
        links: [
            { label: 'Film', href: 'https://drive.google.com/file/d/1_NoA7pZXYgWQ87At6mw-GQxNafWlFywB/view?usp=sharing' },
            { label: 'Source', href: 'https://github.com/prashantchataut/Kairos' },
        ],
    },
    {
        id: 'apex',
        name: 'Apex LLM',
        about: 'Runs language models on an Android phone, even in airplane mode. Ask for a PDF or a slide deck and you get the file.',
        links: [
            { label: 'Website', href: 'https://prashantchataut.github.io/apex-llm-android/' },
            { label: 'Download', href: 'https://github.com/prashantchataut/apex-llm-android/releases/latest' },
            { label: 'Source', href: 'https://github.com/prashantchataut/apex-llm-android' },
        ],
    },
    {
        id: 'luminos',
        name: 'Luminos',
        about: 'A Minecraft launcher for Windows, written in Rust. It installs mods from Modrinth and has a wardrobe for skins and capes.',
        links: [
            { label: 'Website', href: 'https://prashantchataut.github.io/Luminos/' },
            { label: 'Source', href: 'https://github.com/prashantchataut/Luminos' },
        ],
    },
    {
        id: 'glamo',
        name: 'Glamo Nepal',
        about: 'A cosmetics shop. I built their online store, the till at their counter, and the admin they run both from.',
        links: [{ label: 'Website', href: 'https://www.glamonepal.com/' }],
    },
];

export const contact = {
    email: 'prashantchataut8@gmail.com',
    github: 'https://github.com/prashantchataut',
    instagram: 'https://instagram.com/prashantchataut_',
};

/** Words that lead somewhere when written in the sky. */
export const destinations: Record<string, string> = {
    glyph: 'glyph', kairos: 'kairos', apex: 'apex', apexllm: 'apex', luminos: 'luminos',
    nebians: 'nebians', retra: 'retra', mochi: 'retra', glamo: 'glamo', glamonepal: 'glamo',
};
