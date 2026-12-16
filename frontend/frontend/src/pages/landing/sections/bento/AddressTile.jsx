import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import api from '../../../../api/client';
import { useAuth } from '../../../../context/AuthContext';
import Tile, { TileHead } from './Tile';
import { SITE_DOMAIN, slugProblem, tidySlug } from '../../lib/slug';
import styles from './Bento.module.css';

const CHECK_DELAY = 450;
const SUGGESTIONS = ['studio-fryzur-lena', 'anna-i-michal', 'admin'];

// Guests get the same format rules as the API; signed-in visitors also get a
// real availability check, because /api/slugs/check needs a session.
function describe({ slug, problem, signedIn, result }) {
    if (!slug) {
        return { tone: 'idle', text: 'Type the address you would like.' };
    }
    if (problem === 'format') {
        return { tone: 'error', text: 'Use 3 to 40 characters: a–z, 0–9 and hyphens, not at the start or end.' };
    }
    if (problem === 'reserved') {
        return { tone: 'error', text: 'This one is reserved for PageCraft itself.' };
    }
    if (!signedIn || result?.guest) {
        return { tone: 'ok', text: 'The format works. We check that it is free when you publish.' };
    }
    if (!result) {
        return { tone: 'busy', text: 'Checking…' };
    }
    if (result.failed) {
        return { tone: 'error', text: 'Could not check the address right now.' };
    }
    return result.available
        ? { tone: 'ok', text: 'Available. Publish a page to claim it.' }
        : { tone: 'error', text: 'Someone already uses this address.' };
}

export default function AddressTile({ compact = false }) {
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
                        // 401: the session has expired, so answer as for a guest.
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
            <TileHead id="bento-address" title="Pick your address">
                Every page lives at {SITE_DOMAIN}/your-name. Try a name and see if it works.
            </TileHead>

            <label className={styles.addressField} data-tone={status.tone}>
                <span className={styles.addressPrefix}>{SITE_DOMAIN}/</span>
                <input
                    className={styles.addressInput}
                    value={value}
                    maxLength={40}
                    spellCheck={false}
                    autoComplete="off"
                    aria-label="Page address"
                    aria-describedby="bento-address-status"
                    onChange={(event) => setValue(tidySlug(event.target.value))}
                />
            </label>

            <div id="bento-address-status" className={styles.addressStatus} data-tone={status.tone} aria-live="polite">
                <i aria-hidden="true" />
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                        key={status.text}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                    >
                        {status.text}
                    </motion.span>
                </AnimatePresence>
            </div>

            {!compact && (
                <div className={styles.suggestions}>
                    <span className="lx-label">Try</span>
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
