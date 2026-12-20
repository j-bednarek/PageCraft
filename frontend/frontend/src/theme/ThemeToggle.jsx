import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useTheme from './useTheme';

export default function ThemeToggle({ className = '' }) {
    const [theme, toggle] = useTheme();
    const { t } = useTranslation();
    const isDark = theme === 'dark';

    return (
        <button
            type="button"
            className={`theme-toggle ${className}`}
            onClick={toggle}
            aria-label={isDark ? t('theme.toLight') : t('theme.toDark')}
            title={isDark ? t('theme.light') : t('theme.dark')}
        >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
    );
}
