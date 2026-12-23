import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';

const SAVE_DELAY_MS = 1000;

export default function useAutosave(initialPageId, data, createPage) {
    const dataJson = JSON.stringify(data);
    const [pageId, setPageId] = useState(initialPageId);
    const [savedJson, setSavedJson] = useState(dataJson);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const pageIdRef = useRef(initialPageId);
    const latestJsonRef = useRef(dataJson);
    const creatingPageRef = useRef(null);
    const unsavedJsonRef = useRef(null);

    const hasUnsavedChanges = dataJson !== savedJson;

    useLayoutEffect(() => {
        latestJsonRef.current = dataJson;
    }, [dataJson]);

    const ensurePageId = useCallback(() => {
        if (pageIdRef.current) {
            return Promise.resolve(pageIdRef.current);
        }
        if (!creatingPageRef.current) {
            const sentJson = latestJsonRef.current;
            creatingPageRef.current = createPage(JSON.parse(sentJson))
                .then((newPageId) => {
                    pageIdRef.current = newPageId;
                    setPageId(newPageId);
                    setSavedJson(sentJson);
                    setError('');
                    return newPageId;
                })
                .catch((requestError) => {
                    setError(getErrorMessage(requestError));
                    throw requestError;
                })
                .finally(() => {
                    creatingPageRef.current = null;
                });
        }
        return creatingPageRef.current;
    }, [createPage]);

    useEffect(() => {
        if (!hasUnsavedChanges) {
            unsavedJsonRef.current = null;
            return;
        }
        unsavedJsonRef.current = dataJson;

        const timer = setTimeout(async () => {
            setIsSaving(true);
            try {
                if (pageIdRef.current) {
                    await api.patch(`/pages/${pageIdRef.current}`, JSON.parse(dataJson));
                    setSavedJson(dataJson);
                } else {
                    await ensurePageId();
                }
                setError('');
            } catch (requestError) {
                setError(getErrorMessage(requestError));
            } finally {
                setIsSaving(false);
            }
        }, SAVE_DELAY_MS);

        return () => clearTimeout(timer);
    }, [dataJson, hasUnsavedChanges, ensurePageId]);

    useEffect(() => {
        return () => {
            const unsavedJson = unsavedJsonRef.current;
            if (!unsavedJson) {
                return;
            }
            if (pageIdRef.current) {
                api.patch(`/pages/${pageIdRef.current}`, JSON.parse(unsavedJson)).catch(() => {});
            } else if (!creatingPageRef.current) {
                createPage(JSON.parse(unsavedJson)).catch(() => {});
            }
        };
    }, [createPage]);

    useEffect(() => {
        if (!hasUnsavedChanges) return;

        function warnBeforeLeaving(event) {
            event.preventDefault();
            event.returnValue = '';
        }

        window.addEventListener('beforeunload', warnBeforeLeaving);
        return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
    }, [hasUnsavedChanges]);

    let status = 'saved';
    if (error) {
        status = 'error';
    } else if (isSaving) {
        status = 'saving';
    } else if (hasUnsavedChanges) {
        status = 'unsaved';
    } else if (!pageId) {
        status = 'preview';
    }

    return { status, pageId, error, ensurePageId };
}
