import { useRef } from 'react';
import useIndicator from '../../lib/useIndicator';
import styles from './Bento.module.css';

const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// A radio group drawn as a segmented control. One pill glides to the chosen
// option (useIndicator writes its position, CSS animates it).
export default function Segmented({ label, options, value, onChange }) {
    const groupRef = useRef(null);
    const refs = useRef([]);
    useIndicator(groupRef, options.findIndex((option) => option.value === value), 'button');

    function onKeyDown(event, index) {
        if (!(event.key in ARROWS)) {
            return;
        }
        event.preventDefault();
        const next = (index + ARROWS[event.key] + options.length) % options.length;
        onChange(options[next].value);
        refs.current[next]?.focus();
    }

    return (
        <div ref={groupRef} className={styles.segmented} role="radiogroup" aria-label={label}>
            <span className={styles.segmentPill} aria-hidden="true" />
            {options.map((option, index) => {
                const checked = option.value === value;
                return (
                    <button
                        key={option.value}
                        ref={(node) => {
                            refs.current[index] = node;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        tabIndex={checked ? 0 : -1}
                        className={styles.segment}
                        onClick={() => onChange(option.value)}
                        onKeyDown={(event) => onKeyDown(event, index)}
                    >
                        <span className={styles.segmentLabel}>
                            {option.icon}
                            {option.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
