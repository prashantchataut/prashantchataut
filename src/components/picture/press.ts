/**
 * The pictures on this site are stored smooth and small. This sprays them onto the page:
 * grain, tiles or engraving, at the resolution of the screen, with one WebGL context shared by all of them.
 */
export type Finish = 'spray' | 'tiles' | 'engraving' | 'plain';

export type Shot = {
    image: HTMLImageElement;
    finish: Finish;
    /** 0 is loose pigment in the air, 1 is landed. */
    landed: number;
    /** Where a pointer is blowing on it, in CSS pixels, and how hard (0 to 1). */
    x: number; y: number; push: number;
};

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uScale, uLanded, uFinish;
uniform vec3 uPush;
uniform sampler2D uImage, uNoise;

vec4 noise(vec2 p){ return texture2D(uNoise, (floor(p)+.5)/256.); }
vec4 pick(vec2 px){ return texture2D(uImage, px/uSize); }

void main(){
  vec2 px = vec2(gl_FragCoord.x/uScale, uSize.y - gl_FragCoord.y/uScale);
  float away = 1.-uLanded;
  vec2 from = px-uPush.xy;
  float blow = uPush.z*exp(-dot(from,from)/9000.);
  vec4 c; float a;

  if(uFinish < .5){
    vec4 n = noise(gl_FragCoord.xy), m = noise(gl_FragCoord.xy*.5+vec2(91.,37.));
    vec2 j = n.xy+m.xy-1.;
    float reach = clamp(uSize.x/190., 2., 4.2) + away*away*230.*(.35+m.z) + blow*70.;
    c = pick(px + j*reach - normalize(from+.01)*blow*34.*n.z);
    a = c.a*smoothstep(m.w*.75, m.w*.75+.25, uLanded*1.02);
    a = smoothstep(n.z*.86, n.z*.86+.14, a+.02*step(.03,a));
    c.rgb = c.a > .001 ? c.rgb/c.a : c.rgb;
    c.rgb += (n.w-.5)*.12;
  } else if(uFinish < 1.5){
    float cell = clamp(uSize.x/118., 5., 11.);
    vec2 id = floor(px/cell);
    vec4 n = noise(id), m = noise(id+vec2(57.,113.));
    vec2 j = n.xy+m.xy-1.;
    c = pick((id+.5+j*(.55+away*away*16.+blow*7.))*cell);
    a = step(m.w*.94+.03, c.a*smoothstep(n.z*.7, n.z*.7+.3, uLanded));
    c.rgb = c.a > .001 ? c.rgb/c.a : c.rgb;
    c.rgb += (n.w-.5)*.17 + (noise(gl_FragCoord.xy).x-.5)*.05;
  } else if(uFinish < 2.5){
    float cell = max(1., floor(uScale+.01))/uScale;
    vec2 id = floor(px/cell);
    vec4 n = noise(id);
    vec2 j = (n.xy-.5)*(away*away*60.+blow*46.);
    c = pick((id+.5)*cell+j);
    float ink = c.a > .001 ? 1.-dot(c.rgb/c.a, vec3(.3,.59,.11)) : 0.;
    ink *= c.a;
    // Rows fill in order, so mid tones become engraved lines and darks close up.
    float row = mod(id.y, 4.);
    float order = row < .5 ? 0. : row < 1.5 ? .5 : row < 2.5 ? .25 : .75;
    float t = order + (mod(id.x*1.+floor(id.y/4.)*2., 4.) < 1.5 ? .02 : .13) + (n.z-.5)*.10;
    a = step(t+.05, ink*(1.-away*away*(.5+n.w)));
    c.rgb = vec3(.105,.11,.14);
  } else {
    vec4 n = noise(gl_FragCoord.xy), m = noise(gl_FragCoord.xy*.5+vec2(91.,37.));
    vec2 j = n.xy+m.xy-1.;
    c = pick(px + j*away*away*230.*(.35+m.z));
    a = c.a*smoothstep(m.w*.75, m.w*.75+.25, uLanded*1.02);
    c.rgb = c.a > .001 ? c.rgb/c.a : c.rgb;
  }
  c.rgb = clamp(c.rgb, 0., 1.);
  gl_FragColor = vec4(c.rgb*a, a);
}`;

const FINISH: Record<Finish, number> = { spray: 0, tiles: 1, engraving: 2, plain: 3 };

/** Repeatable noise, so a picture has the same grain every time. */
export function noiseTexture(gl: WebGLRenderingContext, unit: number, filter: number) {
    let seed = 20;
    const bytes = new Uint8Array(256 * 256 * 4).map(() => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return (t ^ (t >>> 14)) & 255;
    });
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) {
        gl.texParameteri(gl.TEXTURE_2D, key, value);
    }
}

export function compile(gl: WebGLRenderingContext, vertex: string, fragment: string) {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    return program;
}

class Press {
    private canvas = document.createElement('canvas');
    private gl: WebGLRenderingContext;
    private at: Record<string, WebGLUniformLocation | null> = {};
    private textures = new WeakMap<HTMLImageElement, WebGLTexture>();

    constructor() {
        const gl = this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
        if (!gl) throw new Error('no webgl');
        this.gl = gl;
        const program = compile(gl, VERTEX, FRAGMENT);
        for (const u of ['uSize', 'uScale', 'uLanded', 'uFinish', 'uPush', 'uImage', 'uNoise']) this.at[u] = gl.getUniformLocation(program, u);
        noiseTexture(gl, 0, gl.NEAREST);
        gl.uniform1i(this.at.uNoise, 0);
        gl.uniform1i(this.at.uImage, 1);
    }

    private use(image: HTMLImageElement) {
        const { gl } = this;
        gl.activeTexture(gl.TEXTURE1);
        const known = this.textures.get(image);
        if (known) { gl.bindTexture(gl.TEXTURE_2D, known); return; }
        const texture = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
            gl.texParameteri(gl.TEXTURE_2D, key, value);
        }
        this.textures.set(image, texture);
    }

    print(to: CanvasRenderingContext2D, scale: number, shot: Shot) {
        const { gl, at, canvas } = this;
        const { width, height } = to.canvas;
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        gl.viewport(0, 0, width, height);
        this.use(shot.image);
        gl.uniform2f(at.uSize, width / scale, height / scale);
        gl.uniform1f(at.uScale, scale);
        gl.uniform1f(at.uLanded, shot.landed);
        gl.uniform1f(at.uFinish, FINISH[shot.finish]);
        gl.uniform3f(at.uPush, shot.x, shot.y, shot.push);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        to.clearRect(0, 0, width, height);
        to.drawImage(canvas, 0, 0);
    }
}

let press: Press | null | undefined;
export function getPress() {
    if (press === undefined) {
        try { press = new Press(); } catch { press = null; }
    }
    return press;
}
