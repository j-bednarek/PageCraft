import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useTheme from '../../../theme/useTheme';
import './account.css';

const SPOTS = [
    {
        id: 'pages',
        side: 'left',
        row: 'bottom',
        title: 'Page management',
        text: 'Every page in one list. Edit it, publish it or take it offline from the same row.',
        area: { x: 24.2, y: 63.9, w: 73.6, h: 32.3 },
    },
    {
        id: 'drafts',
        side: 'right',
        row: 'bottom',
        title: 'Drafts',
        text: 'Keep up to five drafts on any plan. A draft starts with your first edit, so browsing templates costs nothing.',
        area: { x: 61, y: 38.4, w: 36.8, h: 24 },
    },
    {
        id: 'plan',
        side: 'right',
        row: 'top',
        title: 'Plan',
        text: 'See what you pay and when it renews. Switch between Basic and Pro or add extra pages.',
        area: { x: 86.7, y: 11, w: 11.5, h: 6.8 },
    },
    {
        id: 'settings',
        side: 'left',
        row: 'top',
        title: 'Settings',
        text: 'Change your name, email or password, or delete the account together with its pages.',
        area: { x: 2.2, y: 38.4, w: 19.2, h: 7.7 },
    },
];

const GAP = 10;
const HEAD = 7;

function arrowFor(spot, stage, label, shot) {
    const title = label.querySelector('.lp-acc-title').getBoundingClientRect();
    const rail = label.getBoundingClientRect();
    const image = shot.getBoundingClientRect();
    const toLeft = spot.side === 'right';
    const dir = toLeft ? -1 : 1;
    const sx = (toLeft ? title.left - GAP : title.right + GAP) - stage.left;
    const sy = title.top + title.height / 2 - stage.top;
    const hx = (toLeft ? rail.left - GAP : rail.right + GAP) - stage.left;
    const areaX = image.left + (image.width * (toLeft ? spot.area.x + spot.area.w : spot.area.x)) / 100;
    const ex = areaX - dir * GAP - stage.left;
    const ey = image.top + (image.height * (spot.area.y + spot.area.h / 2)) / 100 - stage.top;
    const bend = (ex - hx) * 0.6;
    return {
        line: `M ${sx} ${sy} L ${hx} ${sy} C ${hx + bend} ${sy}, ${ex - bend} ${ey}, ${ex} ${ey}`,
        head: `M ${ex - dir * HEAD} ${ey - HEAD} L ${ex} ${ey} L ${ex - dir * HEAD} ${ey + HEAD}`,
    };
}

export default function AccountSection() {
    const [theme] = useTheme();
    const [active, setActive] = useState('pages');
    const [inView, setInView] = useState(false);
    const [arrow, setArrow] = useState(null);
    const stageRef = useRef(null);
    const shotRef = useRef(null);
    const labelRefs = useRef({});

    const spot = SPOTS.find((item) => item.id === active);

    useEffect(() => {
        const stage = stageRef.current;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setInView(true);
                observer.disconnect();
            }
        }, { threshold: 0.35 });
        observer.observe(stage);
        return () => observer.disconnect();
    }, []);

    useLayoutEffect(() => {
        const stage = stageRef.current;
        const shot = shotRef.current;

        function measure() {
            const label = labelRefs.current[active];
            if (!label || !shot) {
                setArrow(null);
                return;
            }
            setArrow(arrowFor(spot, stage.getBoundingClientRect(), label, shot));
        }

        measure();
        document.fonts?.ready.then(measure);
        const observer = new ResizeObserver(measure);
        observer.observe(stage);
        return () => observer.disconnect();
    }, [active, spot]);

    return (
        <section id="account" className="lp-account">
            <div className="lp-container lp-account-inner">
                <div className="lp-account-head">
                    <h2 className="lp-heading lp-account-heading">Your pages, all in one place.</h2>
                    <p className="lp-lead">One account holds every page you make, which ones are live and how much of your plan you use.</p>
                </div>

                <div className={inView ? 'lp-acc-stage is-in' : 'lp-acc-stage'} ref={stageRef}>
                    <figure className="lp-acc-shot">
                        <div className="lp-acc-frame" ref={shotRef}>
                            <img
                                src={theme === 'dark' ? '/landing/account-pages-dark.webp' : '/landing/account-pages.webp'}
                                alt="The My pages tab in the PageCraft account with one published page and two drafts"
                                width="1788"
                                height="1070"
                                loading="lazy"
                            />
                            <span
                                className="lp-acc-spot"
                                aria-hidden="true"
                                style={{
                                    '--x': `${spot.area.x}%`,
                                    '--y': `${spot.area.y}%`,
                                    '--w': `${spot.area.w}%`,
                                    '--h': `${spot.area.h}%`,
                                }}
                            />
                        </div>
                    </figure>

                    {SPOTS.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            className={`lp-acc-label is-${item.side} is-${item.row}${item.id === active ? ' is-active' : ''}`}
                            aria-pressed={item.id === active}
                            aria-describedby={`acc-note-${item.id}`}
                            ref={(node) => { labelRefs.current[item.id] = node; }}
                            onMouseEnter={() => setActive(item.id)}
                            onFocus={() => setActive(item.id)}
                            onClick={() => setActive(item.id)}
                        >
                            <span className="lp-acc-title">
                                {item.title}
                            </span>
                            <span className="lp-acc-note" id={`acc-note-${item.id}`}>{item.text}</span>
                        </button>
                    ))}

                    {arrow && (
                        <svg className="lp-acc-arrow" aria-hidden="true">
                            <path key={`line-${active}`} className="lp-acc-line" d={arrow.line} pathLength="1" />
                            <path key={`head-${active}`} className="lp-acc-head" d={arrow.head} />
                        </svg>
                    )}
                </div>
            </div>
        </section>
    );
}
