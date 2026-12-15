import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';

const SAVE_DELAY = 1000;

export default function useAutosave(initialPageId, data, createPage) {
    const json = JSON.stringify(data);
    const [pageId, setPageId] = useState(initialPageId);
    const [savedJson, setSavedJson] = useState(json);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const pageIdRef = useRef(initialPageId);
    const latestRef = useRef(json);
    const creatingRef = useRef(null);
    const pendingRef = useRef(null);

    const isDirty = json !== savedJson;

    useLayoutEffect(() => {
        latestRef.current = json;
    }, [json]);

    const ensurePageId = useCallback(() => {
        if (pageIdRef.current) {
            return Promise.resolve(pageIdRef.current);
        }
        if (!creatingRef.current) {
            const sent = latestRef.current;
            creatingRef.current = createPage(JSON.parse(sent))
                .then((id) => {
                    pageIdRef.current = id;
                    setPageId(id);
                    setSavedJson(sent);
                    setError('');
                    return id;
                })
                .catch((err) => {
                    setError(getErrorMessage(err));
                    throw err;
                })
                .finally(() => {
                    creatingRef.current = null;
                });
        }
        return creatingRef.current;
    }, [createPage]);

    useEffect(() => {
        if (!isDirty) {
            pendingRef.current = null;
            return;
        }
        pendingRef.current = json;

        const timer = setTimeout(async () => {
            setIsSaving(true);
            try {
                if (pageIdRef.current) {
                    await api.patch(`/pages/${pageIdRef.current}`, JSON.parse(json));
                    setSavedJson(json);
                } else {
                    await ensurePageId();
                }
                setError('');
            } catch (err) {
                setError(getErrorMessage(err));
            } finally {
                setIsSaving(false);
            }
        }, SAVE_DELAY);

        return () => clearTimeout(timer);
    }, [json, isDirty, ensurePageId]);

    useEffect(() => {
        return () => {
            const pending = pendingRef.current;
            if (!pending) {
                return;
            }
            if (pageIdRef.current) {
                api.patch(`/pages/${pageIdRef.current}`, JSON.parse(pending)).catch(() => {});
            } else if (!creatingRef.current) {
                createPage(JSON.parse(pending)).catch(() => {});
            }
        };
    }, [createPage]);

    useEffect(() => {
        if (!isDirty) return;

        function warnBeforeLeaving(event) {
            event.preventDefault();
            event.returnValue = '';
        }

        window.addEventListener('beforeunload', warnBeforeLeaving);
        return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
    }, [isDirty]);

    let status = 'saved';
    if (error) {
        status = 'error';
    } else if (isSaving) {
        status = 'saving';
    } else if (isDirty) {
        status = 'unsaved';
    } else if (!pageId) {
        status = 'preview';
    }

    return { status, pageId, error, ensurePageId };
}
