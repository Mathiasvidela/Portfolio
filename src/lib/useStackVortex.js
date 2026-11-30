import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const clamp = gsap.utils.clamp(0, 1);

// Measure layout, independent of the animated transforms.
function centerWithin(element, ancestor) {
    let x = element.offsetWidth / 2, y = element.offsetHeight / 2;
    for (let node = element; node && node !== ancestor; node = node.offsetParent) {
        x += node.offsetLeft;
        y += node.offsetTop;
    }
    return { x, y };
}

export function useStackVortex(root, language) {
    useLayoutEffect(() => {
        const media = gsap.matchMedia();
        media.add({ motion: '(prefers-reduced-motion: no-preference)', mobile: '(max-width:767px)' }, ({ conditions }) => {
            if (!conditions.motion) return;
            const section = root.current;
            const stage = section.querySelector('.tech');
            const canvas = section.querySelector('canvas');
            const context = canvas.getContext('2d');
            if (!context) return;
            const pills = [...section.querySelectorAll('.tech__item')];
            const labels = section.querySelectorAll('.tech__heading,.tech__row h3');
            const state = { progress: 0 };
            let width = 0, height = 0, cx = 0, cy = 0, positions = [], disposed = false;
            const mobile = conditions.mobile;
            const density = mobile ? 2 : 4;
            const icons = pills.map(pill => {
                const svg = pill.querySelector('svg').cloneNode(true);
                svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                svg.setAttribute('width', '64');
                svg.setAttribute('height', '64');
                svg.style.color = '#f5f5f5';
                const image = new Image();
                image.onload = () => { if (!disposed) draw(); };
                image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
                return image;
            });
            gsap.set(pills, { transformOrigin: '50% 50%', x:0, y:0, scale:1, rotation:0, opacity:1 });
            const setters = pills.map(pill => ({
                x: gsap.quickSetter(pill, 'x', 'px'), y: gsap.quickSetter(pill, 'y', 'px'),
                scaleX: gsap.quickSetter(pill, 'scaleX'), scaleY: gsap.quickSetter(pill, 'scaleY'), rotation: gsap.quickSetter(pill, 'rotation', 'deg'),
                opacity: gsap.quickSetter(pill, 'opacity'),
            }));

            function draw() {
                if (!positions.length) return;
                const p = clamp((state.progress - .1) / .84);
                stage.toggleAttribute('data-vortex-active', p > 0);
                context.clearRect(0, 0, width, height);
                positions.forEach((origin, index) => {
                    const t = clamp(p * 1.15 - index * .006);
                    const orbit = t * t * (3 - 2 * t);
                    const angle = origin.angle + orbit * Math.PI * (mobile ? 1.8 : 2.5);
                    const radius = origin.radius * Math.pow(1 - orbit, 1.25);
                    const setter = setters[index];
                    setter.x(cx + Math.cos(angle) * radius - origin.x);
                    setter.y(cy + Math.sin(angle) * radius - origin.y);
                    setter.scaleX(1 - orbit * .94);
                    setter.scaleY(1 - orbit * .94);
                    setter.rotation(orbit * (mobile ? 180 : 300));
                    setter.opacity(1 - clamp((t - .55) / .35));

                    // Echoes of the actual stack icons spiral toward the same center.
                    for (let copy = 0; copy < density; copy++) {
                        const q = clamp((p - .1 - copy * .045) / .8);
                        if (!q || q >= 1) continue;
                        const a = origin.angle + q * Math.PI * 4 + copy * .35;
                        const r = (origin.radius + copy * 36) * Math.pow(1 - q, 1.4);
                        const size = (mobile ? 25 : 36) * (1 - q) + 2;
                        context.save();
                        context.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
                        context.rotate(a - origin.angle);
                        context.globalAlpha = Math.sin(q * Math.PI) * .55;
                        context.fillStyle = '#f5f5f5';
                        if (icons[index].complete && icons[index].naturalWidth) {
                            context.drawImage(icons[index], -size / 2, -size / 2, size, size);
                        } else {
                            context.fillRect(-size / 8, -size / 8, size / 4, size / 4);
                        }
                        context.restore();
                    }
                });
            }

            function measure() {
                width = stage.clientWidth;
                height = stage.clientHeight;
                cx = width / 2;
                cy = height - Math.min(height, window.innerHeight) * .67;
                const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
                canvas.width = Math.round(width * dpr);
                canvas.height = Math.round(height * dpr);
                context.setTransform(dpr, 0, 0, dpr, 0, 0);
                positions = pills.map(pill => {
                    const position = centerWithin(pill, stage);
                    const dx = position.x - cx, dy = position.y - cy;
                    return { ...position, radius: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
                });
                draw();
            }

            measure();
            const timeline = gsap.timeline({
                scrollTrigger: {
                    id: 'stack-vortex', trigger: stage, pin: stage, pinSpacing: false,
                    start: () => stage.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top',
                    end: () => `+=${window.innerHeight * (mobile ? .75 : .95)}`,
                    scrub: mobile ? .35 : .65, anticipatePin: 1,
                    invalidateOnRefresh: true, onRefresh: measure,
                },
            });
            timeline.to(state, { progress: 1, duration: 1, ease: 'none', onUpdate: draw }, 0)
                .to(labels, { opacity: 0, y: -24, duration: .22, ease: 'power1.in' }, .1);
            const observer = new ResizeObserver(() => {
                if (stage.clientWidth !== width || stage.clientHeight !== height) ScrollTrigger.refresh();
            });
            observer.observe(stage);
            return () => {
                disposed = true;
                stage.removeAttribute('data-vortex-active');
                observer.disconnect();
                icons.forEach(icon => { icon.onload = null; });
                context.clearRect(0, 0, width, height);
            };
        }, root);
        return () => media.revert();
    }, [root, language]);
}
