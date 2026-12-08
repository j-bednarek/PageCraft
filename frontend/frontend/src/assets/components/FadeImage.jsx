import { useCallback, useState } from 'react';
import './loading.css';

export default function FadeImage({ className = '', onLoad, ...props }) {
    const [loaded, setLoaded] = useState(false);

    const checkCached = useCallback((image) => {
        if (image?.complete && image.naturalWidth > 0) {
            setLoaded(true);
        }
    }, []);

    function handleLoad(event) {
        setLoaded(true);
        onLoad?.(event);
    }

    return (
        <img
            ref={checkCached}
            loading="lazy"
            decoding="async"
            {...props}
            className={`fade-img${loaded ? ' is-loaded' : ''} ${className}`}
            onLoad={handleLoad}
            onError={() => setLoaded(true)}
        />
    );
}
