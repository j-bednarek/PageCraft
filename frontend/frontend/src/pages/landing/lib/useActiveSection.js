import { useEffect, useState } from 'react';

// Returns the id of the section that crosses the middle of the viewport.
// Sections below the hero load separately, so ids that are not in the page
// yet are picked up as soon as they appear.
export default function useActiveSection(ids) {
    const [active, setActive] = useState(null);
    const key = ids.join(',');

    useEffect(() => {
        const wanted = key.split(',');
        const watched = new Set();
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActive(entry.target.id);
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        const mutations = new MutationObserver(scan);
        function scan() {
            wanted.forEach((id) => {
                const section = watched.has(id) ? null : document.getElementById(id);
                if (section) {
                    observer.observe(section);
                    watched.add(id);
                }
            });
            if (watched.size === wanted.length) {
                mutations.disconnect();
            }
        }

        mutations.observe(document.body, { childList: true, subtree: true });
        scan();
        return () => {
            observer.disconnect();
            mutations.disconnect();
        };
    }, [key]);

    return active;
}
