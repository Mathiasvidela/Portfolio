import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Globe } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../context/LanguageContext';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState(null);
    const linksRef = useRef(null);
    const markerRef = useRef(null);
    const { t, language, setLanguage } = useLanguage();

    useEffect(() => {
        let frame = 0;
        const sections = ['about', 'tech', 'projects', 'contact'].map(id => document.getElementById(id));
        const update = () => {
            frame = 0;
            setIsScrolled(window.scrollY > 50);
            const readingLine = Math.min(window.innerHeight * .3, 240);
            let current = null;
            sections.forEach(section => {
                if (section && section.getBoundingClientRect().top <= readingLine) current = section.id;
            });
            setActiveSection(current);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        const observer = new ResizeObserver(schedule);
        observer.observe(document.querySelector('main'));
        schedule();
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, []);

    useLayoutEffect(() => {
        const node = linksRef.current, marker = markerRef.current;
        let disposed = false;
        const positionMarker = () => {
            if (disposed) return;
            const link = activeSection && node.querySelector(`[href="#${activeSection}"]`);
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            gsap.to(marker, {
                x: link ? link.offsetLeft + (link.offsetWidth - 18) / 2 : 0,
                opacity: link ? 1 : 0, duration: reduced ? 0 : .4,
                ease: 'power3.out', overwrite: true,
            });
        };
        const observer = new ResizeObserver(positionMarker);
        observer.observe(node);
        document.fonts.ready.then(positionMarker);
        positionMarker();
        return () => { disposed = true; observer.disconnect(); gsap.killTweensOf(marker); };
    }, [activeSection, language]);

    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const close = event => { if (event.key === 'Escape') setIsMobileMenuOpen(false); };
        window.addEventListener('keydown', close);
        return () => window.removeEventListener('keydown', close);
    }, [isMobileMenuOpen]);

    const navLinks = [
        { name: t.nav.about, href: '#about' },
        { name: t.nav.tech, href: '#tech' },
        { name: t.nav.projects, href: '#projects' },
        { name: t.nav.contact, href: '#contact' },
    ];

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'es' : 'en');
    };

    return (
        <nav
            className={cn(
                'fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out',
                isScrolled
                    ? 'bg-background/80 backdrop-blur-md py-3 border-b border-foreground/10'
                    : 'bg-transparent py-6'
            )}
        >
            <div className="container mx-auto px-6 md:px-12 flex justify-between items-center">
                <a href="#home" className="text-2xl font-heading font-bold tracking-tighter text-foreground">
                    MV<span className="text-primary">.</span>
                </a>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center space-x-8">
                    <div ref={linksRef} className="nav-links">
                    <span ref={markerRef} className="nav-marker" aria-hidden="true" />
                    {navLinks.map((link) => (
                        <a
                            key={link.name}
                            href={link.href}
                            aria-current={activeSection === link.href.slice(1) ? 'location' : undefined}
                            className="nav-link text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-primary"
                        >
                            {link.name}
                        </a>
                    ))}
                    </div>

                    <div className="flex items-center gap-2 border-l border-foreground/10 pl-6">
                        <button
                            onClick={toggleLanguage}
                            aria-label="Toggle language"
                            className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-primary"
                        >
                            <Globe size={18} />
                            <span className="uppercase">{language}</span>
                        </button>
                    </div>

                    <a
                        href="/resume/CV-Mathias-Videla.pdf"
                        download="CV_Mathias_Videla.pdf"
                        className={cn('rounded-lg px-4 py-2 text-sm font-medium transition-colors', isScrolled ? 'bg-foreground text-background hover:bg-foreground/90' : 'border border-white/55 text-white hover:bg-white hover:text-background')}
                    >
                        {t.nav.resume}
                    </a>
                </div>

                {/* Mobile Menu Button */}
                <div className="md:hidden flex items-center gap-4">
                    <button
                        onClick={toggleLanguage}
                        aria-label="Toggle language"
                        className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <span className="uppercase">{language}</span>
                    </button>

                    <button
                        className="text-foreground"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isMobileMenuOpen}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <Motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-full left-0 right-0 bg-background border-b border-foreground/10 p-6 md:hidden shadow-xl"
                    >
                        <div className="flex flex-col space-y-4">
                            {navLinks.map((link) => (
                                <a
                                    key={link.name}
                                    href={link.href}
                                    aria-current={activeSection === link.href.slice(1) ? 'location' : undefined}
                                    className="mobile-nav-link text-lg font-medium text-muted-foreground hover:text-primary"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {link.name}
                                </a>
                            ))}
                            <a
                                href="/resume/CV-Mathias-Videla.pdf"
                                download="CV_Mathias_Videla.pdf"
                                className="inline-block text-center px-4 py-2 text-sm font-medium text-background bg-foreground rounded-lg hover:bg-foreground/90 transition-colors"
                            >
                                {t.nav.downloadResume}
                            </a>
                        </div>
                    </Motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
