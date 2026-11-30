import { useEffect, useRef } from 'react';
import { technologyGroups } from '../data/technologies';

const technologies = technologyGroups.flatMap(([, items]) => items);
const rows = [technologies.slice(0, 7), technologies.slice(7), technologies.slice(3, 10)];

export default function HeroBackdrop() {
    const root = useRef(null);

    useEffect(() => {
        const element = root.current;
        let visible = false;
        const sync = () => {
            element.style.setProperty('--hero-drift-state', visible && !document.hidden ? 'running' : 'paused');
        };
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
        });
        observer.observe(element);
        document.addEventListener('visibilitychange', sync);
        return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', sync);
        };
    }, []);

    return <div className="hero-backdrop" ref={root} aria-hidden="true">
        <div className="hero-backdrop__field">
            {rows.map((items, row) => <div className="hero-backdrop__row" key={row}>
                {[0, 1].map(copy => <div className="hero-backdrop__group" key={copy}>
                    {Array.from({length:3},()=>items).flat().map(([name, Icon], index) => <div className="hero-backdrop__tile" key={`${name}-${index}`}>
                        <Icon focusable="false" />
                        <span>{name}</span>
                    </div>)}
                </div>)}
            </div>)}
        </div>
    </div>;
}
