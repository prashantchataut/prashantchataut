'use client';

import { useEffect, useRef } from 'react';
import line from './line.json';
import styles from './work.module.css';

const layouts = [
    { key: 'wide', ...line.wide },
    { key: 'tall', ...line.tall },
];

/**
 * One blue line: a scribble that straightens into handwriting as you scroll.
 * The printed words underneath are what Glyph returned for these exact strokes.
 */
export default function Line() {
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = box.current!;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const drawings = layouts.map(({ key, strokes }) => {
            const svg = el.querySelector<SVGSVGElement>(`[data-layout="${key}"]`)!;
            // The scribble is long, so it gets less of the scroll than its length would claim.
            const weight = strokes.map((s, i) => i ? s.length : s.length * 0.16);
            const total = weight.reduce((a, b) => a + b, 0);
            let sum = 0;
            const paths = Array.from(svg.querySelectorAll('path')).map((path, i) => {
                const from = sum / total;
                sum += weight[i];
                return { path, from, to: sum / total, length: strokes[i].length + 2 };
            });
            return { svg, paths, words: Array.from(svg.querySelectorAll('text')) };
        });
        let raf = 0, now = -1, last = 0;

        const draw = () => {
            for (const { svg, paths, words } of drawings) {
                if (!svg.clientWidth) continue;
                for (const { path, from, to, length } of paths) {
                    const k = Math.max(0, Math.min(1, (now - from) / (to - from)));
                    path.style.strokeDasharray = `${length}`;
                    path.style.strokeDashoffset = `${length * (1 - k)}`;
                    path.style.visibility = k ? 'visible' : 'hidden';
                }
                // hello is strokes 1 to 4 or so; each word prints once its last stroke is down.
                words.forEach(word => { word.dataset.read = String(now >= paths[Number(word.dataset.after)].to - 0.004); });
            }
        };
        const goal = () => {
            const r = el.getBoundingClientRect();
            return Math.max(0, Math.min(1, (innerHeight * 0.92 - r.top) / (innerHeight * 0.36 + r.height * 0.62)));
        };
        const tick = (t: number) => {
            raf = 0;
            const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
            last = t;
            const to = goal();
            now += (to - now) * Math.min(1, dt * 5.5);
            if (Math.abs(to - now) < 0.0008) now = to;
            draw();
            if (now !== to) raf = requestAnimationFrame(tick); else last = 0;
        };
        const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
        now = goal() >= 1 ? 1 : 0;
        draw();
        wake();
        addEventListener('scroll', wake, { passive: true });
        addEventListener('resize', wake);
        return () => {
            cancelAnimationFrame(raf);
            removeEventListener('scroll', wake);
            removeEventListener('resize', wake);
        };
    }, []);

    return (
        <div ref={box} className={styles.line} role="img" aria-label="A blue scribble that turns into the handwritten words hello and नमस्ते, with the same words in print underneath.">
            {layouts.map(({ key, w, h, strokes, hello, namaste, helloEnds }) => (
                <svg key={key} data-layout={key} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
                    {strokes.map(({ d }, i) => <path key={i} d={d} />)}
                    <text x={hello[0]} y={hello[1]} data-after={helloEnds} data-read="true">hello</text>
                    <text x={namaste[0]} y={namaste[1]} data-after={strokes.length - 1} data-read="true" lang="ne">नमस्ते</text>
                </svg>
            ))}
        </div>
    );
}
