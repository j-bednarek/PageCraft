import { trackPointer } from '../../lib/motion';
import styles from './Bento.module.css';

export default function Tile({ area, className = '', labelledBy, children }) {
    return (
        <article
            className={`lx-spot ${styles.tile} ${className}`.trim()}
            style={{ gridArea: area }}
            aria-labelledby={labelledBy}
            onPointerMove={trackPointer}
        >
            {children}
        </article>
    );
}

export function TileHead({ id, title, children }) {
    return (
        <header className={styles.tileHead}>
            <h3 id={id} className={styles.tileTitle}>{title}</h3>
            {children && <p className={styles.tileText}>{children}</p>}
        </header>
    );
}
