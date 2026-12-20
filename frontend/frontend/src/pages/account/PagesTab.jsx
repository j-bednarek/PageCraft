import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { formatDate } from './format';
import FadeImage from '../../assets/components/FadeImage';
import { LoadingStatus, Skeleton } from '../../assets/components/Skeleton';
import { SITE_HOST } from '../../site';
import { File, FileText } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';

function PagesSkeleton() {
    const { t } = useTranslation('account');
    return (
        <LoadingStatus label={t('pages.loading')} className="acc-card acc-list">
            {[0, 1, 2].map((row) => (
                <div className="acc-list-row" key={row}>
                    <Skeleton width={64} height={44} index={row} />
                    <div className="acc-list-main">
                        <Skeleton width="min(180px, 40vw)" line index={row} />
                        <Skeleton width="min(140px, 30vw)" line index={row} />
                    </div>
                    <Skeleton width={78} height={24} round index={row} />
                    <Skeleton width={110} line index={row} className="acc-list-date" />
                    <div className="acc-row-actions">
                        <Skeleton width={52} height={36} round index={row} />
                        <Skeleton width={64} height={36} round index={row} />
                    </div>
                </div>
            ))}
        </LoadingStatus>
    );
}

function UsageCard({ label, used, limit, hint }) {
    const { t } = useTranslation('account');
    const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
    const isFull = limit > 0 && used >= limit;
    return (
        <div className="acc-card acc-usage">
            <span className="acc-label">{label}</span>
            <div className="acc-usage-value">
                <strong>{used}</strong> <span>{t('pages.of', { limit })}</span>
            </div>
            <div className="acc-progress" aria-hidden="true">
                <div className={isFull ? 'acc-progress-fill is-full' : 'acc-progress-fill'} style={{ width: `${percent}%` }}></div>
            </div>
            {hint && <span className="acc-hint">{hint}</span>}
        </div>
    );
}

export default function PagesTab({ usage }) {
    const { t } = useTranslation('account');
    const [pages, setPages] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;
        api.get('/pages/my-projects')
            .then((response) => { if (!ignore) setPages(response.data); })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, []);

    async function deletePage(page) {
        if (!window.confirm(t('pages.confirmDelete', { title: page.title }))) {
            return;
        }
        try {
            await api.delete(`/pages/${page.id}`);
            setPages((current) => current.filter((p) => p.id !== page.id));
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    const published = pages ? pages.filter((p) => p.status).length : usage.published;
    const drafts = pages ? pages.filter((p) => !p.status).length : usage.drafts;
    const expiring = pages ? pages.filter((p) => p.pending_deletion_at) : [];

    return (
        <div className="acc-stack">
            <div className="acc-section-head acc-section-head-row">
                <div>
                    <h2>{t('pages.title')}</h2>
                    <p className="acc-subtle">{t('pages.lead')}</p>
                </div>
                <Link to="/templates" className="acc-btn acc-btn-primary">{t('pages.new')}</Link>
            </div>

            <div className="acc-usage-grid">
                <UsageCard
                    label={t('pages.published')}
                    used={published}
                    limit={usage.publishedLimit}
                    hint={usage.publishedLimit === 0 ? t('pages.upgradeHint') : null}
                />
                <UsageCard label={t('pages.drafts')} used={drafts} limit={usage.draftLimit} />
            </div>

            {error && <div className="acc-message acc-message-error">{error}</div>}
            {expiring.length > 0 && (
                <div className="acc-message acc-message-error">
                    <Trans t={t} i18nKey="pages.expiring" count={expiring.length} components={{ plan: <Link to="/account?tab=plan" /> }} />
                </div>
            )}
            {!error && pages === null && <PagesSkeleton />}

            {pages && pages.length === 0 && (
                <div className="acc-card acc-empty">
                    <div className="acc-empty-icon">
                        <FileText size="1.2em" />
                    </div>
                    <h3>{t('pages.emptyTitle')}</h3>
                    <p className="acc-subtle">{t('pages.emptyText')}</p>
                    <div className="acc-actions">
                        <Link to="/templates" className="acc-btn acc-btn-primary">{t('pages.browse')}</Link>
                    </div>
                </div>
            )}

            {pages && pages.length > 0 && (
                <div className="acc-card acc-list">
                    {pages.map((page) => (
                        <div className="acc-list-row" key={page.id}>
                            <div className="acc-thumb sk-host" aria-hidden="true">
                                {page.templates?.thumbnail_url
                                    ? <FadeImage src={page.templates.thumbnail_url} alt="" width="64" height="44" />
                                    : <File size="1.2em" />}
                            </div>
                            <div className="acc-list-main">
                                <strong>{page.title}</strong>
                                <span className="acc-address">
                                    {page.slug ? `${SITE_HOST}/${page.slug}` : t('pages.noAddress')}
                                </span>
                            </div>
                            {page.pending_deletion_at ? (
                                <span className="acc-pill acc-pill-danger">
                                    {t('pages.deletedOn', { date: formatDate(page.pending_deletion_at) })}
                                </span>
                            ) : (
                                <span className={page.status ? 'acc-pill acc-pill-live' : 'acc-pill'}>
                                    {page.status ? t('pages.statusPublished') : t('pages.statusDraft')}
                                </span>
                            )}
                            <span className="acc-list-date">
                                {t('pages.updated', { date: formatDate(page.updated_at) })}
                            </span>
                            <div className="acc-row-actions">
                                <Link to={`/editor/${page.id}`} className="acc-btn acc-btn-secondary">{t('pages.edit')}</Link>
                                <button type="button" className="acc-btn acc-btn-quiet-danger" onClick={() => deletePage(page)}>
                                    {t('pages.delete')}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
