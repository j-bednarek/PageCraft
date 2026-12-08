import { useEffect, useState } from 'react';

export function useInView(ref, rootMargin = '0px 0px -15% 0px') {
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setInView(true);
                observer.disconnect();
            }
        }, { rootMargin });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [ref, rootMargin]);

    return inView;
}

export function useActiveSection(ids) {
    const [active, setActive] = useState(null);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActive(entry.target.id);
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, [ids]);

    return active;
}
