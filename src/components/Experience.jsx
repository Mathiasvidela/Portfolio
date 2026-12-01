import { ArrowUpRight } from 'lucide-react';
import MotionTitle from './MotionTitle';
import {useState,useLayoutEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useLanguage} from '../context/LanguageContext';
import RoleStrip from './RoleStrip';
import ScrollImage from './ScrollImage';
export default function Experience(){
 const {t,language}=useLanguage(); const [active,setActive]=useState(null); const projects=t.experience.projects.slice(0,3);
 const root=useRef(null);
 useLayoutEffect(()=>{
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   if(active===null)return;
   const panel=root.current.querySelector('#project-detail-'+active);
   gsap.fromTo(panel,{height:0,opacity:0},{height:'auto',opacity:1,duration:.4,ease:'power2.out',clearProps:'height,opacity',onComplete:()=>ScrollTrigger.refresh()});
  },root);
  ScrollTrigger.refresh();
  return ()=>media.revert();
 },[active]);
 const names=['CineMatch',language==='es'?'API de Gestión':'Management API','Coworking'];
 return <section ref={root} id="projects" className="sheet sheet--light projects" data-sheet>
 <div className="shell projects__grid"><header><p className="eyebrow mono" data-reveal>{language==='es'?'Proyectos seleccionados':'Selected projects'}</p><MotionTitle>{language==='es'?'Trabajo con intención.':'Work with intention.'}</MotionTitle><p data-reveal>{language==='es'?'Diseño y desarrollo de productos digitales claros, útiles y bien construidos.':'Designing and building clear, useful, well-crafted digital products.'}</p></header>
 <div className="project-list" data-reveal-group>{projects.map((project,i)=><article key={project.github} className={active===i?'project is-open':'project'}>
 <button className="project__trigger" onClick={()=>setActive(active===i?null:i)} aria-expanded={active===i} aria-controls={'project-detail-'+i}><span className="mono project__index">{String(i+1).padStart(2,'0')}</span><span className="project__name">{names[i]}</span><span className="mono project__category">{project.role}</span><img src="/figma/d6c2e.svg" alt=""/></button>
 <div className="project__detail" id={'project-detail-'+i} hidden={active!==i}><p>{project.description}</p><p className="mono">{project.tech.join(' · ')}</p><div>{project.url&&<a href={project.url} target="_blank" rel="noreferrer">{t.experience.liveDemo} <ArrowUpRight size={16} aria-hidden="true" /></a>}<a href={project.github} target="_blank" rel="noreferrer">{t.experience.sourceCode} <ArrowUpRight size={16} aria-hidden="true" /></a></div></div>
 </article>)}</div></div><ScrollImage className="projects__architecture" src="/figma/ece33.png" alt="" loading="lazy"/><RoleStrip /></section>;
}
