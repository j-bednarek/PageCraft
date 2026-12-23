import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../lang/lang';
import { getTemplate } from '../templates/registry';
import './templateGallery.css';

const TAG_COLORS = ['green', 'purple', 'orange', 'cyan', 'yellow'];

export default function TemplateGallery() {
    const { t } = useLang();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [templates, setTemplates] = useState(null);
    const [error, setError] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    useEffect(() => {
        let isCancelled = false;
        api.get('/templates')
            .then((response) => {
                if (!isCancelled) setTemplates(response.data.filter((template) => getTemplate(template.component_key)));
            })
            .catch((requestError) => {
                if (!isCancelled) setError(getErrorMessage(requestError));
            });
        return () => { isCancelled = true; };
    }, []);

    function chooseTemplate(templateKey) {
        const editorPath = `/editor/new/${templateKey}`;
        navigate(user ? editorPath : `/register?next=${encodeURIComponent(editorPath)}`);
    }

    const categories = templates ? ['all', ...new Set(templates.map((template) => template.category))] : [];
    const visibleTemplates = templates
        ? templates.filter((template) => selectedCategory === 'all' || template.category === selectedCategory)
        : [];

    return (
        <div className="page">
            <div className="page-head">
                <p className="label">{t('nav.templates')}</p>
                <h1>{t('gallery.title')}</h1>
                <p className="lead">{t('gallery.lead')}</p>
            </div>

            {error && <p className="message message-error">{error}</p>}
            {!error && !templates && <p className="muted">{t('loading')}</p>}

            <div className="categories">
                {categories.map((category) => (
                    <button
                        key={category}
                        type="button"
                        className={category === selectedCategory ? 'active' : ''}
                        onClick={() => setSelectedCategory(category)}
                    >
                        {t(`gallery.categories.${category}`)}
                    </button>
                ))}
            </div>

            <div className="template-grid">
                {visibleTemplates.map((template, index) => (
                    <article key={template.id} className="template-card">
                        {template.thumbnail_url && (
                            <img src={template.thumbnail_url} alt="" width="1280" height="800" loading="lazy" />
                        )}
                        <div className="template-card-body">
                            <div>
                                <h2>{template.name}</h2>
                                <span className={`tag ${TAG_COLORS[index % TAG_COLORS.length]}`}>
                                    {t(`gallery.categories.${template.category}`)}
                                </span>
                            </div>
                            <button type="button" className="btn btn-small" onClick={() => chooseTemplate(template.component_key)}>
                                {t('gallery.use')}
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}
