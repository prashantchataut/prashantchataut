import Stop from '@/components/film/Stop';
import Picture from '@/components/picture/Picture';
import Sky from '@/components/sky/Sky';
import Project from '@/components/work/Project';
import styles from '@/components/work/work.module.css';
import { posts } from '@/data/posts';
import { contact, work } from '@/data/work';

export default function Home() {
    return (
        <>
            <a href="#work" className="skip">Skip to work</a>
            <nav className="top" aria-label="Main">
                <a href="#work">Work</a>
                <a href="#writing">Writing</a>
                <a href="#contact">Contact</a>
            </nav>
            <main>
                <Sky />
                <section id="work" className={styles.work} aria-label="Work">
                    {work.map(project => <Project key={project.id} project={project} />)}
                </section>
                <section id="writing" className="writing" aria-label="Writing">
                    {posts.map(post => (
                        <article key={post.slug} className="poem">
                            <div><Picture {...post.cover} src={`/art/${post.slug}/day-05.webp`} /></div>
                            <div>
                                <blockquote>{post.body[post.body.length - 1]}</blockquote>
                                <p>The last lines of {post.title}, a {post.kind.toLowerCase()} I wrote. <a href={`/writes/${post.slug}`}>Read all of it</a></p>
                            </div>
                        </article>
                    ))}
                </section>
            </main>
            <footer id="contact" className="foot">
                <div><Picture src="/art/dusk.webp" width={2400} height={1200} alt="" /></div>
                <address>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                    <a href={contact.github}>GitHub</a>
                    <a href={contact.instagram}>Instagram</a>
                    <a href="https://github.com/prashantchataut/ocr">Powered by Glyph OCR</a>
                    <Stop />
                </address>
            </footer>
        </>
    );
}
