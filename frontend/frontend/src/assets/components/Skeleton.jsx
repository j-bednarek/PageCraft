import './loading.css';

export function Skeleton({ width, height, round = false, line = false, index = 0, className = '' }) {
    const classes = ['sk', round && 'sk-round', line && 'sk-line', className].filter(Boolean).join(' ');
    return <span className={classes} style={{ width, height, '--sk-i': index }} aria-hidden="true" />;
}

export function LoadingStatus({ label, as: Tag = 'div', className = '', children }) {
    return (
        <Tag className={className} role="status" aria-busy="true">
            <span className="sk-sr">{label}</span>
            {children}
        </Tag>
    );
}
