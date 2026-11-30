import {useLayoutEffect} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export function usePortfolioMotion(root,language){
 useLayoutEffect(()=>{
 const media=gsap.matchMedia();
 media.add({animate:'(prefers-reduced-motion: no-preference)',mobile:'(max-width:767px)'},({conditions})=>{
 if(!conditions.animate)return;
 const select=gsap.utils.selector(root);
 select('[data-glass-shine]').forEach(text=>gsap.fromTo(text,{backgroundPositionX:'150%'},{backgroundPositionX:'-50%',duration:2.4,delay:.8,repeat:-1,repeatDelay:4,ease:'power1.inOut',scrollTrigger:{trigger:text,start:'top 95%',end:'bottom top',toggleActions:'restart pause restart pause'}}));
 gsap.timeline({defaults:{ease:'power3.out'},scrollTrigger:{trigger:select('.hero')[0],start:'top bottom',end:'bottom top',toggleActions:'play reset restart reset'}})
 .from(select('[data-hero-line]'),{yPercent:45,rotationX:-25,transformPerspective:900,opacity:0,filter:'blur(6px)',duration:1.2,stagger:.14,clearProps:'filter'})
 .from(select('[data-hero-portrait]'),{opacity:0,y:30,duration:1.2},.15)
 .from(select('[data-hero-detail]'),{opacity:0,y:15,duration:.7,stagger:.1},.5);
 select('[data-sheet]').forEach((sheet,index)=>{
 gsap.set(sheet,{zIndex:index+1});
 gsap.fromTo(sheet,{y:conditions.mobile?32:70,rotationX:conditions.mobile?1:4,transformPerspective:1600,transformOrigin:'50% 100%'},{y:0,rotationX:0,ease:'none',scrollTrigger:{trigger:sheet,start:'top bottom',end:'top 55%',scrub:.6}});
 });
 select('[data-reveal]').forEach(element=>gsap.from(element,{y:22,opacity:0,duration:.75,ease:'power3.out',scrollTrigger:{trigger:element,start:'top 94%',end:'bottom top',toggleActions:'restart reset restart reset'}}));
 select('[data-title-reveal]:not([data-title-variant="contact"])').forEach(title=>gsap.from(title.querySelectorAll('[data-title-word]'),{yPercent:140,rotationX:-24,transformPerspective:800,opacity:0,duration:1.05,stagger:.075,ease:'power4.out',scrollTrigger:{trigger:title,start:'top 90%',end:'bottom top',toggleActions:'restart reset restart reset'}}));
 select('[data-title-variant="contact"]').forEach(title=>{
 const entrance=gsap.timeline({scrollTrigger:{trigger:title,start:'top 90%',end:'bottom top',toggleActions:'restart reset restart reset'}});
 title.querySelectorAll('[data-title-line]').forEach((line,index)=>entrance.from(line.querySelectorAll('[data-title-word]'),{yPercent:140,x:index?14:0,rotationX:-18,transformPerspective:900,opacity:0,duration:1.15,stagger:.06,ease:'power4.out'},index*.28));
 });
 select('[data-reveal-group]').forEach(group=>Array.from(group.children).forEach((child,i)=>gsap.from(child,{y:18,opacity:0,duration:.65,delay:conditions.mobile?0:i*.06,ease:'power3.out',scrollTrigger:{trigger:child,start:'top 96%',once:true}})));
 },root);
 const refresh=()=>ScrollTrigger.refresh();
 document.fonts.ready.then(refresh);
 return ()=>media.revert();
 },[root,language]);
}
