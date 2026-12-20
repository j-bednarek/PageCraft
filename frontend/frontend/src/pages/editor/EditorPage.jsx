import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { getTemplate } from '../templates/registry';
import Editor from './Editor';
import { LoadingStatus, Skeleton } from '../../assets/components/Skeleton';
import '../landing/landing.css';
import './editor.css';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { translateLiteral } from '../../i18n';

function EditorMessage({ children }) {
    const { t } = useTranslation('editor');
    return (
        <div className="ed-message">
            <p>{children}</p>
            <Link to="/account">{t('backToPages')}</Link>
        </div>
    );
}
function EditorSkeleton() {
    const { t } = useTranslation('editor');
    return (
        <LoadingStatus label={t('loading')} className="ed">
            <header className="ed-topbar">
                <div className="ed-topbar-left">
                    <Link to="/account" className="ed-back">
                        <ArrowLeft size="1.2em" />
                        <span>{t('back')}</span>
                    </Link>
                    <span className="ed-divider" aria-hidden="true"></span>
                    <Skeleton width={170} height={26} />
                </div>
                <Skeleton width={196} height={40} className="ed-sk-devices" index={1} />
                <div className="ed-topbar-right">
                    <Skeleton width={36} height={36} round index={2} />
                    <Skeleton width={74} height={38} index={2} />
                    <Skeleton width={112} height={38} index={2} />
                </div>
            </header>
            <aside className="ed-sidebar">
                <div className="ed-sidebar-head ed-sk-head">
                    <Skeleton width={140} height={34} />
                    <Skeleton width={230} line index={1} />
                </div>
                <div className="ed-sections">
                    {[340, 52, 52, 52, 52].map((height, index) => (
                        <Skeleton key={index} height={height} className="ed-sk-section" index={index + 1} />
                    ))}
                </div>
            </aside>
            <main className="ed-canvas">
                <div className="ed-frame ed-frame-desktop ed-sk-frame">
                    <Skeleton className="ed-sk-hero" index={1} />
                    <div className="ed-sk-lines">
                        <Skeleton width="38%" height={40} index={2} />
                        <Skeleton width="62%" line index={3} />
                        <Skeleton width="54%" line index={4} />
                    </div>
                </div>
            </main>
        </LoadingStatus>
    );
}

export default function EditorPage() {
    const { t } = useTranslation('editor');
    const { id, templateKey } = useParams();
    const [page, setPage] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (templateKey) return;
        let ignore = false;
        api.get(`/pages/${id}`)
            .then((response) => { if (!ignore) setPage(response.data.page); })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, [id, templateKey]);

    if (templateKey) {
        const newTemplate = getTemplate(templateKey);
        if (!newTemplate) return <EditorMessage>{t('unavailable')}</EditorMessage>;
        const draft = { id: null, title: translateLiteral('fields', newTemplate.name), status: false, slug: null, content: {} };
        return <Editor key={`new-${templateKey}`} page={draft} template={newTemplate} />;
    }

    if (error) return <EditorMessage>{error}</EditorMessage>;
    if (!page) return <EditorSkeleton />;

    const template = getTemplate(page.templates.component_key);
    if (!template) return <EditorMessage>{t('unavailable')}</EditorMessage>;

    return <Editor key={page.id} page={page} template={template} />;
}