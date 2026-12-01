import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function RoleStrip() {
    const { language } = useLanguage();
    const es = language === 'es';
    const phrases = es
        ? ['Diseño digital', 'Desarrollo de software', 'Ideas que toman forma']
        : ['Digital design', 'Software development', 'Ideas taking shape'];

    return <div className="role-strip">
        <p className="sr-only">{phrases.join(' · ')}</p>
        <div className="role-strip__track" aria-hidden="true">
            {[0, 1].map(copy => <div className="role-strip__group" key={copy}>
                {phrases.map(phrase => <span key={phrase}>{phrase}<ArrowUpRight className="role-strip__arrow" aria-hidden="true" /></span>)}
            </div>)}
        </div>
    </div>;
}
