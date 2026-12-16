import styles from './CropMarks.module.css';

// Printer's crop marks: short lines that continue the trim edges outside the
// sheet. They frame the live demo as "the page being made".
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
