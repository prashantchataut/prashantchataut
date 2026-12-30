import type { MetadataRoute } from 'next';
import { posts } from '@/data/posts';

export default function sitemap(): MetadataRoute.Sitemap {
    return ['', ...posts.map(post => `/writes/${post.slug}`)].map(path => ({ url: `https://knowprashant.vercel.app${path}` }));
}
