import MotionTitle from './MotionTitle';
import {useLanguage} from '../context/LanguageContext';
import TerminalScene from './TerminalScene';
export default function About(){
 const {language,t}=useLanguage(); const es=language==='es';
 return <section id="about" className="sheet sheet--light about" data-sheet><div className="shell about__grid"><TerminalScene/><div className="about__copy">
 <MotionTitle>{es?'Diseño, código y sistemas':'Design, code and systems'}</MotionTitle>
 <p data-reveal>{es?'Vengo del diseño, una base que me dio sensibilidad por la experiencia, el detalle y la intención detrás de cada decisión. Hoy mi foco está en el desarrollo de software, donde encuentro el espacio para resolver, construir y llevar ideas a productos reales.':'My background in design taught me to care about experience, detail and the intention behind every decision. Today I focus on software development: solving problems, building and turning ideas into real products.'}</p>
 <p data-reveal>{es?'Me gusta entender cómo funcionan las cosas, simplificar la complejidad y crear experiencias funcionales, claras y con propósito.':'I like understanding how things work, simplifying complexity and creating clear, functional experiences with purpose.'}</p>
 <ul className="principles" data-reveal-group>{[['cde33.svg',es?'Entender sistemas':'Understand systems'],['ac429.svg',es?'Simplificar la complejidad':'Simplify complexity'],['5ad69.svg',es?'Construir con intención':'Build with intention']].map(([icon,label])=><li key={icon}><img src={'/figma/'+icon} alt=""/><span>{label}</span></li>)}</ul>
 <a className="glass-button glass-button--dark" href="#projects" data-reveal>{t.hero.viewProjects}<img src="/figma/09f19.svg" alt=""/></a>
 </div></div></section>;
}
