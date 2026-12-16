function Icon({ size, strokeWidth = 2, children }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export function CheckIcon({ size = 16 }) {
    return <Icon size={size} strokeWidth={2.2}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
}

export function CloseIcon({ size = 18 }) {
    return <Icon size={size}><path d="M6 6l12 12M18 6L6 18" /></Icon>;
}

export function EyeIcon({ size = 18 }) {
    return <Icon size={size}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Icon>;
}

export function EyeOffIcon({ size = 18 }) {
    return <Icon size={size}><path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Icon>;
}
