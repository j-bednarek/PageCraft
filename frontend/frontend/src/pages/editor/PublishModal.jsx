import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useLang } from '../../lang/lang';
import { SITE_HOST, SITE_URL } from '../../site';
import { CircleCheck, ExternalLink, LoaderCircle, X } from 'lucide-react';

const SLUG_CHECK_DELAY_MS = 400;

function slugify(text) {
    return text
        .toLowerCase()
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
        .replace(/-+$/, '');
}

export default function PublishModal({ pageId, title, publication, onClose, onChange }) {
    const { t } = useLang();
    const [slug, setSlug] = useState(publication.slug ?? slugify(title));
    const [checkResult, setCheckResult] = useState(null);
    const [error, setError] = useState('');
    const [isPlanLimit, setIsPlanLimit] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const [notice, setNotice] = useState('');

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    useEffect(() => {
        if (!slug) return;
        let isCancelled = false;
        const timer = setTimeout(() => {
            api.get('/slugs/check', { params: { slug, pageId } })
                .then((response) => { if (!isCancelled) setCheckResult({ slug, ...response.data }); })
                .catch((requestError) => {
                    if (!isCancelled) setCheckResult({ slug, available: false, message: getErrorMessage(requestError) });
                });
        }, SLUG_CHECK_DELAY_MS);
        return () => {
            isCancelled = true;
            clearTimeout(timer);
        };
    }, [slug, pageId]);

    const slugCheck = checkResult?.slug === slug ? checkResult : null;
    const canPublish = Boolean(slugCheck?.available) && !isBusy;
    const publishedUrl = publication.status ? `${SITE_URL}/${publication.slug}` : null;

    async function publish() {
        const wasPublished = publication.status;
        setIsBusy(true);
        setError('');
        setNotice('');
        setIsPlanLimit(false);
        try {
            const response = await api.post(`/pages/${pageId}/publish`, { slug });
            onChange(response.data.page);
            setNotice(wasPublished ? t('editor.publishModal.updatedNotice') : t('editor.publishModal.liveNotice'));
        } catch (requestError) {
            setError(getErrorMessage(requestError));
            setIsPlanLimit(requestError.response?.data?.code === 'PLAN_LIMIT');
        } finally {
            setIsBusy(false);
        }
    }

    async function unpublish() {
        setIsBusy(true);
        setError('');
        setNotice('');
        try {
            const response = await api.post(`/pages/${pageId}/unpublish`);
            onChange(response.data.page);
            setNotice(t('editor.publishModal.offlineNotice'));
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setIsBusy(false);
        }
    }

    let publishButtonText;
    if (isBusy) {
        publishButtonText = publication.status ? t('editor.publishModal.updating') : t('editor.publishModal.publishing');
    } else {
        publishButtonText = publication.status ? t('editor.update') : t('editor.publish');
    }

    return (
        <div className="ed-modal-overlay" onClick={onClose}>
            <div
                className="ed-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="publish-title"
                onClick={(event) => event.stopPropagation()}
            >
                <header className="ed-modal-head">
                    <h2 id="publish-title">{publication.status ? t('editor.publishModal.liveTitle') : t('editor.publishModal.title')}</h2>
                    <button type="button" className="ed-icon-button" aria-label={t('close')} onClick={onClose}>
                        <X size="1.2em" />
                    </button>
                </header>

                {publishedUrl && (
                    <a className="ed-live-link" href={publishedUrl} target="_blank" rel="noreferrer">
                        {publishedUrl} <ExternalLink size="1.2em" />
                    </a>
                )}

                <label className="ed-label" htmlFor="publish-slug">{t('editor.publishModal.address')}</label>
                <div className="ed-slug">
                    <span className="ed-slug-host">{SITE_HOST}/</span>
                    <input
                        id="publish-slug"
                        className="ed-slug-input"
                        value={slug}
                        maxLength={40}
                        autoComplete="off"
                        onChange={(event) => {
                            setSlug(event.target.value.toLowerCase());
                            setNotice('');
                        }}
                    />
                </div>
                <p className={slugCheck?.available ? 'ed-slug-status ok' : 'ed-slug-status'} aria-live="polite">
                    {!slug && t('editor.publishModal.empty')}
                    {slug && !slugCheck && t('editor.publishModal.checking')}
                    {slugCheck?.available && t('editor.publishModal.available')}
                    {slugCheck && !slugCheck.available && slugCheck.message}
                </p>

                {notice && (
                    <p className="ed-modal-success" role="status">
                        <CircleCheck size="1.2em" />
                        {notice}
                    </p>
                )}

                {error && (
                    <div className="ed-modal-error" role="alert">
                        {error}
                        {isPlanLimit && <> <Link to="/account?tab=plan">{t('editor.publishModal.seePlans')}</Link></>}
                    </div>
                )}

                <div className="ed-modal-actions">
                    {publication.status && (
                        <button type="button" className="ed-button-secondary" onClick={unpublish} disabled={isBusy}>
                            {t('editor.publishModal.unpublish')}
                        </button>
                    )}
                    <button type="button" className="ed-button-primary" onClick={publish} disabled={!canPublish} aria-busy={isBusy}>
                        {isBusy && <LoaderCircle size="1.2em" className="ed-spin" />}
                        {publishButtonText}
                    </button>
                </div>
            </div>
        </div>
    );
}
