import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Reading from '@/components/reading/Reading';
import { posts } from '@/data/posts';

type Props = { params: { slug: string } };

const find = (slug: string) => posts.find(post => post.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));

export function generateMetadata({ params }: Props): Metadata {
    const post = find(params.slug);
    if (!post) return {};
    const { title, excerpt: description, slug } = post;
    const images = [{ url: `/og/${slug}.jpg`, width: 1200, height: 630, alt: post.cover.alt }];
    return {
        title,
        description,
        alternates: { canonical: `/writes/${slug}` },
        openGraph: { type: 'article', url: `/writes/${slug}`, title, description, siteName: 'Prashant Chataut', images },
        twitter: { card: 'summary_large_image', title, description, images },
    };
}

// Runs before the first paint, so a night reader never sees a white flash.
const theme = `try{var t=localStorage.getItem('theme')}catch(e){}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')`;

export default function Write({ params }: Props) {
    const post = find(params.slug);
    if (!post) notFound();
    return (
        <>
            <script dangerouslySetInnerHTML={{ __html: theme }} />
            <Reading slug={post.slug} title={post.title} kind={post.kind} body={post.body} cover={post.cover} stills={post.stills} />
        </>
    );
}
