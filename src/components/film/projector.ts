import { compile } from '../picture/press';

/**
 * Plays films with see-through backgrounds. Each video carries its colour in the top half and
 * its shape in the bottom half, because no single transparent format plays in every browser.
 */
const VERTEX = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FRAGMENT = `
precision mediump float;
varying vec2 uv;
uniform sampler2D film;
void main(){
  float y = clamp(uv.y, .002, .998)*.5;
  float a = smoothstep(.03, .16, texture2D(film, vec2(uv.x, y+.5)).r);
  gl_FragColor = vec4(texture2D(film, vec2(uv.x, y)).rgb*a, a);
}`;

class Projector {
    private canvas = document.createElement('canvas');
    private gl: WebGLRenderingContext;

    constructor() {
        const gl = this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
        if (!gl) throw new Error('no webgl');
        this.gl = gl;
        compile(gl, VERTEX, FRAGMENT);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
            gl.texParameteri(gl.TEXTURE_2D, key, value);
        }
    }

    show(video: HTMLVideoElement, to: CanvasRenderingContext2D) {
        const { gl, canvas } = this;
        const { width, height } = to.canvas;
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        gl.viewport(0, 0, width, height);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        to.clearRect(0, 0, width, height);
        to.drawImage(canvas, 0, 0);
    }
}

let projector: Projector | null | undefined;
export function getProjector() {
    if (projector === undefined) {
        try { projector = new Projector(); } catch { projector = null; }
    }
    return projector;
}
