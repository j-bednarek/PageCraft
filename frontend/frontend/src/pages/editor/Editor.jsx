import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import useAutosave from './useAutosave';
import { EditorContext } from './editorContext';
import { contentReducer, withDefaults } from './contentState';
import PreviewFrame from './PreviewFrame';
import PageEdit from './PageEdit';
import { GOOGLE_FONTS_URL } from '../../assets/shared/fonts';
import PublishModal from './PublishModal';
import ThemeToggle from '../../theme/ThemeToggle';
import useIndicator from '../landing/lib/useIndicator';
import '../landing/landing.css';
import './editor.css';

const DEVICES = [
    { key: 'desktop', label: 'Desktop', icon: 'fa-solid fa-desktop' },
    { key: 'mobile', label: 'Mobile', icon: 'fa-solid fa-mobile-screen' },
];

// On phones the fields and the preview do not fit side by side: a switch at
// the bottom shows one of them at a time (see the 760px media query).
const PANES = [
    { key: 'edit', label: 'Edit', icon: 'fa-solid fa-sliders' },
    { key: 'preview', label: 'Preview', icon: 'fa-regular fa-eye' },
];

const SAVE_LABELS = {
    saved: 'Saved',
    unsaved: 'Unsaved changes',
    saving: 'Saving…',
    error: 'Not saved',
    preview: 'Edit anything to save it as a draft',
};

export default function Editor({ page, template }) {
    const [device, setDevice] = useState('desktop');
    // The highlight in the Desktop / Mobile switch glides between the buttons.
    const devicesRef = useRef(null);
    useIndicator(devicesRef, DEVICES.findIndex((d) => d.key === device), '.ed-device');
    const [pane, setPane] = useState('edit');
    const panesRef = useRef(null);
    useIndicator(panesRef, PANES.findIndex((p) => p.key === pane), '.ed-pane');
    const [title, setTitle] = useState(page.title || 'Untitled page');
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
        { title: title.trim() || 'Untitled page', content },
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
                            <i className="fa-solid fa-arrow-left"></i>
                            <span>My pages</span>
                        </Link>
                        <span className="ed-divider" aria-hidden="true"></span>
                        <div className="ed-doc">
                            <input
                                className="ed-doc-name ed-title-input"
                                value={title}
                                maxLength={100}
                                aria-label="Page title"
                                onChange={(e) => setTitle(e.target.value)}
                            />
                            <span className="ed-badge">{!pageId ? 'Preview' : publication.status ? 'Published' : 'Draft'}</span>
                            <span className={`ed-save ed-save-${saveStatus}`}>{SAVE_LABELS[saveStatus]}</span>
                        </div>
                    </div>

                    <div ref={devicesRef} className="ed-devices" role="group" aria-label="Preview size">
                        <span className="ed-devices-pill" aria-hidden="true" />
                        {DEVICES.map((d) => (
                            <button
                                key={d.key}
                                type="button"
                                className={device === d.key ? 'ed-device active' : 'ed-device'}
                                aria-pressed={device === d.key}
                                onClick={() => setDevice(d.key)}
                            >
                                <i className={d.icon}></i>
                                <span>{d.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="ed-topbar-right">
                        <ThemeToggle className="ed-theme" />
                        <button
                            type="button"
                            className="ed-button-secondary"
                            onClick={() => {
                                if (window.confirm('Reset all changes to the template defaults?')) {
                                    dispatch({ type: 'reset', content: template.defaultContent });
                                }
                            }}
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            className="ed-button-primary"
                            onClick={openPublish}
                            disabled={!canPublish}
                            title={canPublish ? undefined : 'Wait until your changes are saved'}
                        >
                            {publication.status ? 'Update live page' : 'Publish'}
                        </button>
                    </div>
                </header>

                <aside className="ed-sidebar">
                    <div className="ed-sidebar-head">
                        <h1>Edit page</h1>
                        <p>Changes appear in the preview instantly.</p>
                    </div>
                    {saveError && (
                        <div className="ed-save-alert" role="alert">
                            <p>{saveError}</p>
                            <Link to="/account">Go to my pages</Link>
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

                <div ref={panesRef} className="ed-panes" role="group" aria-label="Editor view">
                    <span className="ed-panes-pill" aria-hidden="true" />
                    {PANES.map((p) => (
                        <button
                            key={p.key}
                            type="button"
                            className={pane === p.key ? 'ed-pane active' : 'ed-pane'}
                            aria-pressed={pane === p.key}
                            onClick={() => setPane(p.key)}
                        >
                            <i className={p.icon} aria-hidden="true"></i>
                            {p.label}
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
