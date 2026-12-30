import type { Finish } from '@/components/picture/press';

export type Work = {
    id: string;
    name: string;
    about: string;
    links: { label: string; href: string }[];
    picture?: { width: number; height: number; finish: Finish; alt: string };
    screens?: { show: string; alt: string };
};

export const work: Work[] = [
    {
        id: 'glyph',
        name: 'Glyph',
        about: 'A model that reads Nepali and English, printed or handwritten. It’s 9 MB, so it runs in a browser tab and your pages never leave it. Built with Nikit Hamal at Consica Labs.',
        links: [
            { label: 'Try it on a page', href: 'https://prashantchataut.github.io/ocr/' },
            { label: 'Model card', href: 'https://huggingface.co/NikitHamal/glyph-ocr' },
            { label: 'Source', href: 'https://github.com/prashantchataut/ocr' },
        ],
    },
    {
        id: 'kairos',
        name: 'Kairos',
        about: 'An Android app with a word and a thought for each day, chosen from what you save and skip. You can also write letters to yourself and pick the day they open.',
        links: [
            { label: 'Watch the film', href: 'https://drive.google.com/file/d/1_NoA7pZXYgWQ87At6mw-GQxNafWlFywB/view?usp=sharing' },
            { label: 'Source', href: 'https://github.com/prashantchataut/Kairos' },
        ],
        picture: { width: 1500, height: 1300, finish: 'spray', alt: 'A blue mailbox above the clouds at dusk, open, with a sealed letter inside.' },
        screens: { show: 'See the app', alt: 'Kairos: the word akrasia with its meaning, and a sealed letter that opens on March 30th.' },
    },
    {
        id: 'apex',
        name: 'Apex LLM',
        about: 'Runs language models on an Android phone with no connection. It makes PDFs and PowerPoint files too, and takes your own key if you want a cloud model. The core is Rust.',
        links: [
            { label: 'Website', href: 'https://prashantchataut.github.io/apex-llm-android/' },
            { label: 'Download', href: 'https://github.com/prashantchataut/apex-llm-android/releases/latest' },
            { label: 'Source', href: 'https://github.com/prashantchataut/apex-llm-android' },
        ],
        picture: { width: 1300, height: 1210, finish: 'spray', alt: 'A phone running Apex LLM, standing on the summit of a mountain.' },
        screens: { show: 'See the app', alt: 'Apex LLM: the start screen, and a slide deck it has just made.' },
    },
    {
        id: 'luminos',
        name: 'Luminos',
        about: 'A light Minecraft launcher written in Rust. It has its own Fabric client, a Modrinth mod library, a HUD editor and a wardrobe for skins and capes.',
        links: [
            { label: 'Website', href: 'https://prashantchataut.github.io/Luminos/' },
            { label: 'Source', href: 'https://github.com/prashantchataut/Luminos' },
        ],
        picture: { width: 1700, height: 850, finish: 'tiles', alt: 'Block hills and trees in morning sun, made of coloured tiles.' },
        screens: { show: 'See the launcher', alt: 'Luminos: the home screen, ready to play Minecraft 1.21.4.' },
    },
    {
        id: 'retra',
        name: 'Retra',
        about: 'A Game Boy Advance emulator for Android. I wrote the C++ core, a ROM patcher, and Mochi Hop, the game that comes with it. Still in development.',
        links: [{ label: 'Source', href: 'https://github.com/prashantchataut/Retra' }],
        picture: { width: 1500, height: 1270, finish: 'spray', alt: 'Mochi, a round pink fruit, jumping out of a lilac handheld that is running Mochi Hop.' },
        screens: { show: 'See the app', alt: 'Retra: the home screen with Mochi Hop to continue, and the game running above the on-screen controls.' },
    },
    {
        id: 'nebians',
        name: 'NEBians',
        about: 'Notes, textbooks, past papers and a forum for students and teachers, on the web and Android. I’m one of its developers.',
        links: [
            { label: 'Website', href: 'https://nebians.consica.com.np/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.neb.ians' },
        ],
        picture: { width: 1500, height: 1050, finish: 'engraving', alt: 'An engraving of an open book on a stack of books, with loose notes around it.' },
        screens: { show: 'See the app', alt: 'NEBians: trending resources on the home screen, and a list of downloaded papers.' },
    },
    {
        id: 'glamo',
        name: 'Glamo Nepal',
        about: 'Client work for a cosmetics shop. I built the online store, the till they use at the counter, and the admin that runs both.',
        links: [
            { label: 'Visit the store', href: 'https://www.glamonepal.com/' },
            { label: 'Source', href: 'https://github.com/prashantchataut/glamo-nepal' },
        ],
        picture: { width: 1500, height: 1270, finish: 'spray', alt: 'Three lipsticks in pink light.' },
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
