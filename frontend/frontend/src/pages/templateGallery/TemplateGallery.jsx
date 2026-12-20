import { useEffect, useRef, useState } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { getTemplate } from '../templates/registry';
import '../landing/landing.css';
import './templateGallery.css';
import { createPortal } from 'react-dom';
import PreviewFrame from '../editor/PreviewFrame';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthPanel from '../landing/components/AuthPanel';
import FadeImage from '../../assets/components/FadeImage';
import { LoadingStatus, Skeleton } from '../../assets/components/Skeleton';
import useIndicator from '../landing/lib/useIndicator';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useFieldText from '../../i18n/useFieldText';

const CATEGORIES = ['all', 'portfolio', 'business', 'food', 'event', 'resume'];

function useCategoryLabel() {
    const { t } = useTranslation('gallery');
    return (category) => (CATEGORIES.includes(category) ? t(`categories.${category}`) : category);
}

function TemplateThumb({ template }) {
    const fieldText = useFieldText();
    if (!template.thumbnail_url) {
        return (
            <div className="tg-thumb tg-thumb-empty" aria-hidden="true">
                <span>{fieldText(template.name)}</span>
            </div>
        );
    }

    return (
        <div className="tg-thumb sk-host">
            <FadeImage src={template.thumbnail_url} alt="" width="1280" height="800" />
        </div>
    );
}

function GallerySkeleton() {
    const { t } = useTranslation('gallery');
    return (
        <LoadingStatus label={t('loading')}>
            <div className="tg-filters" aria-hidden="true">
                {[56, 92, 88, 108, 76, 82].map((width, index) => (
                    <Skeleton key={index} width={width} height={38} round index={index} />
                ))}
            </div>
            <div className="tg-grid">
                {[0, 1, 2, 3, 4, 5].map((card) => (
                    <div className="tg-card" key={card} aria-hidden="true">
                        <div className="tg-card-preview">
                            <Skeleton className="tg-thumb" index={card} />
                        </div>
                        <div className="tg-card-body">
                            <div className="tg-sk-text">
                                <Skeleton width={150} height={24} index={card} />
                                <Skeleton width={90} line index={card} />
                            </div>
                            <Skeleton width={126} height={42} round index={card} />
                        </div>
                    </div>
                ))}
            </div>
        </LoadingStatus>
    );
}

function PreviewModal({ template, onClose, onUse }) {
    const { t } = useTranslation('gallery');
    const fieldText = useFieldText();
    const categoryLabel = useCategoryLabel();
    const Template = template.definition.component;

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    return createPortal(
        <div className="tg-overlay lp-shell" onClick={onClose}>
            <div
                className="tg-modal"
                role="dialog"
                aria-modal="true"
                aria-label={fieldText(template.name)}
                onClick={(e) => e.stopPropagation()}
            >
                <header className="tg-modal-head">
                    <div>
                        <h2>{fieldText(template.name)}</h2>
                        <span className="tg-category">{categoryLabel(template.category)}</span>
                    </div>
                    <div className="tg-modal-actions">
                        <button type="button" className="tg-btn" onClick={onUse}>
                            {t('use')}
                        </button>
                        <button type="button" className="tg-close" aria-label={t('closePreview')} onClick={onClose}>
                            <X size="1.2em" />
                        </button>
                    </div>
                </header>
                <div className="tg-modal-body">
                    <PreviewFrame css={template.definition.css}>
                        <Template content={template.definition.defaultContent} />
                    </PreviewFrame>
                </div>
            </div>
        </div>,
        document.body
    );
}
export default function TemplateGallery() {
    const { t } = useTranslation('gallery');
    const fieldText = useFieldText();
    const categoryLabel = useCategoryLabel();
    const [templates, setTemplates] = useState(null);
    const [error, setError] = useState('');
const [category, setCategory] = useState('all');
const [previewed, setPreviewed] = useState(null);
const categories = templates ? ['all', ...new Set(templates.map((item) => item.category))] : [];
const visible = templates ? templates.filter((item) => item.category === category || category === 'all') : [];

const navigate = useNavigate();
const { user } = useAuth();
const [pendingKey, setPendingKey] = useState(null);
const [authMode, setAuthMode] = useState(null);
const filtersRef = useRef(null);
useIndicator(filtersRef, templates ? categories.indexOf(category) : -1, '.tg-filter');
    useEffect(() => {
        document.body.classList.add('light-page');
        return () => document.body.classList.remove('light-page');
    }, []);

    useEffect(() => {
        let ignore = false;
        api.get('/templates')
            .then((response) => {
                if (ignore) return;
                const available = response.data
                    .map((item) => ({ ...item, definition: getTemplate(item.component_key) }))
                    .filter((item) => item.definition);
                setTemplates(available);
            })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, []);
    function openEditor(templateKey) {
        navigate(`/editor/new/${templateKey}`);
    }

function chooseTemplate(templateKey) {
    if (!user) {
        setPreviewed(null);
        setPendingKey(templateKey);
        setAuthMode('register');
        return;
    }
    openEditor(templateKey);
}

function handleAuthSuccess() {
    setAuthMode(null);
    if (pendingKey) {
        openEditor(pendingKey);
    }
}

    return (
        <div className="tg-page lp-shell">
            <header className="tg-head">
                <h1>{t('title')}</h1>
                <p>{t('lead')}</p>
            </header>

            {error && <div className="tg-error">{error}</div>}
            {!error && templates === null && <GallerySkeleton />}

           {categories.length > 0 && (
            <div ref={filtersRef} className="tg-filters" role="group" aria-label={t('filter')}>
            <span className="tg-filter-pill" aria-hidden="true" />
            {categories.map((c) => (
            <button
                key={c}
                type="button"
                className={category === c ? 'tg-filter active' : 'tg-filter'}
                aria-pressed={c === category}
                onClick={() => setCategory(c)}
            >
                {categoryLabel(c)}
            </button>
        ))}
    </div>
)}

<div className="tg-grid" key={category}>
    {visible.map((template, index) => (
        <article className="tg-card" key={template.id} style={{ '--i': index }}>
            
<button type="button" className="tg-card-preview" onClick={() => setPreviewed(template)}>
                <TemplateThumb template={template} />
                <span className="tg-sr-only">{t('preview', { name: fieldText(template.name) })}</span>
            </button>
            <div className="tg-card-body">
                <div>
                    <h2>{fieldText(template.name)}</h2>
                    <span className="tg-category">{categoryLabel(template.category)}</span>
                </div>
                <button
    type="button"
    className="tg-use"
    onClick={() => chooseTemplate(template.component_key)}
>
    {t('use')}
</button>
            </div>
        </article>
    ))}
    
</div>
{previewed && (
    <PreviewModal
        template={previewed}
        onClose={() => setPreviewed(null)}
        onUse={() => chooseTemplate(previewed.component_key)}
    />
)}
{authMode && (
    <AuthPanel
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setAuthMode(null)}
        onSuccess={handleAuthSuccess}
    />
)}
        </div>
    );
}
