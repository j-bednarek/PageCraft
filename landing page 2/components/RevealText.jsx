import { Fragment, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { EASE_OUT } from '../lib/motion';
import styles from './RevealText.module.css';

// Masked word reveal: every word rises from behind its own clipping box.
// Screen readers get the plain sentence; the animated words are hidden from them.
export default function RevealText({
    as: Tag = 'h2',
    text,
    className = '',
    id,
    trigger = 'view',
    delay = 0,
    stagger = 0.055,
    duration = 0.95,
}) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
    const show = trigger === 'mount' || inView;
    const words = text.split(' ');

    return (
        <Tag ref={ref} id={id} className={className}>
            <span className="lx-sr">{text}</span>
            <span aria-hidden="true">
                {words.map((word, index) => (
                    <Fragment key={`${word}-${index}`}>
                        <span className={styles.mask}>
                            <motion.span
                                className={styles.word}
                                initial={{ y: '118%' }}
                                animate={{ y: show ? '0%' : '118%' }}
                                transition={{ duration, ease: EASE_OUT, delay: delay + index * stagger }}
                            >
                                {word}
                            </motion.span>
                        </span>
                        {index < words.length - 1 && ' '}
                    </Fragment>
                ))}
            </span>
        </Tag>
    );
}
