import MotionTitle from './MotionTitle';
import {useLanguage} from '../context/LanguageContext';
export default function Education(){const {t,language}=useLanguage();return <section id="education" className="sheet sheet--light education" data-sheet><div className="shell">
 <MotionTitle>{t.education.title + '.'}</MotionTitle><p className="education__label mono" data-reveal>{language==='es'?'Formación académica':'Academic background'}</p>
 <div className="education__timeline" data-reveal-group>{[...t.education.items].reverse().map(edu=><article key={edu.school}><p className="mono education__date">{edu.year}</p><div><p className="mono education__school">{edu.school}</p><h3>{edu.degree}</h3><p>{edu.description}</p></div></article>)}</div>
 <div className="courses"><MotionTitle as="h3">{t.education.courses.title + '.'}</MotionTitle><div className="courses__table"><div className="courses__columns mono"><span>{language==='es'?'Curso':'Course'}</span><span>{language==='es'?'Institución':'Institution'}</span><span>{language==='es'?'Año':'Year'}</span></div><ul data-reveal-group>{t.education.courses.items.map(course=><li key={course.title}><h4>{course.title}</h4><span>{course.institution}</span><span className="mono">{course.year}</span></li>)}</ul></div></div>
 </div></section>;}
