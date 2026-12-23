import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useLang } from '../../lang/lang';
import { SITE_HOST } from '../../site';
import { formatDate } from './format';

function UsageCard({ label, used, limit, hint }) {
    const { t } = useLang();
    const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
    return (
        <div className="card usage">
            <span className="muted">{label}</span>
            <p className="usage-value"><strong>{used}</strong> {t('account.pages.of', { limit })}</p>
            <div className="progress"><div style={{ width: `${percent}%` }}></div></div>
            {hint && <p className="muted">{hint}</p>}
        </div>
    );
}

export default function PagesTab({ usage }) {
    const { t } = useLang();
    const [pages, setPages] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let isCancelled = false;
        api.get('/pages/my-projects')
            .then((response) => { if (!isCancelled) setPages(response.data); })
            .catch((requestError) => { if (!isCancelled) setError(getErrorMessage(requestError)); });
        return () => { isCancelled = true; };
    }, []);

    async function deletePage(pageToDelete) {
        if (!window.confirm(t('account.pages.confirmDelete', { title: pageToDelete.title }))) {
            return;
        }
        try {
            await api.delete(`/pages/${pageToDelete.id}`);
            setPages((currentPages) => currentPages.filter((page) => page.id !== pageToDelete.id));
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        }
    }

    const publishedCount = pages ? pages.filter((page) => page.status).length : usage.published;
    const draftCount = pages ? pages.filter((page) => !page.status).length : usage.drafts;
    const expiringCount = pages ? pages.filter((page) => page.pending_deletion_at).length : 0;

    return (
        <section>
            <div className="section-head">
                <h2>{t('account.pages.title')}</h2>
                <Link to="/templates" className="btn">{t('account.pages.new')}</Link>
            </div>

            <div className="usage-grid">
                <UsageCard
                    label={t('account.pages.published')}
                    used={publishedCount}
                    limit={usage.publishedLimit}
                    hint={usage.publishedLimit === 0 ? t('account.pages.upgradeHint') : null}
                />
                <UsageCard label={t('account.pages.drafts')} used={draftCount} limit={usage.draftLimit} />
            </div>

            {error && <p className="message message-error">{error}</p>}
            {expiringCount > 0 && (
                <p className="message message-error">
                    {t('account.pages.expiring', { count: expiringCount })} <Link to="/account?tab=plan">{t('account.pages.changePlan')}</Link>
                </p>
            )}
            {!error && pages === null && <p>{t('loading')}</p>}
            {pages && pages.length === 0 && (
                <div className="card">
                    <h3>{t('account.pages.emptyTitle')}</h3>
                    <p className="muted">{t('account.pages.emptyText')}</p>
                </div>
            )}

            {pages && pages.length > 0 && (
                <ul className="page-list">
                    {pages.map((page) => (
                        <li key={page.id} className="card page-row">
                            {page.templates?.thumbnail_url && (
                                <img src={page.templates.thumbnail_url} alt="" width="96" height="60" />
                            )}
                            <div className="page-row-main">
                                <strong>{page.title}</strong>
                                <span className="muted">{page.slug ? `${SITE_HOST}/${page.slug}` : t('account.pages.noAddress')}</span>
                            </div>
                            {page.pending_deletion_at ? (
                                <span className="badge badge-danger">{t('account.pages.deletedOn', { date: formatDate(page.pending_deletion_at) })}</span>
                            ) : (
                                <span className={page.status ? 'badge badge-live' : 'badge'}>
                                    {page.status ? t('account.pages.statusPublished') : t('account.pages.statusDraft')}
                                </span>
                            )}
                            <span className="muted">{t('account.pages.updated', { date: formatDate(page.updated_at) })}</span>
                            <div className="page-row-actions">
                                <Link to={`/editor/${page.id}`} className="btn btn-outline btn-small">{t('account.pages.edit')}</Link>
                                <button type="button" className="btn btn-danger btn-small" onClick={() => deletePage(page)}>
                                    {t('account.pages.delete')}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
