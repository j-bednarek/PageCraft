import { useEffect, useReducer, useState } from 'react';
import { Link } from 'react-router-dom';
import useAutosave from './useAutosave';
import { contentReducer, withDefaults } from './contentState';
import PreviewFrame from './PreviewFrame';
import PageEdit from './PageEdit';
import { GOOGLE_FONTS_URL } from '../../assets/shared/fonts';
import PublishModal from './PublishModal';
import ThemeToggle from '../../theme/ThemeToggle';
import '../landing/landing.css';
import './editor.css';

const DEVICES = [
    { key: 'desktop', label: 'Desktop', icon: 'fa-solid fa-desktop' },
    { key: 'mobile', label: 'Mobile', icon: 'fa-solid fa-mobile-screen' },
];

const SAVE_LABELS = {
    saved: 'Saved',
    unsaved: 'Unsaved changes',
    saving: 'Saving…',
    error: 'Not saved',
};

export default function Editor({ page, template }) {
    const [device, setDevice] = useState('desktop');
    const [title, setTitle] = useState(page.title || 'Untitled page');
    const [publication, setPublication] = useState({ status: page.status, slug: page.slug });
    const [isPublishOpen, setIsPublishOpen] = useState(false);
    const [content, dispatch] = useReducer(
        contentReducer,
        page.content,
        (saved) => withDefaults(template.defaultContent, saved)
    );
    const saveStatus = useAutosave(page.id, {
        title: title.trim() || 'Untitled page',
        content,
    });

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
        <div className="ed">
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
                        <span className="ed-badge">{publication.status ? 'Published' : 'Draft'}</span>
                        <span className={`ed-save ed-save-${saveStatus}`}>{SAVE_LABELS[saveStatus]}</span>
                    </div>
                </div>

                <div className="ed-devices" role="group" aria-label="Preview size">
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
                        onClick={() => setIsPublishOpen(true)}
                        disabled={saveStatus !== 'saved'}
                        title={saveStatus !== 'saved' ? 'Wait until your changes are saved' : undefined}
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
                <PageEdit fields={template.fields} content={content} dispatch={dispatch} />
            </aside>

            <main className="ed-canvas">
                <div className={`ed-frame ed-frame-${device}`}>
                    <PreviewFrame css={template.css}>
                        <Template content={content} />
                    </PreviewFrame>
                </div>
            </main>
            {isPublishOpen && (
    <PublishModal
        pageId={page.id}
        title={title}
        publication={publication}
        onClose={() => setIsPublishOpen(false)}
        onChange={setPublication}
    />
)}
        </div>
    );
}
