import { useEffect, useRef, useState } from 'react';

function sharedPrefix(a, b) {
    let index = 0;
    while (index < a.length && index < b.length && a[index] === b[index]) {
        index += 1;
    }
    return index;
}

// Moves from the current text to the target like someone editing an address
// bar: deletes back to the shared prefix, then types the rest.
export default function useTypedText(target, { speed = 24, instant = false } = {}) {
    const [text, setText] = useState(target);
    const textRef = useRef(target);

    useEffect(() => {
        const timer = setInterval(() => {
            const current = textRef.current;
            if (current === target) {
                clearInterval(timer);
                return;
            }
            let next;
            if (instant) {
                next = target;
            } else {
                const common = sharedPrefix(current, target);
                next = current.length > common ? current.slice(0, -1) : target.slice(0, current.length + 1);
            }
            textRef.current = next;
            setText(next);
        }, instant ? 0 : speed);
        return () => clearInterval(timer);
    }, [target, speed, instant]);

    return text;
}
