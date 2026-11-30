import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const vertexSource = `
attribute vec2 position;
varying vec2 uv;
void main() {
    uv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentSource = `
precision mediump float;
uniform sampler2D image;
uniform vec2 mapping;
uniform float velocity;
uniform float phase;
uniform float topAligned;
varying vec2 uv;
void main() {
    vec2 sampleUV = (uv - 0.5) * mapping + 0.5;
    sampleUV.y += topAligned * (1.0 - mapping.y) * 0.5;
    float envelope = sin(uv.y * 3.14159265);
    sampleUV.x += sin(uv.y * 9.0 + phase) * velocity * 0.012 * envelope;
    sampleUV.y += sin(uv.x * 6.0 - phase) * velocity * 0.005 * envelope;
    if (sampleUV.x < 0.0 || sampleUV.x > 1.0 || sampleUV.y < 0.0 || sampleUV.y > 1.0) {
        gl_FragColor = vec4(0.0);
    } else {
        vec4 color = texture2D(image, sampleUV);
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        color.rgb += grain * abs(velocity) * 0.018;
        gl_FragColor = color;
    }
}`;

export default function ScrollImage({ src, alt, className, aspectRatio, fit = 'cover', loading, fetchPriority, ...props }) {
    const root = useRef(null);
    const image = useRef(null);
    const canvas = useRef(null);
    useEffect(() => {
        const media = gsap.matchMedia();
        media.add({ motion: '(prefers-reduced-motion: no-preference)', mobile: '(max-width:767px)' }, ({ conditions }) => {
            if (!conditions.motion) return;
            const host = root.current, photo = image.current, surface = canvas.current;
            const gl = surface.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
            if (!gl) return;
            let disposed = false, ready = false, visible = false, pulse;
            const shaders = [];
            const compile = (type, source) => {
                const shader = gl.createShader(type);
                shaders.push(shader);
                gl.shaderSource(shader, source);
                gl.compileShader(shader);
                return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
            };
            const vertex = compile(gl.VERTEX_SHADER, vertexSource);
            const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
            if (!vertex || !fragment) {
                shaders.forEach(shader => gl.deleteShader(shader));
                return;
            }
            const program = gl.createProgram();
            gl.attachShader(program, vertex);
            gl.attachShader(program, fragment);
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
                gl.deleteProgram(program);
                shaders.forEach(shader => gl.deleteShader(shader));
                return;
            }
            gl.useProgram(program);
            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
            const position = gl.getAttribLocation(program, 'position');
            gl.enableVertexAttribArray(position);
            gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
            const texture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            const uniforms = Object.fromEntries(['mapping', 'velocity', 'phase', 'topAligned'].map(name => [name, gl.getUniformLocation(program, name)]));
            const state = { velocity: 0, phase: 0 };
            const draw = () => {
                if (!ready || disposed || document.hidden) return;
                gl.uniform1f(uniforms.velocity, state.velocity);
                gl.uniform1f(uniforms.phase, state.phase);
                gl.drawArrays(gl.TRIANGLES, 0, 6);
            };
            const resize = () => {
                if (!ready || disposed) return;
                const width = host.clientWidth, height = host.clientHeight;
                if (!width || !height) return;
                const dpr = Math.min(window.devicePixelRatio || 1, conditions.mobile ? 1.5 : 2);
                surface.width = Math.round(width * dpr);
                surface.height = Math.round(height * dpr);
                gl.viewport(0, 0, surface.width, surface.height);
                const ratio = (width / height) / (photo.naturalWidth / photo.naturalHeight);
                const bound = fit === 'contain' ? Math.max : Math.min;
                gl.uniform2f(uniforms.mapping, bound(1, ratio), bound(1, 1 / ratio));
                gl.uniform1f(uniforms.topAligned, fit === 'cover' ? 1 : 0);
                draw();
            };
            const load = () => {
                if (disposed || !photo.naturalWidth) return;
                try {
                    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
                    ready = true;
                    resize();
                    host.dataset.shaderReady = 'true';
                } catch {
                    ready = false;
                }
            };
            const observer = new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                if (visible) { state.velocity = 0; draw(); }
            });
            observer.observe(host);
            const sizing = new ResizeObserver(resize);
            sizing.observe(host);
            const scroll = ScrollTrigger.create({
                start: 0, end: 'max',
                onUpdate(self) {
                    if (!visible || !ready || document.hidden) return;
                    const speed = self.getVelocity();
                    const strength = Math.min(1, Math.max(0, (Math.abs(speed) - 350) / 2600));
                    if (!strength) return;
                    pulse?.kill();
                    pulse = gsap.timeline({ onUpdate: draw })
                        .to(state, { velocity: Math.sign(speed) * strength * (conditions.mobile ? .55 : 1), phase: state.phase + .3, duration: .12, ease: 'power2.out' })
                        .to(state, { velocity: 0, duration: .7, ease: 'power2.out' });
                },
            });
            const lost = event => {
                event.preventDefault();
                ready = false;
                delete host.dataset.shaderReady;
            };
            surface.addEventListener('webglcontextlost', lost);
            photo.addEventListener('load', load);
            if (photo.complete) load();
            return () => {
                disposed = true;
                pulse?.kill();
                scroll.kill();
                observer.disconnect();
                sizing.disconnect();
                photo.removeEventListener('load', load);
                surface.removeEventListener('webglcontextlost', lost);
                delete host.dataset.shaderReady;
                gl.deleteTexture(texture);
                gl.deleteBuffer(buffer);
                gl.deleteProgram(program);
                shaders.forEach(shader => gl.deleteShader(shader));
            };
        }, root);
        return () => media.revert();
    }, [src, fit]);
    return <span ref={root} className={`scroll-image ${className}`} style={{ aspectRatio }} {...props}>
        <img ref={image} src={src} alt={alt} loading={loading} fetchPriority={fetchPriority} style={{ objectFit: fit }} />
        <canvas ref={canvas} aria-hidden="true" />
    </span>;
}
