import Film from '@/components/film/Film';
import type { Work } from '@/data/work';
import styles from './work.module.css';

export default function Project({ project: { id, name, about, links, film } }: { project: Work }) {
    return (
        <article id={id} className={styles.project} data-film={!!film}>
            {film && <Film name={id} {...film} />}
            <h2 tabIndex={-1}>{name}</h2>
            <div>
                <p>{about}</p>
                <ul>{links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
            </div>
        </article>
    );
}
