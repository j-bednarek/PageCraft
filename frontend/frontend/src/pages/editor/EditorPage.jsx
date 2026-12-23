import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { getTemplate } from '../templates/registry';
import Editor from './Editor';
import './editor.css';
import { useLang } from '../../lang/lang';

function EditorMessage({ children }) {
    const { t } = useLang();
    return (
        <div className="ed-message">
            <p>{children}</p>
            <Link to="/account">{t('editor.backToPages')}</Link>
        </div>
    );
}

export default function EditorPage() {
    const { t } = useLang();
    const { id, templateKey } = useParams();
    const [page, setPage] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (templateKey) return;
        let isCancelled = false;
        api.get(`/pages/${id}`)
            .then((response) => { if (!isCancelled) setPage(response.data.page); })
            .catch((requestError) => { if (!isCancelled) setError(getErrorMessage(requestError)); });
        return () => { isCancelled = true; };
    }, [id, templateKey]);

    if (templateKey) {
        const newTemplate = getTemplate(templateKey);
        if (!newTemplate) return <EditorMessage>{t('editor.unavailable')}</EditorMessage>;
        const newPage = { id: null, title: newTemplate.name, status: false, slug: null, content: {} };
        return <Editor key={`new-${templateKey}`} page={newPage} template={newTemplate} />;
    }

    if (error) return <EditorMessage>{error}</EditorMessage>;
    if (!page) return <p className="ed-message">{t('loading')}</p>;

    const template = getTemplate(page.templates.component_key);
    if (!template) return <EditorMessage>{t('editor.unavailable')}</EditorMessage>;

    return <Editor key={page.id} page={page} template={template} />;
}
