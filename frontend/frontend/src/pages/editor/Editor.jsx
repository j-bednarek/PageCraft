import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import useAutosave from './useAutosave';
import { EditorContext } from './editorContext';
import { contentReducer, withDefaults } from './contentState';
import PreviewFrame from './PreviewFrame';
import PageEdit from './PageEdit';
import { GOOGLE_FONTS_URL } from '../../assets/shared/fonts';
import PublishModal from './PublishModal';
import ThemeToggle from '../../theme/ThemeToggle';
import LanguageToggle from '../../i18n/LanguageToggle';
import useIndicator from '../landing/lib/useIndicator';
import '../landing/landing.css';
import './editor.css';
import { ArrowLeft, Eye, Monitor, SlidersHorizontal, Smartphone } from 'lucide-react';

const DEVICES = [
    { key: 'desktop', icon: Monitor },
    { key: 'mobile', icon: Smartphone },
];

const PANES = [
    { key: 'edit', icon: SlidersHorizontal },
    { key: 'preview', icon: Eye },
];

export default function Editor({ page, template }) {
    const { t } = useTranslation('editor');
    const [device, setDevice] = useState('desktop');
    const devicesRef = useRef(null);
    useIndicator(devicesRef, DEVICES.findIndex((d) => d.key === device), '.ed-device');
    const [pane, setPane] = useState('edit');
    const panesRef = useRef(null);
    useIndicator(panesRef, PANES.findIndex((p) => p.key === pane), '.ed-pane');
    const [title, setTitle] = useState(page.title || t('untitled'));
    const [publication, setPublication] = useState({ status: page.status, slug: page.slug });
    const [isPublishOpen, setIsPublishOpen] = useState(false);
    const [content, dispatch] = useReducer(
        contentReducer,
        page.content,
        (saved) => withDefaults(template.defaultContent, saved)
    );
    const createPage = useCallback(async (payload) => {
        const response = await api.post('/pages', { templateKey: template.key, ...payload });
        const id = response.data.page.id;
        window.history.replaceState(window.history.state, '', `/editor/${id}`);
        return id;
    }, [template.key]);
    const { status: saveStatus, pageId, error: saveError, ensurePageId } = useAutosave(
        page.id,
        { title: title.trim() || t('untitled'), content },
        createPage
    );
    const editorContext = useMemo(() => ({ ensurePageId }), [ensurePageId]);
    const canPublish = saveStatus === 'saved' || saveStatus === 'preview';

    async function openPublish() {
        try {
            await ensurePageId();
            setIsPublishOpen(true);
        } catch {
            setIsPublishOpen(false);
        }
    }

    const Template = template.component;

    useEffect(() => {
        if (document.getElementById('editor-fonts')) return;
        const link = document.createElement('link');
        link.id = 'editor-fonts';
        link.rel = 'stylesheet';
        link.href = GOOGLE_FONTS_URL;
        document.head.appendChild(link);
    }, []);

    return (
        <EditorContext.Provider value={editorContext}>
            <div className="ed" data-pane={pane}>
                <header className="ed-topbar">
                    <div className="ed-topbar-left">
                        <Link to="/account" className="ed-back">
                            <ArrowLeft size="1.2em" />
                            <span>{t('back')}</span>
                        </Link>
                        <span className="ed-divider" aria-hidden="true"></span>
                        <div className="ed-doc">
                            <input
                                className="ed-doc-name ed-title-input"
                                value={title}
                                maxLength={100}
                                aria-label={t('pageTitle')}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                            <span className="ed-badge">{!pageId ? t('badge.preview') : publication.status ? t('badge.published') : t('badge.draft')}</span>
                            <span className={`ed-save ed-save-${saveStatus}`}>{t(`save.${saveStatus}`)}</span>
                        </div>
                    </div>

                    <div ref={devicesRef} className="ed-devices" role="group" aria-label={t('devices.label')}>
                        <span className="ed-devices-pill" aria-hidden="true" />
                        {DEVICES.map((d) => (
                            <button
                                key={d.key}
                                type="button"
                                className={device === d.key ? 'ed-device active' : 'ed-device'}
                                aria-pressed={device === d.key}
                                onClick={() => setDevice(d.key)}
                            >
                                <d.icon size="1.2em" />
                                <span>{t(`devices.${d.key}`)}</span>
                            </button>
                        ))}
                    </div>

                    <div className="ed-topbar-right">
                        <ThemeToggle className="ed-theme" />
                        <LanguageToggle className="ed-theme ed-lang" />
                        <button
                            type="button"
                            className="ed-button-secondary"
                            onClick={() => {
                                if (window.confirm(t('resetConfirm'))) {
                                    dispatch({ type: 'reset', content: template.defaultContent });
                                }
                            }}
                        >
                            {t('reset')}
                        </button>
                        <button
                            type="button"
                            className="ed-button-primary"
                            onClick={openPublish}
                            disabled={!canPublish}
                            title={canPublish ? undefined : t('waitForSave')}
                        >
                            {publication.status ? t('update') : t('publish')}
                        </button>
                    </div>
                </header>

                <aside className="ed-sidebar">
                    <div className="ed-sidebar-head">
                        <h1>{t('sidebar.title')}</h1>
                        <p>{t('sidebar.lead')}</p>
                    </div>
                    {saveError && (
                        <div className="ed-save-alert" role="alert">
                            <p>{saveError}</p>
                            <Link to="/account">{t('goToPages')}</Link>
                        </div>
                    )}
                    <PageEdit fields={template.fields} content={content} dispatch={dispatch} />
                </aside>

                <main className="ed-canvas">
                    <div className={`ed-frame ed-frame-${device}`}>
                        <PreviewFrame css={template.css}>
                            <Template content={content} />
                        </PreviewFrame>
                    </div>
                </main>

                <div ref={panesRef} className="ed-panes" role="group" aria-label={t('panes.label')}>
                    <span className="ed-panes-pill" aria-hidden="true" />
                    {PANES.map((p) => (
                        <button
                            key={p.key}
                            type="button"
                            className={pane === p.key ? 'ed-pane active' : 'ed-pane'}
                            aria-pressed={pane === p.key}
                            onClick={() => setPane(p.key)}
                        >
                            <p.icon size="1.2em" />
                            {t(`panes.${p.key}`)}
                        </button>
                    ))}
                </div>
                {isPublishOpen && (
                    <PublishModal
                        pageId={pageId}
                        title={title}
                        publication={publication}
                        onClose={() => setIsPublishOpen(false)}
                        onChange={setPublication}
                    />
                )}
            </div>
        </EditorContext.Provider>
    );
}
