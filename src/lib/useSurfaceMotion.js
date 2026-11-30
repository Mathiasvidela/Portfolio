import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';

export function useSurfaceMotion(root, language) {
    useLayoutEffect(() => {
        const media = gsap.matchMedia();
        media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
            const cleanups = [];
            const hovered = new Map();
            root.current.querySelectorAll('.hero__button,.glass-button,.contact-editorial__cta,.email-copy__button,.glass-pill').forEach(element => {
                const tilt = element.classList.contains('glass-pill');
                gsap.set(element, { '--light-x': '50%', '--light-y': '50%' });
                const lightX = gsap.quickTo(element, '--light-x', { duration: .25, ease: 'power2.out' });
                const lightY = gsap.quickTo(element, '--light-y', { duration: .25, ease: 'power2.out' });
                const rotateX = tilt ? gsap.quickTo(element, 'rotationX', { duration: .4, ease: 'power3.out' }) : null;
                const rotateY = tilt ? gsap.quickTo(element, 'rotationY', { duration: .4, ease: 'power3.out' }) : null;
                if (tilt) gsap.set(element, { transformPerspective: 650, rotationX: 0, rotationY: 0 });
                const reset = () => {
                    element.removeAttribute('data-light-active');
                    hovered.delete(element);
                    rotateX?.(0);
                    rotateY?.(0);
                };
                const move = event => {
                    if (event.pointerType === 'touch' || element.closest('[data-vortex-active]')) { reset(); return; }
                    const bounds = element.getBoundingClientRect();
                    const x = gsap.utils.clamp(0, 1, (event.clientX - bounds.left) / bounds.width);
                    const y = gsap.utils.clamp(0, 1, (event.clientY - bounds.top) / bounds.height);
                    element.setAttribute('data-light-active', '');
                    hovered.set(element, reset);
                    lightX(x * 100);
                    lightY(y * 100);
                    rotateX?.((.5 - y) * 9);
                    rotateY?.((x - .5) * 9);
                };
                element.addEventListener('pointerenter', move);
                element.addEventListener('pointermove', move);
                element.addEventListener('pointerleave', reset);
                cleanups.push(() => {
                    element.removeEventListener('pointerenter', move);
                    element.removeEventListener('pointermove', move);
                    element.removeEventListener('pointerleave', reset);
                    element.removeAttribute('data-light-active');
                });
            });
            const resetHovered = () => hovered.forEach(reset => reset());
            window.addEventListener('scroll', resetHovered, { passive: true });
            window.addEventListener('blur', resetHovered);
            return () => {
                window.removeEventListener('scroll', resetHovered);
                window.removeEventListener('blur', resetHovered);
                cleanups.forEach(cleanup => cleanup());
            };
        }, root);
        return () => media.revert();
    }, [root, language]);
}
