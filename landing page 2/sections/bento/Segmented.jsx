import { useRef } from 'react';
import { motion } from 'motion/react';
import { SPRING_SNAPPY } from '../../lib/motion';
import styles from './Bento.module.css';

const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// A radio group drawn as a segmented control. The pill glides to the chosen
// option through a shared layoutId.
export default function Segmented({ label, options, value, onChange, layoutId }) {
    const refs = useRef([]);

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
        <div className={styles.segmented} role="radiogroup" aria-label={label}>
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
                        {checked && <motion.span layoutId={layoutId} className={styles.segmentPill} transition={SPRING_SNAPPY} />}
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
