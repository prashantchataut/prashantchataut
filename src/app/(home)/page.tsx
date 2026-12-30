import Picture from '@/components/picture/Picture';
import Sky from '@/components/sky/Sky';
import Project from '@/components/work/Project';
import styles from '@/components/work/work.module.css';
import { posts } from '@/data/posts';
import { contact, work } from '@/data/work';

export default function Home() {
    const poem = posts[0];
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
                <section id="writing" className="poem" aria-label="Writing">
                    <blockquote>{poem.body[poem.body.length - 1]}</blockquote>
                    <p>The end of {poem.title}, a poem. <a href={`/writes/${poem.slug}`}>Read it from the start</a></p>
                </section>
            </main>
            <footer id="contact" className="foot">
                <div><Picture src="/art/dusk.webp" width={2400} height={1200} alt="" finish="spray" /></div>
                <address>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                    <a href={contact.github}>GitHub</a>
                    <a href={contact.instagram}>Instagram</a>
                    <a href="https://github.com/prashantchataut/ocr">Powered by Glyph OCR</a>
                </address>
            </footer>
        </>
    );
}
