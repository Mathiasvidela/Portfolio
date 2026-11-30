import {useLayoutEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {useLanguage} from '../context/LanguageContext';
export default function TerminalScene(){
 const root=useRef(null); const {language}=useLanguage();
 useLayoutEffect(()=>{
 const media=gsap.matchMedia();
 media.add({motion:'(prefers-reduced-motion: no-preference)',compact:'(max-width: 767px)'},context=>{
 if(!context.conditions.motion)return;
 const compact=context.conditions.compact;
 const node=root.current,model=node.querySelector('.terminal__model');
 let visible=false;
 const floating=gsap.timeline({repeat:-1,repeatDelay:.5,paused:true});
 const layers=[node.querySelector('.terminal__window'),...[1,2,3].map(n=>node.querySelector(`.terminal__halo--${n}`))];
 // Expand slowly, then bring the glass layers together with a shorter, eased return.
 layers.forEach((layer,index)=>{
 const rest={x:gsap.getProperty(layer,'x'),y:gsap.getProperty(layer,'y'),z:gsap.getProperty(layer,'z')};
 const strength=compact?.55:1;
 const expanded=index===0
 ?{x:rest.x+12*strength,y:rest.y-14*strength,z:rest.z+90*strength}
 :{x:rest.x-5*index*strength,y:rest.y+8*index*strength,z:rest.z-12*index*strength};
 floating.to(layer,{...expanded,duration:3.2,ease:'sine.inOut'},index*.08)
 .to(layer,{...rest,duration:1.5,ease:'power2.inOut'},3.9+index*.06);
 });
 floating.to(node.querySelector('.terminal__float'),{y:compact?-5:-10,duration:3.4,ease:'sine.inOut'},0)
 .to(node.querySelector('.terminal__float'),{y:0,duration:1.7,ease:'power2.inOut'},3.9)
 .to(node.querySelector('.terminal__shadow'),{scale:.88,opacity:.65,duration:3.4,ease:'sine.inOut'},0)
 .to(node.querySelector('.terminal__shadow'),{scale:1,opacity:1,duration:1.7,ease:'power2.inOut'},3.9);
 const sync=()=>visible&&!document.hidden?floating.play():floating.pause();
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(node);document.addEventListener('visibilitychange',sync);
 const x=gsap.quickTo(model,'rotationX',{duration:.8,ease:'power3.out'}),y=gsap.quickTo(model,'rotationY',{duration:.8,ease:'power3.out'});
 const move=e=>{if(e.pointerType==='touch')return;const b=node.getBoundingClientRect();x(8-(e.clientY-b.top)/b.height*12);y(-24+(e.clientX-b.left)/b.width*22);};
 const reset=()=>{x(4);y(-14);}; const activate=()=>y(-14,-30);
 node.addEventListener('pointermove',move);node.addEventListener('pointerleave',reset);node.addEventListener('click',activate);
 return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',reset);node.removeEventListener('click',activate);};
 },root);return ()=>media.revert();},[]);
 return <button ref={root} type="button" className="terminal" aria-label={language==='es'?'Explorar consola en 3D':'Explore the 3D console'}>
 <span className="terminal__shadow" aria-hidden="true"/><span className="terminal__float"><span className="terminal__model" aria-hidden="true">
 {[3,2,1].map(n=><span key={n} className={'terminal__halo terminal__halo--'+n}/>)}
 <span className="terminal__window"><span className="terminal__bar"><i/><i/><i/><span>about-me.tsx</span></span>
 <span className="terminal__code">{['const Mathias = {','  origen: "diseño",','  enfoque: "desarrollo",','  intereses: [','    "sistemas",','    "simplicidad",','    "experiencias funcionales"','  ]','}'].map((line,i)=><span key={i}><em>{i+1}</em>{line}</span>)}</span></span></span></span></button>;
}
