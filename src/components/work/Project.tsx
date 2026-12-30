'use client';

import { useState } from 'react';
import Film from '@/components/film/Film';
import type { Work } from '@/data/work';
import styles from './work.module.css';

export default function Project({ project }: { project: Work }) {
    const { id, name, about, links, film, screens } = project;
    const [app, setApp] = useState(false);

    return (
        <article id={id} className={styles.project} data-name={id}>
            <div className={styles.film}>
                <Film name={id} {...film} screens={screens && { src: `/art/${id}-app.webp`, alt: screens.alt }} showScreens={app} />
            </div>
            <div className={styles.text}>
                <h2 tabIndex={-1}>{name}</h2>
                <div>
                    <p>{about}</p>
                    <ul>
                        {screens && (
                            <li>
                                <button type="button" onClick={() => setApp(!app)}>{app ? 'Back to the picture' : screens.show}</button>
                            </li>
                        )}
                        {links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
                    </ul>
                </div>
            </div>
        </article>
    );
}
