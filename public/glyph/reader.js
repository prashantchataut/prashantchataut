// Runs Glyph (github.com/prashantchataut/ocr) on one handwritten line, off the main thread.
import * as ort from 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort.wasm.min.mjs';

const HUB = 'https://huggingface.co/NikitHamal/glyph-ocr/resolve/main/';
const CACHE = 'glyph-core-v1';

ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
ort.env.wasm.numThreads = 1;

async function cached(url) {
    const store = 'caches' in self ? await caches.open(CACHE).catch(() => null) : null;
    const hit = await store?.match(url);
    if (hit) return hit;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    await store?.put(url, res.clone()).catch(() => {});
    return res;
}

let model;
function load() {
    model ??= Promise.all([
        cached(HUB + 'glyph-core.int8.onnx')
            .then(r => r.arrayBuffer())
            .then(b => ort.InferenceSession.create(b, { executionProviders: ['wasm'] })),
        cached(HUB + 'charset.json').then(r => r.json()),
    ]).then(([session, charset]) => ({ session, chars: [...charset.chars] }));
    model.catch(() => { model = undefined; });
    return model;
}

async function read({ gray, width, height }) {
    const { session, chars } = await load();
    const input = new ort.Tensor('float32', gray, [1, 1, height, width]);
    const output = (await session.run({ [session.inputNames[0]]: input }))[session.outputNames[0]];
    const [, steps, classes] = output.dims;
    let text = '', last = 0, sum = 0, count = 0;
    for (let t = 0; t < steps; t++) {
        const row = output.data.subarray(t * classes, (t + 1) * classes);
        let best = 0;
        for (let k = 1; k < classes; k++) if (row[k] > row[best]) best = k;
        if (best && best !== last) {
            let total = 0;
            for (const v of row) total += Math.exp(v - row[best]);
            text += chars[best - 1] ?? '';
            sum += 1 / total;
            count++;
        }
        last = best;
    }
    return { text: text.trim(), confidence: count ? sum / count : 0 };
}

self.onmessage = async ({ data }) => {
    try {
        if (data.type === 'load') {
            await load();
            self.postMessage({ type: 'ready' });
        } else {
            self.postMessage({ type: 'read', id: data.id, ...(await read(data)) });
        }
    } catch (error) {
        self.postMessage({ type: 'error', id: data.id, message: String(error) });
    }
};
