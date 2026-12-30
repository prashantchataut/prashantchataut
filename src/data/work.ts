export type Work = {
    id: string;
    name: string;
    about: string;
    links: { label: string; href: string }[];
    film: { width: number; height: number; alt: string };
    screens?: { show: string; alt: string };
};

export const work: Work[] = [
    {
        id: 'glyph',
        name: 'Glyph OCR',
        about: 'Give it a photo of a page and it types out what’s written there, in Nepali or English, printed or by hand. The model is 9 MB and runs in your browser. I built it with Nikit Hamal at Consica Labs.',
        links: [
            { label: 'Try it in the playground', href: 'https://ai.consicalabs.com/playground/?model=glyph' },
            { label: 'Model card', href: 'https://huggingface.co/NikitHamal/glyph-ocr' },
            { label: 'Source', href: 'https://github.com/prashantchataut/ocr' },
        ],
        film: { width: 1280, height: 700, alt: 'A sheet of ruled paper with “can you read this?” written on it by hand. The same words stand up off the page as printed letters.' },
    },
    {
        id: 'kairos',
        name: 'Kairos',
        about: 'An Android app that gives you one word and one quote a day. Tell it a word was too easy and the next ones get harder. It also keeps letters you write to yourself, sealed until the day you choose.',
        links: [
            { label: 'Watch the film', href: 'https://drive.google.com/file/d/1_NoA7pZXYgWQ87At6mw-GQxNafWlFywB/view?usp=sharing' },
            { label: 'Source', href: 'https://github.com/prashantchataut/Kairos' },
        ],
        film: { width: 960, height: 960, alt: 'A blue mailbox with its door open and a sealed letter floating out of it.' },
        screens: { show: 'See the app', alt: 'Kairos: the word akrasia with its meaning, and a sealed letter that opens on March 30th.' },
    },
    {
        id: 'apex',
        name: 'Apex LLM',
        about: 'Runs language models on an Android phone, even in airplane mode. Ask for a PDF or a slide deck and you get the file. The part that runs the models is written in Rust.',
        links: [
            { label: 'Website', href: 'https://prashantchataut.github.io/apex-llm-android/' },
            { label: 'Download', href: 'https://github.com/prashantchataut/apex-llm-android/releases/latest' },
            { label: 'Source', href: 'https://github.com/prashantchataut/apex-llm-android' },
        ],
        film: { width: 960, height: 960, alt: 'A phone running Apex LLM, with a chat bubble, a document and a slide coming out of it.' },
        screens: { show: 'See the app', alt: 'Apex LLM: the start screen, and a slide deck it has just made.' },
    },
    {
        id: 'luminos',
        name: 'Luminos',
        about: 'A Minecraft launcher for Windows, written in Rust. You can install mods from Modrinth, drag the HUD to where you want it, and try on skins and capes before you play.',
        links: [
            { label: 'Website', href: 'https://prashantchataut.github.io/Luminos/' },
            { label: 'Source', href: 'https://github.com/prashantchataut/Luminos' },
        ],
        film: { width: 1280, height: 800, alt: 'A floating island made of blocks, with trees, a pond and a small house, its lamps lit.' },
        screens: { show: 'See the launcher', alt: 'Luminos: the home screen, ready to play Minecraft 1.21.4.' },
    },
    {
        id: 'retra',
        name: 'Retra',
        about: 'A Game Boy Advance emulator for Android. I wrote the emulator core in C++, and a game to go with it called Mochi Hop. The pink one is Mochi. It isn’t finished yet.',
        links: [{ label: 'Source', href: 'https://github.com/prashantchataut/Retra' }],
        film: { width: 960, height: 960, alt: 'Mochi, a round pink fruit, bouncing on a lilac handheld that is running Mochi Hop.' },
        screens: { show: 'See the app', alt: 'Retra: the home screen with Mochi Hop to continue, and the game running above the on-screen controls.' },
    },
    {
        id: 'nebians',
        name: 'NEBians',
        about: 'Notes, textbooks, past papers and a forum for students and their teachers, on the web and on Android. I’m one of its developers.',
        links: [
            { label: 'Website', href: 'https://nebians.consica.com.np/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.neb.ians' },
        ],
        film: { width: 960, height: 960, alt: 'A stack of five coloured books with one open on top, a page turning.' },
        screens: { show: 'See the app', alt: 'NEBians: trending resources on the home screen, and a list of downloaded papers.' },
    },
    {
        id: 'glamo',
        name: 'Glamo Nepal',
        about: 'A cosmetics shop. I built their online store, the till at their counter, and the admin they run both from.',
        links: [{ label: 'Website', href: 'https://www.glamonepal.com/' }],
        film: { width: 1120, height: 960, alt: 'Three lipsticks, twisting up and down in turn.' },
        screens: { show: 'See the store', alt: 'The Glamo Nepal storefront.' },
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
