'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { contact, destinations, work } from '@/data/work';
import { bounds, closest, fit, lengthOf, script, toLine, upTo, type Box, type Stroke } from './ink';
import { Painter } from './paint';
import { world } from './world';
import styles from './sky.module.css';

type Read = { text: string; box: Box; match: string | null };
type Status = 'idle' | 'fetching' | 'reading' | 'unclear' | 'failed';

const PEN = (w: number) => Math.max(9, Math.min(19, w * 0.0135));

function nameBox(w: number, h: number): Box {
    return w < 720
        ? { x: w * 0.07, y: h * 0.33, w: w * 0.86, h: h * 0.2 }
        : { x: w * 0.13, y: h * 0.27, w: w * 0.74, h: h * 0.37 };
}

export default function Sky() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const skyRef = useRef<HTMLDivElement>(null);
    const planeRef = useRef<HTMLDivElement>(null);
    const armedRef = useRef(false);
    const [armed, setArmed] = useState(false);
    const [read, setRead] = useState<Read | null>(null);
    const [status, setStatus] = useState<Status>('idle');

    const arm = useCallback((on: boolean) => { armedRef.current = on; setArmed(on); }, []);

    useEffect(() => {
        const canvas = canvasRef.current!, sky = skyRef.current!, plane = planeRef.current!;
        const painter = Painter.create(canvas);
        const calm = matchMedia('(prefers-reduced-motion: reduce)');
        let raf = 0, last = 0, time = 40, w = 0, h = 0, hero = 0;
        let name: Stroke[] = [], nameLength = 0, written = calm.matches ? Infinity : 0;
        let ink: Stroke[] = [], drawing = false, inkStale = false;
        let nameGone = 0, nameTarget = 0, inkGone = 1, inkTarget = 1, shade = 0;
        let pointer: [number, number] | null = null;
        let stale = true, slow = 0, frames = 0;
        const at = { x: -80, y: 0, vx: 0, vy: 0, angle: -0.1 };
        let worker: Worker | null = null, ready = false, job = 0;
        const timers = new Set<ReturnType<typeof setTimeout>>();
        let pause: ReturnType<typeof setTimeout> | undefined;

        const later = (fn: () => void, ms: number) => {
            const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
            timers.add(id);
            return id;
        };
        const settle = () => { timers.forEach(clearTimeout); timers.clear(); };
        const wake = () => { stale = true; if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

        const resize = () => {
            w = canvas.clientWidth; h = canvas.clientHeight; hero = sky.offsetHeight;
            painter?.resize(w, h, hero);
            name = fit(script('Prashant'), nameBox(w, hero));
            nameLength = lengthOf(name);
            if (painter) painter.nameBox = bounds(name);
            painter?.name.draw(written >= nameLength ? name : upTo(name, written).drawn, PEN(w));
            painter?.ink.draw(ink, PEN(w));
            if (at.x < 0) at.y = hero * 0.5;
            // Resizing clears the canvas, so repaint before the browser does.
            painter?.draw({ scroll: scrollY, time, shade, nameGone, inkGone });
            wake();
        };

        function fly(dt: number, tip: [number, number] | null, heading: number | null) {
            let target = tip ?? pointer;
            if (!target) target = [w * 0.82 + Math.cos(time * 0.32) * w * 0.09, hero * 0.2 + Math.sin(time * 0.64) * hero * 0.05];
            const px = at.x, py = at.y;
            if (tip || (drawing && pointer)) { [at.x, at.y] = target; }
            else {
                const k = pointer ? 90 : 9, c = pointer ? 17 : 5;
                at.vx += ((target[0] - at.x) * k - at.vx * c) * dt;
                at.vy += ((target[1] - at.y) * k - at.vy * c) * dt;
                at.x += at.vx * dt; at.y += at.vy * dt;
            }
            const mx = at.x - px, my = at.y - py;
            if (tip || drawing) { at.vx = mx / dt * 0.4; at.vy = my / dt * 0.4; }
            if (heading !== null || Math.hypot(mx, my) > 0.35) {
                const want = heading ?? Math.atan2(my, mx);
                const turn = Math.atan2(Math.sin(want - at.angle), Math.cos(want - at.angle));
                at.angle += turn * Math.min(1, dt * (tip ? 16 : 9));
            }
            plane.style.transform = `translate3d(${at.x}px,${at.y}px,0) rotate(${at.angle}rad)`;
        }

        function frame(now: number) {
            raf = 0;
            const gap = last ? now - last : 16;
            const dt = Math.min(0.034, gap / 1000);
            const inSky = scrollY < hero;
            const moving = !calm.matches && inSky;
            const signing = written < nameLength;
            const shadeTo = world.shade;
            // Clouds drift at half rate when nothing else is happening.
            const busy = stale || signing || drawing || inkStale || nameGone !== nameTarget || inkGone !== inkTarget || shade !== shadeTo;
            if (!busy && moving && last && now - last < 30) { raf = requestAnimationFrame(frame); return; }

            if (last && busy) {
                slow += gap > 60 ? 4 : gap > 26 ? 1 : 0;
                if (++frames === 40 || slow >= 24) {
                    if (painter && slow >= 24 && painter.quality > 0.4) { painter.quality *= 0.7; resize(); }
                    frames = slow = 0;
                }
            }
            last = now;
            stale = false;
            if (moving) time += dt;

            const approach = (value: number, to: number, seconds: number) =>
                calm.matches ? to : value < to ? Math.min(to, value + dt / seconds) : Math.max(to, value - dt / seconds);
            nameGone = approach(nameGone, nameTarget, nameTarget ? 1.1 : 1.8);
            inkGone = approach(inkGone, inkTarget, 1);
            shade = approach(shade, shadeTo, 0.55);

            let tip: [number, number] | null = null, heading: number | null = null;
            if (signing) {
                written += Math.min(gap, 120) / 1000 * nameLength / 3.1;
                const pen = upTo(name, written);
                painter?.name.draw(pen.drawn, PEN(w));
                if (!pen.done && nameTarget === 0) { tip = pen.tip; heading = pen.angle; }
            }
            if (inkStale) { painter?.ink.draw(ink, PEN(w)); inkStale = false; }
            if (moving) fly(dt, tip, heading);
            painter?.draw({ scroll: scrollY, time, shade, nameGone, inkGone });

            if (moving || nameGone !== nameTarget || inkGone !== inkTarget || shade !== shadeTo) raf = requestAnimationFrame(frame);
        }

        function ask() {
            if (!worker) {
                worker = new Worker('/glyph/reader.js', { type: 'module' });
                worker.onmessage = ({ data }) => {
                    if (data.type === 'ready') ready = true;
                    else if (data.type === 'read' && data.id === job) show(data.text, data.confidence);
                    else if (data.type === 'error') fail();
                };
                worker.onerror = fail;
                worker.postMessage({ type: 'load' });
            }
        }
        function fail() {
            worker?.terminate();
            worker = null; ready = false;
            setStatus('failed');
            clearInk();
        }
        function clearInk() {
            inkTarget = 1;
            nameTarget = 0;
            wake();
            later(() => { ink = []; }, 1000);
        }
        function submit() {
            if (!ink.length || !worker) return;
            setStatus(ready ? 'reading' : 'fetching');
            const line = toLine(ink);
            worker.postMessage({ type: 'read', id: ++job, ...line }, [line.gray.buffer]);
        }
        function show(text: string, confidence: number) {
            if (!text || confidence < 0.45) { setStatus('unclear'); clearInk(); return; }
            const match = closest(text, destinations);
            const box = bounds(ink);
            setStatus('idle');
            setRead({ text: match ? work.find(p => p.id === match)!.name : text, box, match });
            inkTarget = 1;
            wake();
            later(() => { ink = []; }, 1000);
            if (match) {
                arm(false);
                later(() => window.dispatchEvent(new CustomEvent('pick-up', { detail: match })), 1300);
            }
            later(() => { setRead(null); nameTarget = 0; wake(); }, match ? 2600 : 3800);
        }

        const point = (e: PointerEvent): [number, number] => {
            const box = sky.getBoundingClientRect();
            return [e.clientX - box.left, e.clientY - box.top];
        };
        const down = (e: PointerEvent) => {
            if (e.button || (e.pointerType === 'touch' && !armedRef.current)) return;
            e.preventDefault();
            sky.setPointerCapture(e.pointerId);
            clearTimeout(pause);
            settle();
            ask();
            setRead(null);
            setStatus('idle');
            job++;
            if (inkTarget === 1) { ink = []; inkGone = inkTarget = 0; }
            written = Math.max(written, nameLength);
            nameTarget = 1;
            drawing = true;
            pointer = point(e);
            ink.push([pointer]);
            inkStale = true;
            wake();
        };
        const move = (e: PointerEvent) => {
            if (e.pointerType === 'touch' && !drawing) return;
            pointer = point(e);
            if (!drawing) return;
            const stroke = ink[ink.length - 1];
            for (const each of e.getCoalescedEvents?.() ?? [e]) {
                const p = point(each), q = stroke[stroke.length - 1];
                if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.5) stroke.push(p);
            }
            inkStale = true;
            wake();
        };
        const up = (e: PointerEvent) => {
            if (!drawing) return;
            drawing = false;
            if (e.pointerType === 'touch') pointer = null;
            pause = setTimeout(submit, 950);
        };
        const leave = () => { if (!drawing) pointer = null; };
        const visible = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); };

        world.wake = wake;
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        observer.observe(sky);
        sky.addEventListener('pointerdown', down);
        sky.addEventListener('pointermove', move);
        sky.addEventListener('pointerup', up);
        sky.addEventListener('pointercancel', up);
        sky.addEventListener('pointerleave', leave);
        addEventListener('scroll', wake, { passive: true });
        document.addEventListener('visibilitychange', visible);
        calm.addEventListener('change', wake);

        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(pause);
            settle();
            observer.disconnect();
            sky.removeEventListener('pointerdown', down);
            sky.removeEventListener('pointermove', move);
            sky.removeEventListener('pointerup', up);
            sky.removeEventListener('pointercancel', up);
            sky.removeEventListener('pointerleave', leave);
            removeEventListener('scroll', wake);
            document.removeEventListener('visibilitychange', visible);
            calm.removeEventListener('change', wake);
            world.wake = () => {};
            worker?.terminate();
            painter?.dispose();
        };
    }, [arm]);

    const message = {
        idle: '',
        fetching: 'Fetching the model, 12 MB. It stays in your browser after this.',
        reading: 'Reading',
        unclear: 'I couldn’t read that. Try larger letters on one line.',
        failed: 'The model didn’t load. Everything I’ve made is just below.',
    }[status];

    return (
        <>
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
            <section className={styles.hero}>
                <div ref={skyRef} className={styles.sky} data-armed={armed} aria-hidden="true" />
                <div ref={planeRef} className={styles.plane} aria-hidden="true">
                    <svg viewBox="-24 -20 48 40" width="48" height="40">
                        <path d="M2-18c3 0 4 1 5 4l2 11-10 1-3-13c0-2 2-3 6-3ZM2 18c3 0 4-1 5-4l2-11L-1 2l-3 13c0 2 2 3 6 3Z" fill="#e4472b" />
                        <path d="M-20-7c2-1 4 0 5 2l2 5-2 5c-1 2-3 3-5 2l1-7Z" fill="#b8321d" />
                        <path d="M-19-1.500C-10-5 6-5 14-3.500c4 1 5 2 5 3.500s-1 2.500-5 3.500C6 5-10 5-19 1.500Z" fill="#fff6e6" />
                        <path d="M4-3c3 0 5 1 5 3S7 3 4 3 1 2 1 0s1-3 3-3Z" fill="#1d3148" />
                        <path d="M20.500-7v14" stroke="#1d3148" strokeWidth="1.400" strokeLinecap="round" />
                    </svg>
                </div>
                <h1 className={styles.who}>I’m Prashant Chataut.<br />I build AI models at Consica Labs,<br />and apps of my own.</h1>
                <nav className={styles.nav} aria-label="Main">
                    <a href="#work">Work</a>
                    <a href="/writes">Writing</a>
                    <a href={`mailto:${contact.email}`}>Email</a>
                </nav>
                {read && (
                    <p
                        className={styles.read}
                        style={{
                            left: read.box.x + read.box.w / 2,
                            top: read.box.y + read.box.h / 2,
                            fontSize: `min(${Math.max(56, Math.min(200, read.box.h * 1.05))}px, ${(150 / Math.max(3, read.text.length)).toFixed(1)}vw)`,
                        }}
                    >
                        {read.text}
                    </p>
                )}
                <div className={styles.invite}>
                    <p data-hidden={!!message}>Write a word in the sky and Glyph, my handwriting model, will read it. <span>A project’s name takes you to it.</span></p>
                    <p className={styles.status} role="status">{message}{read && <span className={styles.spoken}>Glyph read {read.text}</span>}</p>
                    <button type="button" onClick={() => arm(!armed)} aria-pressed={armed}>{armed ? 'Stop writing' : 'Write in the sky'}</button>
                </div>
            </section>
        </>
    );
}
