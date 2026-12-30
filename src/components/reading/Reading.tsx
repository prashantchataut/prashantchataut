'use client';

import { useEffect, useState } from 'react';
import Picture from '@/components/picture/Picture';
import styles from './reading.module.css';

type Props = {
    slug: string;
    title: string;
    kind: string;
    body: readonly string[];
    cover: { width: number; height: number; alt: string };
    stills: number;
};

/** The window beside the poem closes as you read. It is shut by the last line. */
export default function Reading({ slug, title, kind, body, cover, stills }: Props) {
    const [night, setNight] = useState<boolean | null>(null);

    // The script in the page has already picked the colours. This catches up with it.
    useEffect(() => setNight(document.documentElement.dataset.theme === 'dark'), []);

    const turn = () => {
        const next = night ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch {}
        setNight(!night);
    };
    const time = night ? 'night' : 'day';

    return (
        <div className={styles.page}>
            <nav className={styles.nav} aria-label="Main">
                <a href="/">Prashant Chataut</a>
                <button type="button" onClick={turn}>{night ? 'Read by day' : 'Read by night'}</button>
            </nav>
            <main className={styles.poem}>
                <div className={styles.window}>
                    <div>
                        {night !== null && (
                            <Picture
                                {...cover}
                                src={`/art/${slug}/${time}-00.webp`}
                                reel={{ path: `/art/${slug}/${time}-`, count: stills }}
                                finish="spray"
                            />
                        )}
                    </div>
                </div>
                <article className={styles.words}>
                    <header>
                        <h1>{title}</h1>
                        <p>A {kind.toLowerCase()} by Prashant Chataut</p>
                    </header>
                    {body.map((stanza, i) => <p key={i} className={styles.stanza}>{stanza}</p>)}
                    <footer><a href="/">Back to the front page</a></footer>
                </article>
            </main>
        </div>
    );
}
