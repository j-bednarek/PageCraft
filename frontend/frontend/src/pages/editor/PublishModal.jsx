import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { translateLiteral } from '../../i18n';
import { SITE_HOST, SITE_URL } from '../../site';
import { CircleCheck, ExternalLink, LoaderCircle, X } from 'lucide-react';

const CHECK_DELAY = 400;
const MIN_BUSY_MS = 700;

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function slugify(text) {
    return text
        .toLowerCase()
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
        .replace(/-+$/, '');
}

export default function PublishModal({ pageId, title, publication, onClose, onChange }) {
    const { t } = useTranslation('editor');
    const [slug, setSlug] = useState(publication.slug ?? slugify(title));
    const [checkResult, setCheckResult] = useState(null);
    const [error, setError] = useState('');
    const [isPlanLimit, setIsPlanLimit] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const [notice, setNotice] = useState('');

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

    useEffect(() => {
        if (!slug) return;
        let ignore = false;
        const timer = setTimeout(() => {
            api.get('/slugs/check', { params: { slug, pageId } })
                .then((response) => { if (!ignore) setCheckResult({ slug, ...response.data }); })
                .catch((err) => {
                    if (!ignore) setCheckResult({ slug, available: false, message: getErrorMessage(err) });
                });
        }, CHECK_DELAY);
        return () => {
            ignore = true;
            clearTimeout(timer);
        };
    }, [slug, pageId]);

    const check = checkResult?.slug === slug ? checkResult : null;
    const canPublish = Boolean(check?.available) && !isBusy;
    const liveUrl = publication.status ? `${SITE_URL}/${publication.slug}` : null;

    async function publish() {
        const wasLive = publication.status;
        setIsBusy(true);
        setError('');
        setNotice('');
        setIsPlanLimit(false);
        try {
            const [response] = await Promise.all([
                api.post(`/pages/${pageId}/publish`, { slug }),
                wait(MIN_BUSY_MS),
            ]);
            onChange(response.data.page);
            setNotice(wasLive ? t('publishModal.updatedNotice') : t('publishModal.liveNotice'));
        } catch (err) {
            setError(getErrorMessage(err));
            setIsPlanLimit(err.response?.data?.code === 'PLAN_LIMIT');
        } finally {
            setIsBusy(false);
        }
    }

    async function unpublish() {
        setIsBusy(true);
        setError('');
        setNotice('');
        try {
            const [response] = await Promise.all([
                api.post(`/pages/${pageId}/unpublish`),
                wait(MIN_BUSY_MS),
            ]);
            onChange(response.data.page);
            setNotice(t('publishModal.offlineNotice'));
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsBusy(false);
        }
    }

    return (
        <div className="ed-modal-overlay" onClick={onClose}>
            <div
                className="ed-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="publish-title"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="ed-modal-head">
                    <h2 id="publish-title">{publication.status ? t('publishModal.liveTitle') : t('publishModal.title')}</h2>
                    <button type="button" className="ed-icon-button" aria-label={t('close', { ns: 'common' })} onClick={onClose}>
                        <X size="1.2em" />
                    </button>
                </header>

                {liveUrl && (
                    <a className="ed-live-link" href={liveUrl} target="_blank" rel="noreferrer">
                        {liveUrl} <ExternalLink size="1.2em" />
                    </a>
                )}

                <label className="ed-label" htmlFor="publish-slug">{t('publishModal.address')}</label>
                <div className="ed-slug">
                    <span className="ed-slug-host">{SITE_HOST}/</span>
                    <input
                        id="publish-slug"
                        className="ed-slug-input"
                        value={slug}
                        maxLength={40}
                        autoComplete="off"
                        onChange={(e) => {
                            setSlug(e.target.value.toLowerCase());
                            setNotice('');
                        }}
                    />
                </div>
                <p className={check?.available ? 'ed-slug-status ok' : 'ed-slug-status'} aria-live="polite">
                    {!slug && t('publishModal.empty')}
                    {slug && !check && t('publishModal.checking')}
                    {check?.available && t('publishModal.available')}
                    {check && !check.available && translateLiteral('server', check.message)}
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
                        {isPlanLimit && <> <Link to="/account?tab=plan">{t('publishModal.seePlans')}</Link></>}
                    </div>
                )}

                <div className="ed-modal-actions">
                    {publication.status && (
                        <button type="button" className="ed-button-secondary" onClick={unpublish} disabled={isBusy}>
                            {t('publishModal.unpublish')}
                        </button>
                    )}
                    <button type="button" className="ed-button-primary" onClick={publish} disabled={!canPublish} aria-busy={isBusy}>
                        {isBusy && <LoaderCircle size="1.2em" className="ed-spin" />}
                        {isBusy ? (publication.status ? t('publishModal.updating') : t('publishModal.publishing')) : publication.status ? t('update') : t('publish')}
                    </button>
                </div>
            </div>
        </div>
    );
}
