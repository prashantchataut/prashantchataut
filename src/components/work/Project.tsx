'use client';

import { useState } from 'react';
import Picture from '@/components/picture/Picture';
import type { Work } from '@/data/work';
import Line from './Line';
import styles from './work.module.css';

export default function Project({ project }: { project: Work }) {
    const { id, name, about, links, picture, screens } = project;
    const [app, setApp] = useState(false);

    return (
        <article id={id} className={styles.project} data-name={id}>
            {picture ? (
                <div className={styles.picture}>
                    <Picture
                        src={`/art/${id}.webp`}
                        {...picture}
                        screens={screens && { src: `/art/${id}-app.webp`, alt: screens.alt }}
                        showScreens={app}
                    />
                </div>
            ) : <Line />}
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
