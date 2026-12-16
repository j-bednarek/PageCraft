// One motion vocabulary for the whole landing.
export const EASE_OUT = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT = [0.76, 0, 0.24, 1];

export const SPRING_SOFT = { type: 'spring', stiffness: 170, damping: 24, mass: 0.9 };
export const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 34 };
export const SPRING_BOUNCY = { type: 'spring', stiffness: 300, damping: 18, mass: 0.8 };

// Writes the pointer position relative to the element into --mx / --my,
// which the spotlight borders and glows read in CSS.
export function trackPointer(event) {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    element.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
    element.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
}
