'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { destinations, work } from '@/data/work';
import { calm } from '@/lib/calm';
import { bounds, closest, fit, lengthOf, toLine, upTo, type Box, type Stroke } from './ink';
import { signature } from './name';
import { Painter } from './paint';
import styles from './sky.module.css';

type Read = { text: string; box: Box };
type Status = 'idle' | 'fetching' | 'reading' | 'unclear' | 'failed';

const PEN = (w: number) => Math.max(6, Math.min(15, w * 0.0105));

function nameBox(w: number, h: number): Box {
    return w < 720
        ? { x: w * 0.06, y: h * 0.2, w: w * 0.88, h: h * 0.26 }
        : { x: Math.max(w * 0.09, (w - 1400) / 2 + 64), y: h * 0.11, w: Math.min(w * 0.66, 1080), h: h * 0.36 };
}

export default function Sky() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const skyRef = useRef<HTMLDivElement>(null);
    const armedRef = useRef(false);
    const [painted, setPainted] = useState(false);
    const [armed, setArmed] = useState(false);
    const [read, setRead] = useState<Read | null>(null);
    const [status, setStatus] = useState<Status>('idle');

    const arm = useCallback((on: boolean) => { armedRef.current = on; setArmed(on); }, []);

    useEffect(() => {
        const canvas = canvasRef.current!, sky = skyRef.current!;
        const painter = Painter.create(canvas);
        if (!painter) return;
        let raf = 0, last = 0, time = 20, w = 0, h = 0;
        let name: Stroke[] = [], nameLength = 0, written = calm.matches ? Infinity : 0;
        let ink: Stroke[] = [], drawing = false, inkStale = false;
        let nameGone = 0, nameTarget = 0, inkGone = 1, inkTarget = 1;
        let pointer: [number, number] | null = null;
        let stale = true, slow = 0, frames = 0, alive = true;
        const at = { x: -60, y: 0, vx: 0, vy: 0, angle: 0 };
        let worker: Worker | null = null, ready = false, job = 0;
        const timers = new Set<ReturnType<typeof setTimeout>>();
        let pause: ReturnType<typeof setTimeout> | undefined;

        const later = (fn: () => void, ms: number) => {
            const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
            timers.add(id);
        };
        const settle = () => { timers.forEach(clearTimeout); timers.clear(); };
        const wake = () => { stale = true; if (!raf && !document.hidden && painter.ready) { last = 0; raf = requestAnimationFrame(frame); } };
        const show = () => painter.draw({ scroll: scrollY, time, nameGone, inkGone, plane: calm.matches ? [-99, -99, 0] : [at.x, at.y, at.angle] });

        const resize = () => {
            if (canvas.clientWidth === w && canvas.clientHeight === h) return;
            w = canvas.clientWidth; h = canvas.clientHeight;
            painter.resize(w, h);
            name = fit(signature, nameBox(w, h));
            nameLength = lengthOf(name);
            painter.name.draw(written >= nameLength ? name : upTo(name, written).drawn, PEN(w));
            painter.ink.draw(ink, PEN(w));
            if (at.x < 0) at.y = h * 0.5;
            // Resizing clears the canvas, so repaint before the browser does.
            show();
            wake();
        };

        function fly(dt: number, tip: [number, number] | null, heading: number | null) {
            const target = tip ?? pointer ?? [w * 0.84 + Math.cos(time * 0.3) * w * 0.08, h * 0.17 + Math.sin(time * 0.6) * h * 0.05];
            const px = at.x, py = at.y;
            if (tip || (drawing && pointer)) { [at.x, at.y] = target; }
            else {
                const k = pointer ? 70 : 8, c = pointer ? 15 : 4.6;
                at.vx += ((target[0] - at.x) * k - at.vx * c) * dt;
                at.vy += ((target[1] - at.y) * k - at.vy * c) * dt;
                at.x += at.vx * dt; at.y += at.vy * dt;
            }
            const mx = at.x - px, my = at.y - py;
            if (tip || drawing) { at.vx = mx / dt * 0.4; at.vy = my / dt * 0.4; }
            if (heading !== null || Math.hypot(mx, my) > 0.35) {
                const want = heading ?? Math.atan2(my, mx);
                at.angle += Math.atan2(Math.sin(want - at.angle), Math.cos(want - at.angle)) * Math.min(1, dt * (tip ? 15 : 8));
            }
        }

        function frame(now: number) {
            raf = 0;
            const gap = last ? now - last : 16;
            const inView = scrollY < h;
            const moving = !calm.matches && inView;
            const signing = written < nameLength;
            const busy = stale || signing || drawing || inkStale || !!pointer || nameGone !== nameTarget || inkGone !== inkTarget;
            // Clouds alone don't need sixty frames a second.
            if (!busy && moving && last && gap < 30) { raf = requestAnimationFrame(frame); return; }
            const dt = Math.min(0.034, gap / 1000);

            if (last && busy) {
                slow += gap > 60 ? 4 : gap > 26 ? 1 : 0;
                if (++frames === 40 || slow >= 24) {
                    if (slow >= 24 && painter!.quality > 0.45) { painter!.quality *= 0.75; w = 0; resize(); }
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

            let tip: [number, number] | null = null, heading: number | null = null;
            if (signing) {
                written += Math.min(gap, 120) / 1000 * nameLength / 3.4;
                const pen = upTo(name, written);
                painter!.name.draw(pen.drawn, PEN(w));
                if (!pen.done && nameTarget === 0) { tip = pen.tip; heading = pen.angle; }
            }
            if (inkStale) { painter!.ink.draw(ink, PEN(w)); inkStale = false; }
            if (moving) fly(dt, tip, heading);
            if (inView) show();
            if (moving || (inView && (nameGone !== nameTarget || inkGone !== inkTarget))) raf = requestAnimationFrame(frame);
        }

        function ask() {
            if (worker) return;
            worker = new Worker('/glyph/reader.js', { type: 'module' });
            worker.onmessage = ({ data }) => {
                if (data.type === 'ready') ready = true;
                else if (data.type === 'read' && data.id === job) answer(data.text, data.confidence);
                else if (data.type === 'error') fail();
            };
            worker.onerror = fail;
            worker.postMessage({ type: 'load' });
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
        function answer(text: string, confidence: number) {
            if (!text || confidence < 0.45) { setStatus('unclear'); clearInk(); return; }
            const match = closest(text, destinations);
            setStatus('idle');
            setRead({ text: match ? work.find(p => p.id === match)!.name : text, box: bounds(ink) });
            inkTarget = 1;
            wake();
            later(() => { ink = []; }, 1000);
            if (match) {
                arm(false);
                later(() => {
                    const place = document.getElementById(match);
                    place?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
                    place?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
                }, 1500);
            }
            later(() => { setRead(null); nameTarget = 0; wake(); }, match ? 2800 : 4000);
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
            painter.name.draw(name, PEN(w));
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
            const between = e.getCoalescedEvents?.() ?? [];
            for (const each of between.length ? between : [e]) {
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

        const observer = new ResizeObserver(resize);
        painter.load().then(() => {
            if (!alive) return;
            resize();
            observer.observe(canvas);
            setPainted(true);
        }, () => {});
        sky.addEventListener('pointerdown', down);
        sky.addEventListener('pointermove', move);
        sky.addEventListener('pointerup', up);
        sky.addEventListener('pointercancel', up);
        sky.addEventListener('pointerleave', leave);
        addEventListener('scroll', wake, { passive: true });
        document.addEventListener('visibilitychange', visible);
        const unwatch = calm.watch(() => {
            if (calm.matches && nameLength) { written = nameLength; painter.name.draw(name, PEN(w)); }
            wake();
        });

        return () => {
            alive = false;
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
            unwatch();
            worker?.terminate();
        };
    }, [arm]);

    const message = {
        idle: 'Write a word in the sky. Glyph, a model I built, will try to read it.',
        fetching: 'Loading the model, 12 MB the first time.',
        reading: 'Reading.',
        unclear: 'Glyph couldn’t read that. Try bigger letters on one line.',
        failed: 'The model didn’t load. Check your connection and write again.',
    }[status];

    return (
        <section className={styles.hero}>
            <canvas ref={canvasRef} className={styles.canvas} data-painted={painted} aria-hidden="true" />
            <div ref={skyRef} className={styles.sky} data-armed={armed} aria-hidden="true" />
            {read && (
                <p
                    className={styles.read}
                    style={{
                        left: read.box.x + read.box.w / 2,
                        top: read.box.y + read.box.h / 2,
                        fontSize: `min(${Math.max(56, Math.min(190, read.box.h))}px, ${(150 / Math.max(3, read.text.length)).toFixed(1)}vw)`,
                    }}
                >
                    {read.text}
                </p>
            )}
            <div className={styles.words}>
                <h1><span>I’m Prashant Chataut.</span> I build AI models and apps.</h1>
                <div className={styles.invite}>
                    <p role="status">{read ? `Glyph read “${read.text}”.` : message}</p>
                    <button type="button" onClick={() => arm(!armed)} aria-pressed={armed}>{armed ? 'Stop writing' : 'Write in the sky'}</button>
                </div>
            </div>
        </section>
    );
}
