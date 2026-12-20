import { useEffect, useId, useReducer, useRef, useState } from 'react';
import { AnimatePresence, m, stagger, useAnimate } from 'motion/react';
import { ArrowUpRight, Check, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useFieldText from '../../../../i18n/useFieldText';
import { usePalette } from '../../../../theme/useTheme';
import DemoPage from './DemoPage';
import { DEMOS, styleIndex } from './demoData';
import { loadDemoFonts } from './demoFonts';
import CropMarks from '../../components/CropMarks';
import useMediaQuery, { FINE_POINTER } from '../../lib/useMediaQuery';
import useIndicator from '../../lib/useIndicator';
import { SITE_DOMAIN, slugProblem, slugify } from '../../lib/slug';
import { EASE_IN_OUT, EASE_OUT, SPRING_BOUNCY } from '../../lib/motion';
import styles from './Simulator.module.css';

const STEPS = ['address', 'sections', 'live'];
const STEP_MS = [0, 480, 980];
const PUBLISH_MS = 1500;
const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function createState() {
    return {
        active: 0,
        switched: false,
        warm: false,
        pages: DEMOS.map((demo) => ({ style: null, name: demo.name, phase: 'draft', liveSlug: null })),
    };
}

function afterEdit(phase) {
    return phase === 'live' || phase === 'dirty' ? 'dirty' : phase;
}

function reducer(state, action) {
    const page = state.pages[state.active];
    const update = (index, changes) => state.pages.map((item, position) => (position === index ? { ...item, ...changes } : item));

    switch (action.type) {
        case 'select':
            return action.index === state.active ? state : { ...state, active: action.index, switched: true, warm: true };
        case 'warm':
            return state.warm ? state : { ...state, warm: true };
        case 'style':
            return { ...state, pages: update(state.active, { style: action.index, phase: afterEdit(page.phase) }) };
        case 'rename':
            return { ...state, pages: update(state.active, { name: action.name, phase: afterEdit(page.phase) }) };
        case 'publish':
            return { ...state, pages: update(state.active, { phase: 'publishing' }) };
        case 'published':
            return { ...state, pages: update(action.index, { phase: 'live', liveSlug: action.slug }) };
        default:
            return state;
    }
}

function nextIndex(index, key, count) {
    return (index + ARROWS[key] + count) % count;
}

export default function Simulator({ onUseTemplate }) {
    const { t } = useTranslation('landing');
    const fieldText = useFieldText();
    const [state, dispatch] = useReducer(reducer, null, createState);
    const [step, setStep] = useState(0);
    const [scope, animate] = useAnimate();
    const { theme } = usePalette();
    const finePointer = useMediaQuery(FINE_POINTER);
    const tabRefs = useRef([]);
    const tabsRef = useRef(null);
    useIndicator(tabsRef, state.active, 'button');
    const styleRefs = useRef([]);
    const uid = useId();

    const demo = DEMOS[state.active];
    const page = state.pages[state.active];
    const mode = theme === 'dark' ? 'dark' : 'light';
    const current = styleIndex(demo, page.style, mode);
    const style = demo.styles[current];
    const fontKey = DEMOS.map((item, index) => {
        const shown = item.styles[styleIndex(item, state.pages[index].style, mode)].theme;
        return `${shown.headingFont}|${shown.font}`;
    }).join(',');

    useEffect(() => {
        loadDemoFonts(fontKey.split(','));
    }, [fontKey]);

    useEffect(() => {
        const timer = setTimeout(() => dispatch({ type: 'warm' }), 2500);
        return () => clearTimeout(timer);
    }, []);
    const publishing = page.phase === 'publishing';
    const published = page.liveSlug !== null;
    const draftSlug = slugify(page.name);
    const slug = published ? page.liveSlug : draftSlug;
    const problem = published ? null : slugProblem(draftSlug);
    const shownSlug = slug || t('simulator.slugPlaceholder');
    const address = `${SITE_DOMAIN}/${shownSlug}`;
    const stepText = t(`simulator.steps.${STEPS[step]}`);

    useEffect(() => {
        if (!publishing) {
            return undefined;
        }
        const index = state.active;
        const finalSlug = page.liveSlug ?? draftSlug;
        const timers = STEP_MS.map((delay, position) => setTimeout(() => setStep(position), delay));
        timers.push(setTimeout(() => dispatch({ type: 'published', index, slug: finalSlug }), PUBLISH_MS));
        return () => timers.forEach(clearTimeout);
    }, [publishing, state.active, page.liveSlug, draftSlug]);

    function publish() {
        if (publishing || problem || page.phase === 'live') {
            return;
        }
        dispatch({ type: 'publish' });
        animate(`[data-page="${demo.key}"] [data-block]`, { y: [18, 0], opacity: [0.2, 1] }, { delay: stagger(0.12, { startDelay: 0.1 }), type: 'spring', stiffness: 260, damping: 18 });
        animate('[data-scan]', { y: ['-100%', '100%'], opacity: [0, 1, 1, 0] }, { duration: 1.25, ease: 'easeInOut' });
    }

    function onTabKey(event, index) {
        if (!(event.key in ARROWS)) {
            return;
        }
        event.preventDefault();
        const next = nextIndex(index, event.key, DEMOS.length);
        dispatch({ type: 'select', index: next });
        tabRefs.current[next]?.focus();
    }

    function onStyleKey(event, index) {
        if (!(event.key in ARROWS)) {
            return;
        }
        event.preventDefault();
        const next = nextIndex(index, event.key, demo.styles.length);
        dispatch({ type: 'style', index: next });
        styleRefs.current[next]?.focus();
    }

    const buttonLabel = publishing
        ? (published ? t('simulator.updating') : t('simulator.publishing'))
        : page.phase === 'live'
            ? t('simulator.published')
            : page.phase === 'dirty'
                ? t('simulator.update')
                : t('simulator.publish');

    const announcement = publishing
        ? `${stepText}…`
        : page.phase === 'live'
            ? t('simulator.announcePublished', { address })
            : '';

    return (
        <div className={styles.simulator}>
            <div className={styles.frame}>
                <CropMarks />
                <m.div
                    className={styles.window}
                    initial={{ clipPath: 'inset(0% 0% 100% 0% round 18px)' }}
                    animate={{ clipPath: 'inset(0% 0% 0% 0% round 18px)' }}
                    transition={{ delay: 0.45, duration: 1.1, ease: EASE_IN_OUT }}
                >
                    <div className={styles.head}>
                        <div ref={tabsRef} className={styles.tabs} role="tablist" aria-label={t('simulator.examples')}>
                            <span className={styles.tabPill} aria-hidden="true" />
                            {DEMOS.map((item, index) => {
                                const selected = index === state.active;
                                return (
                                    <button
                                        key={item.key}
                                        ref={(node) => {
                                            tabRefs.current[index] = node;
                                        }}
                                        id={`${uid}-tab-${item.key}`}
                                        type="button"
                                        role="tab"
                                        aria-selected={selected}
                                        aria-controls={`${uid}-panel`}
                                        tabIndex={selected ? 0 : -1}
                                        disabled={publishing && !selected}
                                        className={styles.tab}
                                        onClick={() => dispatch({ type: 'select', index })}
                                        onKeyDown={(event) => onTabKey(event, index)}
                                    >
                                        <span className={styles.tabLabel}>{t(`demos.${item.key}`)}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <span className={styles.status} data-phase={page.phase}>
                            <i aria-hidden="true" />
                            {t(`simulator.status.${page.phase}`)}
                        </span>
                    </div>

                    <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${demo.key}`} className={styles.canvas}>
                        <div className={styles.address} data-live={published || undefined}>
                            <Lock size={11} strokeWidth={2} aria-hidden="true" />
                            <span className={styles.domain}>{SITE_DOMAIN}/</span>
                            <span className={styles.slug}>{shownSlug}</span>
                        </div>
                        <p className="lx-sr">{t('simulator.previewDescription', { name: page.name || t('simulator.yourPage'), example: t(`demos.${demo.key}`), style: fieldText(style.name) })}</p>
                        <div ref={scope} className={styles.viewport}>
                            {DEMOS.map((item, index) => {
                                const itemPage = state.pages[index];
                                return (
                                    <DemoPage
                                        key={item.key}
                                        demo={item}
                                        theme={item.styles[styleIndex(item, itemPage.style, mode)].theme}
                                        loadImages={index === state.active || state.warm}
                                        name={itemPage.name}
                                        active={index === state.active}
                                        editing={itemPage.phase === 'draft' || itemPage.phase === 'dirty'}
                                        delay={state.switched ? 0.05 : 1.05}
                                    />
                                );
                            })}
                            <span className={styles.scan} data-scan aria-hidden="true" />
                        </div>
                    </div>

                    <div className={styles.panel}>
                        <label className={styles.field}>
                            <span className="lx-label">{t('simulator.pageName')}</span>
                            <input
                                className={styles.input}
                                value={page.name}
                                maxLength={60}
                                spellCheck={false}
                                autoComplete="off"
                                disabled={publishing}
                                onChange={(event) => dispatch({ type: 'rename', name: event.target.value })}
                            />
                        </label>
                        <div className={styles.controls}>
                            <div className={styles.presets} role="radiogroup" aria-label={t('simulator.style')}>
                                {demo.styles.map((item, index) => {
                                    const checked = index === current;
                                    return (
                                        <button
                                            key={item.name}
                                            ref={(node) => {
                                                styleRefs.current[index] = node;
                                            }}
                                            type="button"
                                            role="radio"
                                            aria-checked={checked}
                                            aria-label={fieldText(item.name)}
                                            title={fieldText(item.name)}
                                            tabIndex={checked ? 0 : -1}
                                            disabled={publishing}
                                            className={styles.swatch}
                                            style={{ '--swatch-bg': item.theme.backgroundColor, '--swatch-accent': item.theme.primaryColor }}
                                            onClick={() => dispatch({ type: 'style', index })}
                                            onKeyDown={(event) => onStyleKey(event, index)}
                                        />
                                    );
                                })}
                                <span className={styles.presetName} aria-hidden="true">{fieldText(style.name)}</span>
                            </div>
                            <button
                                type="button"
                                className={styles.publish}
                                data-phase={page.phase}
                                disabled={Boolean(problem) || page.phase === 'live'}
                                aria-busy={publishing}
                                onClick={publish}
                            >
                                {publishing && <span key={`${state.active}-${page.liveSlug}`} className={styles.publishFill} aria-hidden="true" />}
                                {page.phase === 'live' && <Check size={15} strokeWidth={2.4} aria-hidden="true" />}
                                <span className={styles.publishLabel}>{buttonLabel}</span>
                            </button>
                        </div>
                        {problem && (
                            <p className={styles.problem}>
                                {problem === 'reserved' ? t('simulator.reserved') : t('simulator.tooShort')}
                            </p>
                        )}
                    </div>
                </m.div>
            </div>

            <div className={styles.slot}>
                <AnimatePresence mode="wait" initial={false}>
                    {publishing ? (
                        <m.p
                            key={`step-${step}`}
                            className={styles.steps}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                        >
                            <span className={styles.stepCount}>{step + 1}/{STEPS.length}</span>
                            {stepText}…
                        </m.p>
                    ) : published ? (
                        <m.div
                            key={`ticket-${state.active}`}
                            className={styles.ticket}
                            initial={{ opacity: 0, y: -14, scale: 0.94, rotate: -1.5 }}
                            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={SPRING_BOUNCY}
                        >
                            <span className={styles.ticketText}>
                                <span className={styles.ticketLead}>{t('simulator.liveAt')}</span>
                                <span className={styles.ticketUrl}>{address}</span>
                            </span>
                            <button type="button" className={styles.claim} onClick={() => onUseTemplate(demo.editorKey)}>
                                {t('simulator.buildYours')}
                                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                            </button>
                        </m.div>
                    ) : (
                        <m.p
                            key="hint"
                            className={styles.hint}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3, ease: EASE_OUT, delay: state.switched ? 0 : 1.6 }}
                        >
                            {t('simulator.hint')}
                            {finePointer && ` ${t('simulator.hoverHint')}`}
                        </m.p>
                    )}
                </AnimatePresence>
            </div>

            <p className="lx-sr" aria-live="polite">{announcement}</p>
        </div>
    );
}
