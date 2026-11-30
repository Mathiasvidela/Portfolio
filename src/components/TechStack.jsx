import { useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { technologyGroups as groups } from '../data/technologies';
import { useStackVortex } from '../lib/useStackVortex';

export default function TechStack() {
    const { language } = useLanguage();
    const root = useRef(null);
    useStackVortex(root, language);
    const title = language === 'es' ? 'Tecnologías' : 'Technologies';
    return <section id="tech" ref={root} className="tech-chapter">
        <div className="sheet sheet--dark tech">
            <canvas className="tech__vortex" aria-hidden="true" />
            <div className="shell tech__content">
                <header className="tech__heading">
                    <h2 data-title-reveal aria-label={`${title} Stack`}>
                        <span className="motion-word-mask" aria-hidden="true"><span data-title-word>{title}</span></span>
                        <span className="glass-type" aria-hidden="true"><span className="motion-word-mask"><span data-title-word data-glass-shine>Stack</span></span></span>
                    </h2>
                    <p className="mono" data-reveal>{language === 'es' ? 'Herramientas y tecnologías para crear soluciones digitales eficientes, escalables y de calidad.' : 'Tools and technologies for efficient, scalable digital solutions.'}</p>
                </header>
                <div className="tech__groups" data-reveal-group>
                    {groups.map(([name, items]) => <div className="tech__row" key={name}>
                        <h3 className="mono">{name}</h3>
                        <ul>{items.map(([label, Icon]) => <li key={label} className="tech__item"><span className="glass-pill"><Icon className="glass-pill__icon" aria-hidden="true" /><span>{label}</span></span></li>)}</ul>
                    </div>)}
                </div>
            </div>
        </div>
    </section>;
}
