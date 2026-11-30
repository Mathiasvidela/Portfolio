import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import MotionTitle from './MotionTitle';

const Contact = () => {
    const { t, language } = useLanguage();
    const [copyStatus, setCopyStatus] = useState('idle');
    const copyTimer = useRef(null);
    const copyPending = useRef(false);
    const mounted = useRef(false);
    const statusRef = useRef(null);
    const email = 'mathiasvidela20@gmail.com';
    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; window.clearTimeout(copyTimer.current); };
    }, []);
    useLayoutEffect(() => {
        if (copyStatus === 'idle') return;
        const media = gsap.matchMedia();
        media.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.fromTo(statusRef.current, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
        });
        return () => media.revert();
    }, [copyStatus]);
    const copyEmail = async () => {
        if (copyPending.current) return;
        copyPending.current = true;
        window.clearTimeout(copyTimer.current);
        try {
            await navigator.clipboard.writeText(email);
            if (mounted.current) setCopyStatus('success');
        } catch {
            if (mounted.current) setCopyStatus('error');
        } finally {
            copyPending.current = false;
            if (mounted.current) copyTimer.current = window.setTimeout(() => setCopyStatus('idle'), 4000);
        }
    };
    const secondaryLinks = [
        { label: t.contact.linkedin, href: 'https://www.linkedin.com/in/mathias-videla/', icon: '2a6d1.svg' },
        { label: t.contact.github, href: 'https://www.github.com/Mathiasvidela', icon: '8075e.svg' },
        { label: t.contact.downloadCv, href: '/resume/CV-Mathias-Videla.pdf', download: 'CV_Mathias_Videla.pdf', icon: '33ec6.svg' },
    ];

    return (
        <section id="contact" className="sheet sheet--dark contact-editorial" data-sheet>
            <div className="contact-editorial__inner">
                <div className="contact-editorial__heading">
                    <MotionTitle data-title-variant="contact" lines={[t.contact.titleLine1, t.contact.titleLine2]} aria-label={t.contact.title} className={`contact-editorial__title contact-editorial__title--${language}`} />

                </div>
                <div className="contact-editorial__body">
                    <div data-reveal className="contact-editorial__message">
                        <p>{t.contact.description}</p>
                        <span>{t.contact.roleLine}</span>
                    </div>
                    <div className="contact-editorial__email">
                        <a data-keypress href={`mailto:${email}`} className="contact-key contact-editorial__cta">
                            {t.contact.writeMe}<ArrowRight size={22} aria-hidden="true" />
                        </a>
                        <div className="email-copy mt-7">
                            <span className="email-copy__address" title={email}>{email}</span>
                            <button data-keypress type="button" className="email-copy__button" onClick={copyEmail} aria-label={t.contact.copyEmail}>
                                {copyStatus === 'success' ? <Check size={17} aria-hidden="true" /> : <img src="/figma/7afb9.svg" alt="" />}
                                <span>{copyStatus === 'success' ? t.contact.copied : t.contact.copy}</span>
                            </button>
                        </div>
                        <p ref={statusRef} role="status" aria-live="polite" aria-atomic="true" className={`copy-status `}>
                            {copyStatus === 'success' ? t.contact.copySuccess : copyStatus === 'error' ? t.contact.copyError : ''}
                        </p>
                    </div>
                </div>
                <div data-reveal-group className="contact-editorial__links">
                    {secondaryLinks.map((link) => {

                        return (
                            <a key={link.label} href={link.href} download={link.download}
                                target={link.download ? undefined : '_blank'}
                                rel={link.download ? undefined : 'noopener noreferrer'}
                                className="contact-link">
                                <span className="contact-link__label"><img src={'/figma/'+link.icon} alt="" />{link.label}</span>
                                <img src="/figma/16f9e.svg" alt="" />
                            </a>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Contact;
