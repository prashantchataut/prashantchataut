export type Work = {
    id: string;
    name: string;
    kind: string;
    about: string;
    note?: string;
    links: { label: string; href: string }[];
};

export const work: Work[] = [
    {
        id: 'glyph',
        name: 'Glyph',
        kind: 'Handwriting reader',
        about: 'An OCR model for Nepali and English, printed or handwritten. It is 9 MB, so it runs inside a browser tab. It is what reads the sky on this page.',
        note: 'Built with Nikit Hamal at Consica Labs.',
        links: [
            { label: 'Try it on a page', href: 'https://prashantchataut.github.io/ocr/' },
            { label: 'Model card', href: 'https://huggingface.co/NikitHamal/glyph-ocr' },
            { label: 'Source', href: 'https://github.com/prashantchataut/ocr' },
        ],
    },
    {
        id: 'kairos',
        name: 'Kairos',
        kind: 'Words and letters',
        about: 'An Android app for words worth keeping and letters to your future self. The feed learns from what you save and skip, and spaced repetition brings words back for practice.',
        note: 'Kotlin and Compose.',
        links: [
            { label: 'Source', href: 'https://github.com/prashantchataut/Kairos' },
            { label: 'Launch film', href: 'https://drive.google.com/file/d/1_NoA7pZXYgWQ87At6mw-GQxNafWlFywB/view?usp=sharing' },
        ],
    },
    {
        id: 'apex',
        name: 'Apex LLM',
        kind: 'Language models on a phone',
        about: 'Runs GGUF language models on Android with no connection. It also makes PDFs and PowerPoint files, previews the web apps it writes, and talks. Bring your own key for cloud models.',
        note: 'Rust core, Tauri and TypeScript.',
        links: [
            { label: 'Visit Apex', href: 'https://prashantchataut.github.io/apex-llm-android/' },
            { label: 'Download the APK', href: 'https://github.com/prashantchataut/apex-llm-android/releases/latest' },
            { label: 'Source', href: 'https://github.com/prashantchataut/apex-llm-android' },
        ],
    },
    {
        id: 'luminos',
        name: 'Luminos',
        kind: 'Minecraft launcher',
        about: 'A light launcher with its own Fabric client. Mods from Modrinth, separate instances, a HUD studio, and a wardrobe for skins and 3D capes.',
        note: 'Rust, Tauri and Kotlin.',
        links: [
            { label: 'Visit Luminos', href: 'https://prashantchataut.github.io/Luminos/' },
            { label: 'Source', href: 'https://github.com/prashantchataut/Luminos' },
        ],
    },
    {
        id: 'nebians',
        name: 'NEBians',
        kind: 'Notes and past papers',
        about: 'Study notes, past papers, exam updates and a forum, shared by students and teachers on the web and Android.',
        note: 'I am one of its developers. Kotlin, Compose and Django.',
        links: [
            { label: 'Visit NEBians', href: 'https://nebians.consica.com.np/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.neb.ians' },
        ],
    },
    {
        id: 'retra',
        name: 'Retra',
        kind: 'Game Boy Advance emulator',
        about: 'Plays homebrew and games you own on Android. I wrote the emulation core in C++, a patcher, and Mochi Hop, the game on this cartridge.',
        note: 'Still in development. Kotlin, C++17 and C.',
        links: [{ label: 'Source', href: 'https://github.com/prashantchataut/Retra' }],
    },
    {
        id: 'glamo',
        name: 'Glamo Nepal',
        kind: 'Shop, till and admin',
        about: 'Client work for a cosmetics store: the online shop, the point of sale behind the counter, and the admin that runs both from one API.',
        note: 'Next.js, Hono and Cloudflare.',
        links: [
            { label: 'Visit the store', href: 'https://www.glamonepal.com/' },
            { label: 'Source', href: 'https://github.com/prashantchataut/glamo-nepal' },
        ],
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
    nebians: 'nebians', retra: 'retra', glamo: 'glamo', glamonepal: 'glamo',
};
