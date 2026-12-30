'use client';

import { useEffect, useRef, useState } from 'react';
import { calm } from '@/lib/calm';
import styles from './film.module.css';
import { getProjector } from './projector';

type Props = {
    name: string;
    width: number;
    height: number;
    alt: string;
    /** The real app, shown in place of the film. */
    screens?: { src: string; alt: string };
    showScreens?: boolean;
};

export default function Film({ name, width, height, alt, screens, showScreens = false }: Props) {
    const box = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const hidden = useRef(showScreens);
    const update = useRef(() => {});
    const [playing, setPlaying] = useState(false);

    useEffect(() => {
        const frame = box.current!, surface = canvas.current!;
        const ctx = surface.getContext('2d')!;
        let video: HTMLVideoElement | null = null, near = false, raf = 0, shown = -1;

        const draw = () => {
            raf = 0;
            if (!video) return;
            if (video.readyState >= 2 && video.currentTime !== shown) {
                shown = video.currentTime;
                getProjector()?.show(video, ctx);
                setPlaying(true);
            }
            if (!video.paused) raf = requestAnimationFrame(draw);
        };
        const run = () => { if (!raf) raf = requestAnimationFrame(draw); };

        // Until a frame has been drawn, and whenever a browser refuses to play, the still stands in.
        const load = () => {
            if (video || calm.matches || !getProjector()) return;
            surface.width = width;
            surface.height = height;
            video = document.createElement('video');
            video.muted = video.loop = video.playsInline = true;
            video.preload = 'auto';
            video.addEventListener('loadeddata', run);
            video.src = `/film/${name}.mp4`;
        };
        const act = () => {
            if (near) load();
            if (!video) return;
            if (inView && !hidden.current && !calm.matches) video.play().then(run, () => setPlaying(false));
            else video.pause();
        };
        update.current = act;

        let inView = false;
        const approach = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            near = true;
            approach.disconnect();
            act();
        }, { rootMargin: '700px 0px' });
        const view = new IntersectionObserver(([e]) => { inView = e.isIntersecting; act(); }, { threshold: 0.12 });
        approach.observe(frame);
        view.observe(frame);
        const unwatch = calm.watch(act);

        return () => {
            cancelAnimationFrame(raf);
            approach.disconnect();
            view.disconnect();
            unwatch();
            if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; }
        };
    }, [name, width, height]);

    useEffect(() => { hidden.current = showScreens; update.current(); }, [showScreens]);

    return (
        <div ref={box} className={styles.film} style={{ aspectRatio: `${width} / ${height}` }} data-playing={playing} data-app={showScreens}>
            <img src={`/film/${name}.webp`} alt={showScreens ? '' : alt} width={width} height={height} loading="lazy" decoding="async" className={styles.still} />
            <canvas ref={canvas} aria-hidden="true" />
            {screens && showScreens && <img src={screens.src} alt={screens.alt} className={styles.app} />}
        </div>
    );
}
