import styles from './CropMarks.module.css';

export default function CropMarks({ className = '' }) {
    return (
        <span className={`${styles.marks} ${className}`.trim()} aria-hidden="true">
            <i className={styles.tl} />
            <i className={styles.tr} />
            <i className={styles.bl} />
            <i className={styles.br} />
        </span>
    );
}
