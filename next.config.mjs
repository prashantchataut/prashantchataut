/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    async redirects() {
        const gone = ['honestly-blogs-are-boring', 'software-should-shut-up', 'building-nebians', 'where-the-first-idea-led'];
        return [
            ...gone.map(slug => ({ source: `/writes/${slug}`, destination: '/#writing', permanent: true })),
            { source: '/writes', destination: '/#writing', permanent: false },
            { source: '/now', destination: '/#work', permanent: false },
        ];
    },
    async headers() {
        return [{
            source: '/(.*)',
            headers: [
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'Permissions-Policy', value: 'microphone=()' },
            ],
        }];
    },
};

export default nextConfig;
