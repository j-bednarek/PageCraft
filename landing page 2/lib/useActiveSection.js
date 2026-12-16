import { useEffect, useState } from 'react';

// Returns the id of the section that crosses the middle of the viewport.
export default function useActiveSection(ids) {
    const [active, setActive] = useState(null);
    const key = ids.join(',');

    useEffect(() => {
        const sections = key.split(',').map((id) => document.getElementById(id)).filter(Boolean);
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActive(entry.target.id);
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, [key]);

    return active;
}
