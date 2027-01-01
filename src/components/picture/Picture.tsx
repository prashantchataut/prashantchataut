'use client';

import { useEffect, useRef, useState } from 'react';
import { calm } from '@/lib/calm';
import { getPress, type Shot } from './press';
import styles from './picture.module.css';

type Props = {
    src: string;
    width: number;
    height: number;
    alt: string;
    /** Stills named 00, 01 and so on, run through as the page scrolls. */
    reel?: { path: string; count: number };
};

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
});

export default function Picture({ src, width, height, alt, reel }: Props) {
    const box = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const [painted, setPainted] = useState(false);
    const reelPath = reel?.path, reelCount = reel?.count ?? 0;

    useEffect(() => {
        const frame = box.current!, surface = canvas.current!;
        const ctx = surface.getContext('2d')!;
        let raf = 0, last = 0, scale = 1, alive = true, pushTo = 0;
        const shot: Shot = { image: null!, landed: 0, x: 0, y: 0, push: 0 };

        const paint = () => {
            const press = shot.image && getPress();
            if (!press) return;
            press.print(ctx, scale, shot);
            setPainted(true);
        };
        const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
        const tick = (now: number) => {
            raf = 0;
            const dt = Math.min(0.04, last ? (now - last) / 1000 : 0.016);
            last = now;
            shot.landed = calm.matches ? 1 : Math.min(1, shot.landed + dt / 0.9);
            shot.push += (pushTo - shot.push) * Math.min(1, dt * (pushTo ? 12 : 3.2));
            pushTo *= Math.exp(-dt * 5);
            if (pushTo < 0.004) pushTo = 0;
            if (shot.push < 0.004 && !pushTo) shot.push = 0;
            paint();
            if (shot.landed < 1 || shot.push) raf = requestAnimationFrame(tick);
        };
        const size = () => {
            const w = frame.clientWidth, h = frame.clientHeight;
            if (!w) return;
            scale = Math.min(devicePixelRatio || 1, 1.5);
            surface.width = Math.round(w * scale);
            surface.height = Math.round(h * scale);
            paint();
        };

        const stills: HTMLImageElement[] = [];
        const scrub = () => {
            const room = document.documentElement.scrollHeight - innerHeight;
            const still = stills[Math.round(Math.max(0, Math.min(1, scrollY / room)) * (reelCount - 1))];
            if (!still || still === shot.image) return;
            shot.image = still;
            wake();
        };
        const threadReel = async () => {
            for (let i = 0; i < reelCount && alive; i++) {
                const still = await load(`${reelPath}${String(i).padStart(2, '0')}.webp`).catch(() => null);
                if (still) stills[i] = still;
                if (alive) scrub();
            }
        };

        const near = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            near.disconnect();
            load(src).then(image => {
                if (!alive) return;
                shot.image = image;
                size();
                watch.observe(frame);
                if (reelPath && !calm.matches) {
                    addEventListener('scroll', scrub, { passive: true });
                    void threadReel();
                }
            }, () => {});
        }, { rootMargin: '900px 0px' });
        const watch = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            watch.disconnect();
            wake();
        }, { rootMargin: '0px 0px -6% 0px' });
        near.observe(frame);

        let px = 0, py = 0;
        const blow = (e: PointerEvent) => {
            if (e.pointerType === 'touch' || calm.matches || shot.landed < 1) return;
            const r = frame.getBoundingClientRect();
            const speed = Math.hypot(e.clientX - px, e.clientY - py);
            px = e.clientX; py = e.clientY;
            shot.x += (px - r.left - shot.x) * (shot.push < 0.05 ? 1 : 0.5);
            shot.y += (py - r.top - shot.y) * (shot.push < 0.05 ? 1 : 0.5);
            pushTo = Math.min(1, pushTo + speed / 90);
            wake();
        };
        frame.addEventListener('pointermove', blow);
        const observer = new ResizeObserver(size);
        observer.observe(frame);

        return () => {
            alive = false;
            cancelAnimationFrame(raf);
            near.disconnect();
            watch.disconnect();
            observer.disconnect();
            removeEventListener('scroll', scrub);
            frame.removeEventListener('pointermove', blow);
        };
    }, [src, reelPath, reelCount]);

    return (
        <div ref={box} className={styles.picture} style={{ aspectRatio: `${width} / ${height}` }} data-painted={painted}>
            {/* Without WebGL or scripts this is the picture. */}
            <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className={styles.flat} />
            <canvas ref={canvas} aria-hidden="true" />
        </div>
    );
}
