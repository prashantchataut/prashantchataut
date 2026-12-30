import Sky from '@/components/sky/Sky';
import Work from '@/components/work/Work';
import { contact } from '@/data/work';

export default function Home() {
    return (
        <>
            <a href="#work" className="skip" data-behind>Skip to work</a>
            <main>
                <div data-behind><Sky /></div>
                <Work />
            </main>
            <footer className="foot" data-behind>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                <a href={contact.github}>GitHub</a>
                <a href={contact.instagram}>Instagram</a>
                <a href="/writes">Writing</a>
                <a href="https://github.com/prashantchataut/ocr">Powered by Glyph OCR</a>
            </footer>
        </>
    );
}
