import type { ReactNode } from 'react';
import { bounds, script, toPath } from '@/components/sky/ink';
import styles from './objects.module.css';

export type Thing = { w: number; h: number; turn: number; draw: ReactNode };

const LINES = ['hello', 'world'].map(word => {
    const strokes = script(word);
    return { word, d: toPath(strokes), box: bounds(strokes) };
});

function Page() {
    return (
        <div className={styles.page}>
            <svg viewBox="0 0 250 300" width="250" height="300">
                <path d="M4 9 14 5l9 5 11-6 9 4 12-3 10 5 11-6 12 5 9-4 12 5 12-6 9 5 12-4 10 4 11-5 11 6 10-5 12 5 10-4 11 4 12-5 9 5 10-4 4 3 2 287-246 3Z" fill="#fffdf5" />
                {[70, 112, 154, 196, 238, 280].map(y => <path key={y} d={`M4 ${y}H247`} stroke="#a9c8dd" />)}
                <path d="M42 8V298" stroke="#e79a92" />
                {LINES.map(({ word, d, box }, i) => (
                    <g key={word} transform={`translate(${56 - box.x * 2.5} ${28 + i * 84}) scale(2.5)`}>
                        <path d={d} fill="none" stroke="#1f3d86" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                ))}
            </svg>
            {LINES.map(({ word }, i) => <span key={word} style={{ top: 90 + i * 84, transitionDelay: `${350 + i * 260}ms` }}>{word}</span>)}
        </div>
    );
}

function Letter() {
    return (
        <div className={styles.letter}>
            <div className={styles.inside} />
            <img src="/work/kairos-word.webp" alt="" width="640" height="1376" loading="lazy" />
            <svg className={styles.pocket} viewBox="0 0 270 180" width="270" height="180">
                <path d="M0 8 135 104 270 8V172a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="#4a6fe3" />
                <path d="M3 177 112 88M267 177 158 88" stroke="#3354bd" strokeWidth="1.500" />
            </svg>
            <div className={styles.flap}>
                <svg viewBox="0 0 270 112" width="270" height="112">
                    <path d="M8 0H262a8 8 0 0 1 6 13L144 108a14 14 0 0 1-18 0L2 13A8 8 0 0 1 8 0Z" fill="#5f83ef" />
                    <path d="M2 13 126 108a14 14 0 0 0 18 0L268 13" fill="none" stroke="#3354bd" strokeWidth="1.500" />
                </svg>
                <svg className={styles.seal} viewBox="-22 -22 44 44" width="44" height="44">
                    <path d="M0-20c6-2 9 3 13 5s7 6 6 12 3 9-1 14-9 6-14 8-9-1-14-3-9-6-9-12-2-10 2-15 9-7 17-9Z" fill="#e85b43" />
                    {[0, 60, 120, 180, 240, 300].map(a => <ellipse key={a} rx="3.200" ry="5.500" cy="-6.500" transform={`rotate(${a})`} fill="#ffe9dc" />)}
                </svg>
            </div>
        </div>
    );
}

function Phone() {
    return (
        <div className={styles.phone}>
            <img src="/images/apex/home.webp" alt="" width="480" height="1039" loading="lazy" />
        </div>
    );
}

function Slide() {
    return (
        <div className={styles.slide}>
            <img src="/images/luminos/home.webp" alt="" width="1400" height="875" loading="lazy" />
        </div>
    );
}

function Papers() {
    return (
        <div className={styles.papers}>
            <img src="/work/nebians-downloads.webp" alt="" width="560" height="1253" loading="lazy" />
            <img src="/work/nebians-home.webp" alt="" width="560" height="1247" loading="lazy" />
            <svg viewBox="0 0 64 52" width="64" height="52">
                <path d="M20 22C14 8 24 2 32 2s18 6 12 20" fill="none" stroke="#c9d2dc" strokeWidth="3.500" />
                <path d="M10 20H54L62 46a4 4 0 0 1-4 5H6a4 4 0 0 1-4-5Z" fill="#1c55c9" />
                <path d="M10 20H54L55.500 25H8.500Z" fill="#4c80e8" />
            </svg>
        </div>
    );
}

function Cartridge() {
    return (
        <div className={styles.cartridge}>
            <svg viewBox="0 0 220 236" width="220" height="236">
                <path d="M14 6H206a8 8 0 0 1 8 8V44l-6 6V222a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10V50L6 44V14a8 8 0 0 1 8-8Z" fill="#6b5aa8" />
                <path d="M14 6H206a8 8 0 0 1 8 8v6H6v-6a8 8 0 0 1 8-8Z" fill="#8676c4" />
                {[28, 35, 42].map(y => <path key={y} d={`M52 ${y}H168`} stroke="#4f4184" strokeWidth="3" strokeLinecap="round" />)}
                <rect x="24" y="62" width="172" height="126" rx="7" fill="#4f4184" />
                <path d="M98 206h24l-12 13Z" fill="#4f4184" />
            </svg>
            <img src="/work/mochi-hop.png" alt="" width="480" height="320" loading="lazy" />
        </div>
    );
}

// Code 39 for GLAMO: bars and gaps alternate, w is wide.
const BARS = ['nwnnwnwnn', 'nnnnnwwnw', 'nnwnnnnww', 'wnnnnwnnw', 'wnwnnnnwn', 'wnnnwnnwn', 'nwnnwnwnn'].join('n');

function Receipt() {
    let x = 0;
    const bars = BARS.split('').map((c, i) => {
        const w = c === 'w' ? 2.6 : 1;
        const bar = i % 2 ? null : <rect key={i} x={x} width={w} height="30" />;
        x += w;
        return bar;
    });
    return (
        <div className={styles.receipt}>
            <div>
                <strong>Glamo Nepal</strong>
                <ul>
                    <li>Online shop</li>
                    <li>Point of sale</li>
                    <li>Admin</li>
                    <li>One API</li>
                </ul>
                <svg viewBox={`0 0 ${x} 30`} width="118" height="34" preserveAspectRatio="none" fill="#3b2440">{bars}</svg>
            </div>
        </div>
    );
}

export const things: Record<string, Thing> = {
    glyph: { w: 250, h: 300, turn: -5, draw: <Page /> },
    kairos: { w: 270, h: 180, turn: 7, draw: <Letter /> },
    apex: { w: 150, h: 314, turn: -3, draw: <Phone /> },
    luminos: { w: 300, h: 212, turn: 5, draw: <Slide /> },
    nebians: { w: 200, h: 286, turn: 4, draw: <Papers /> },
    retra: { w: 220, h: 236, turn: -8, draw: <Cartridge /> },
    glamo: { w: 172, h: 268, turn: 6, draw: <Receipt /> },
};
