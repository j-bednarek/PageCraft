import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import useAutosave from './useAutosave';
import { EditorContext } from './editorContext';
import { contentReducer, mergeWithDefaults } from './contentState';
import PreviewFrame from './PreviewFrame';
import PageEdit from './PageEdit';
import { GOOGLE_FONTS_URL } from '../../assets/shared/fonts';
import PublishModal from './PublishModal';
import { useLang } from '../../lang/lang';
import LangButton from '../../lang/LangButton';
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
    const { t } = useLang();
    const [device, setDevice] = useState('desktop');
    const [pane, setPane] = useState('edit');
    const [title, setTitle] = useState(page.title || t('editor.untitled'));
    const [publication, setPublication] = useState({ status: page.status, slug: page.slug });
    const [isPublishOpen, setIsPublishOpen] = useState(false);
    const [content, dispatch] = useReducer(
        contentReducer,
        page.content,
        (savedContent) => mergeWithDefaults(template.defaultContent, savedContent)
    );
    const createPage = useCallback(async (pageData) => {
        const response = await api.post('/pages', { templateKey: template.key, ...pageData });
        const newPageId = response.data.page.id;
        window.history.replaceState(window.history.state, '', `/editor/${newPageId}`);
        return newPageId;
    }, [template.key]);
    const { status: saveStatus, pageId, error: saveError, ensurePageId } = useAutosave(
        page.id,
        { title: title.trim() || t('editor.untitled'), content },
        createPage
    );
    const editorContextValue = useMemo(() => ({ ensurePageId }), [ensurePageId]);
    const canPublish = saveStatus === 'saved' || saveStatus === 'preview';

    async function openPublishModal() {
        try {
            await ensurePageId();
            setIsPublishOpen(true);
        } catch {
            setIsPublishOpen(false);
        }
    }

    function resetContent() {
        if (window.confirm(t('editor.resetConfirm'))) {
            dispatch({ type: 'reset', content: template.defaultContent });
        }
    }

    const TemplateComponent = template.component;

    useEffect(() => {
        if (document.getElementById('editor-fonts')) return;
        const link = document.createElement('link');
        link.id = 'editor-fonts';
        link.rel = 'stylesheet';
        link.href = GOOGLE_FONTS_URL;
        document.head.appendChild(link);
    }, []);

    let pageBadge = t('editor.badge.draft');
    if (!pageId) {
        pageBadge = t('editor.badge.preview');
    } else if (publication.status) {
        pageBadge = t('editor.badge.published');
    }

    return (
        <EditorContext.Provider value={editorContextValue}>
            <div className="ed" data-pane={pane}>
                <header className="ed-topbar">
                    <div className="ed-topbar-left">
                        <Link to="/account" className="ed-back">
                            <ArrowLeft size="1.2em" />
                            <span>{t('editor.back')}</span>
                        </Link>
                        <span className="ed-divider" aria-hidden="true"></span>
                        <div className="ed-doc">
                            <input
                                className="ed-doc-name ed-title-input"
                                value={title}
                                maxLength={100}
                                aria-label={t('editor.pageTitle')}
                                onChange={(event) => setTitle(event.target.value)}
                            />
                            <span className="ed-badge">{pageBadge}</span>
                            <span className={`ed-save ed-save-${saveStatus}`}>{t(`editor.save.${saveStatus}`)}</span>
                        </div>
                    </div>

                    <div className="ed-devices" role="group" aria-label={t('editor.devices.label')}>
                        {DEVICES.map((deviceOption) => (
                            <button
                                key={deviceOption.key}
                                type="button"
                                className={device === deviceOption.key ? 'ed-device active' : 'ed-device'}
                                aria-pressed={device === deviceOption.key}
                                onClick={() => setDevice(deviceOption.key)}
                            >
                                <deviceOption.icon size="1.2em" />
                                <span>{t(`editor.devices.${deviceOption.key}`)}</span>
                            </button>
                        ))}
                    </div>

                    <div className="ed-topbar-right">
                        <LangButton className="ed-lang" />
                        <button type="button" className="ed-button-secondary" onClick={resetContent}>
                            {t('editor.reset')}
                        </button>
                        <button
                            type="button"
                            className="ed-button-primary"
                            onClick={openPublishModal}
                            disabled={!canPublish}
                            title={canPublish ? undefined : t('editor.waitForSave')}
                        >
                            {publication.status ? t('editor.update') : t('editor.publish')}
                        </button>
                    </div>
                </header>

                <aside className="ed-sidebar">
                    <div className="ed-sidebar-head">
                        <h1>{t('editor.sidebar.title')}</h1>
                        <p>{t('editor.sidebar.lead')}</p>
                    </div>
                    {saveError && (
                        <div className="ed-save-alert" role="alert">
                            <p>{saveError}</p>
                            <Link to="/account">{t('editor.goToPages')}</Link>
                        </div>
                    )}
                    <PageEdit fields={template.fields} content={content} dispatch={dispatch} />
                </aside>

                <main className="ed-canvas">
                    <div className={`ed-frame ed-frame-${device}`}>
                        <PreviewFrame css={template.css}>
                            <TemplateComponent content={content} />
                        </PreviewFrame>
                    </div>
                </main>

                <div className="ed-panes" role="group" aria-label={t('editor.panes.label')}>
                    {PANES.map((paneOption) => (
                        <button
                            key={paneOption.key}
                            type="button"
                            className={pane === paneOption.key ? 'ed-pane active' : 'ed-pane'}
                            aria-pressed={pane === paneOption.key}
                            onClick={() => setPane(paneOption.key)}
                        >
                            <paneOption.icon size="1.2em" />
                            {t(`editor.panes.${paneOption.key}`)}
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
