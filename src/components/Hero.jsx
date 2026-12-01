import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import HeroBackdrop from './HeroBackdrop';
import ScrollImage from './ScrollImage';
export default function Hero() {
 const {language,t}=useLanguage();
 return <section id="home" className="hero" aria-label="Mathias Videla — Software Developer">
 <HeroBackdrop />
 <div className="hero__stage shell"><h1><span data-hero-line>Software</span><span className="glass-type" data-hero-line data-glass-shine>Developer</span></h1>
 <ScrollImage className="hero__portrait" data-hero-portrait src="/figma/40683.png" alt={t.hero.portraitAlt} fetchPriority="high" aspectRatio="1086 / 1448" fit="contain" />
 <div className="hero__names mono" data-hero-detail><span>Mathias</span><span>Videla</span></div>
 <div className="hero__actions" data-hero-detail><a className="hero__button hero__button--primary" href="#projects">{t.hero.viewProjects}</a><a className="hero__button hero__button--secondary" href="#contact">{language==='es'?'Hablemos':'Let’s talk'}<ArrowUpRight className="hero__arrow" size={20} aria-hidden="true" /></a></div></div>
 <p className="hero__specialty mono" data-hero-detail>Backend Java</p></section>;
}
