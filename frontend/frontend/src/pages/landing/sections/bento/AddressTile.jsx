import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import api from '../../../../api/client';
import { useAuth } from '../../../../context/AuthContext';
import Tile, { TileHead } from './Tile';
import { SITE_DOMAIN, slugProblem, tidySlug } from '../../lib/slug';
import styles from './Bento.module.css';

const CHECK_DELAY = 450;
const SUGGESTIONS = ['studio-fryzur-lena', 'anna-i-michal', 'admin'];

function describe({ slug, problem, signedIn, result }) {
    if (!slug) {
        return { tone: 'idle', key: 'empty' };
    }
    if (problem === 'format') {
        return { tone: 'error', key: 'format' };
    }
    if (problem === 'reserved') {
        return { tone: 'error', key: 'reserved' };
    }
    if (!signedIn || result?.guest) {
        return { tone: 'ok', key: 'formatOk' };
    }
    if (!result) {
        return { tone: 'busy', key: 'checking' };
    }
    if (result.failed) {
        return { tone: 'error', key: 'failed' };
    }
    return result.available ? { tone: 'ok', key: 'available' } : { tone: 'error', key: 'taken' };
}

export default function AddressTile({ compact = false }) {
    const { t } = useTranslation('landing');
    const { user } = useAuth();
    const [value, setValue] = useState('bistro-pod-lipa');
    const [result, setResult] = useState(null);
    const slug = value.replace(/-+$/, '');
    const problem = slug ? slugProblem(slug) : null;
    const shouldCheck = Boolean(user && slug && !problem);

    useEffect(() => {
        if (!shouldCheck) {
            return undefined;
        }
        let ignore = false;
        const timer = setTimeout(() => {
            api.get('/slugs/check', { params: { slug } })
                .then((response) => {
                    if (!ignore) {
                        setResult({ slug, available: Boolean(response.data.available) });
                    }
                })
                .catch((error) => {
                    if (!ignore) {
                        setResult(error.response?.status === 401 ? { slug, guest: true } : { slug, failed: true });
                    }
                });
        }, CHECK_DELAY);
        return () => {
            ignore = true;
            clearTimeout(timer);
        };
    }, [shouldCheck, slug]);

    const status = describe({ slug, problem, signedIn: Boolean(user), result: result?.slug === slug ? result : null });

    return (
        <Tile area="address" className={styles.address} labelledBy="bento-address">
            <TileHead id="bento-address" title={t('bento.address.title')}>
                {t('bento.address.text', { domain: SITE_DOMAIN })}
            </TileHead>

            <label className={styles.addressField} data-tone={status.tone}>
                <span className={styles.addressPrefix}>{SITE_DOMAIN}/</span>
                <input
                    className={styles.addressInput}
                    value={value}
                    maxLength={40}
                    spellCheck={false}
                    autoComplete="off"
                    aria-label={t('bento.address.label')}
                    aria-describedby="bento-address-status"
                    onChange={(event) => setValue(tidySlug(event.target.value))}
                />
            </label>

            <div id="bento-address-status" className={styles.addressStatus} data-tone={status.tone} aria-live="polite">
                <i aria-hidden="true" />
                <AnimatePresence mode="wait" initial={false}>
                    <m.span
                        key={status.key}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                    >
                        {t(`bento.address.status.${status.key}`)}
                    </m.span>
                </AnimatePresence>
            </div>

            {!compact && (
                <div className={styles.suggestions}>
                    <span className="lx-label">{t('bento.address.try')}</span>
                    {SUGGESTIONS.map((suggestion) => (
                        <button key={suggestion} type="button" className={styles.suggestion} onClick={() => setValue(suggestion)}>
                            {suggestion}
                        </button>
                    ))}
                </div>
            )}
        </Tile>
    );
}
