import { useEffect, useState } from 'react';

export default function useActiveSection(ids) {
    const [active, setActive] = useState(null);
    const key = ids.join(',');

    useEffect(() => {
        if (!key) {
            return undefined;
        }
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
