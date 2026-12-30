import type { Metadata } from 'next';
import Picture from '@/components/picture/Picture';

export const metadata: Metadata = { title: 'Nothing here' };

export default function NotFound() {
    return (
        <main className="lost">
            <div>
                <h1>There’s nothing at this address.</h1>
                <p>The link may be old. <a href="/">Go to the front page</a></p>
            </div>
            <div><Picture src="/art/dusk.webp" width={2400} height={1200} alt="" finish="spray" /></div>
        </main>
    );
}
