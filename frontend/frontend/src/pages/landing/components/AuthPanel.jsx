import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import api from '../../../api/client';
import { getErrorMessage } from '../../../api/errors';
import { useAuth } from '../../../context/AuthContext';
import ShaderGlow from './ShaderGlow';
import Logo from './Logo';
import '../landing.css';
import './auth.css';
import { Eye, EyeOff, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const addresses = ['bistro-pod-lipa', 'studio-fryzur-lena', 'jan-kowalski', 'anna-i-michal'];
const CLOSE_MS = 220;

function Field({ id, label, inputRef, ...props }) {
    return (
        <div className="lp-auth-field">
            <label htmlFor={id}>{label}</label>
            <div className="lp-auth-input">
                <input id={id} ref={inputRef} {...props} />
            </div>
        </div>
    );
}

function PasswordField({ id, label, ...props }) {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    return (
        <div className="lp-auth-field">
            <label htmlFor={id}>{label}</label>
            <div className="lp-auth-input">
                <input id={id} className="has-toggle" type={visible ? 'text' : 'password'} {...props} />
                <button
                    type="button"
                    className="lp-auth-eye"
                    aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
                    onClick={() => setVisible(!visible)}
                >
                    {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
        </div>
    );
}

export default function AuthPanel({ mode, onModeChange, onClose, onSuccess }) {
    const { t } = useTranslation();
    const { login } = useAuth();
    const isLogin = mode === 'login';
    const [form, setForm] = useState({ name: '', surname: '', email: '', password: '', rememberMe: false });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [address, setAddress] = useState(0);
    const [closing, setClosing] = useState(false);
    const firstFieldRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    const requestClose = useCallback(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            onCloseRef.current();
            return;
        }
        setClosing(true);
    }, []);

    useEffect(() => {
        if (!closing) {
            return undefined;
        }
        const timer = setTimeout(() => onCloseRef.current(), CLOSE_MS);
        return () => clearTimeout(timer);
    }, [closing]);

    useEffect(() => {
        const html = document.documentElement;
        const previous = html.style.overflow;
        html.style.overflow = 'hidden';
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                requestClose();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            html.style.overflow = previous;
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [requestClose]);

    useEffect(() => {
        firstFieldRef.current?.focus();
    }, [mode]);

    useEffect(() => {
        const timer = setInterval(() => setAddress((current) => (current + 1) % addresses.length), 2600);
        return () => clearInterval(timer);
    }, []);

    function update(field) {
        return (event) => {
            const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
            setForm((current) => ({ ...current, [field]: value }));
        };
    }

    function switchMode(next) {
        setError('');
        onModeChange(next);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = isLogin
                ? await api.post('/auth/login', { email: form.email, password: form.password, rememberMe: form.rememberMe })
                : await api.post('/auth/register', { name: form.name, surname: form.surname, email: form.email, password: form.password });
            login(response.data.user);
            if (onSuccess) {
                onSuccess(response.data.user);
            } else {
                onClose();
            }
        } catch (err) {
            setError(getErrorMessage(err, isLogin ? t('auth.loginFailed') : t('auth.registerFailed')));
        } finally {
            setLoading(false);
        }
    }

    return createPortal(
        <div
            className={closing ? 'lp-shell lp-auth is-closing' : 'lp-shell lp-auth'}
            data-lenis-prevent
            onPointerDown={(event) => {
                if (event.target === event.currentTarget) {
                    requestClose();
                }
            }}
        >
            <div className="lp-auth-panel" role="dialog" aria-modal="true" aria-labelledby="auth-title">
                <aside className="lp-auth-visual">
                    <ShaderGlow className="lp-auth-glow" tokens="auth" origin="corner" />
                    <Logo className="lp-auth-logo" inverted />
                    <div className="lp-auth-statement">
                        <p className="lp-auth-quote">{t('auth.quote')}</p>
                        <span className="lp-auth-address">
                            <i className="lp-auth-dot" />
                            pg-craft.com/
                            <span key={address} className="lp-auth-slug">{addresses[address]}</span>
                        </span>
                    </div>
                </aside>

                <div className="lp-auth-main">
                    <button type="button" className="lp-auth-close" aria-label={t('close')} onClick={requestClose}>
                        <X size={18} />
                    </button>
                    <div className="lp-auth-switch" data-mode={mode}>
                        <span className="lp-auth-switch-pill" aria-hidden="true" />
                        <button type="button" aria-pressed={isLogin} onClick={() => switchMode('login')}>{t('auth.logIn')}</button>
                        <button type="button" aria-pressed={!isLogin} onClick={() => switchMode('register')}>{t('auth.createAccount')}</button>
                    </div>

                    <div key={mode} className="lp-auth-body">
                        <h2 id="auth-title" className="lp-auth-title">{isLogin ? t('auth.loginTitle') : t('auth.registerTitle')}</h2>
                        <p className="lp-auth-subtitle">
                            {isLogin ? t('auth.loginSubtitle') : t('auth.registerSubtitle')}
                        </p>

                        <form className="lp-auth-form" onSubmit={handleSubmit}>
                            {!isLogin && (
                                <div className="lp-auth-row">
                                    <Field id="auth-name" label={t('auth.name')} inputRef={firstFieldRef} autoComplete="given-name" placeholder={t('auth.namePlaceholder')} required maxLength={100} value={form.name} onChange={update('name')} />
                                    <Field id="auth-surname" label={t('auth.surname')} autoComplete="family-name" placeholder={t('auth.surnamePlaceholder')} required maxLength={100} value={form.surname} onChange={update('surname')} />
                                </div>
                            )}
                            <Field
                                id="auth-email"
                                label={t('auth.email')}
                                type="email"
                                inputRef={isLogin ? firstFieldRef : undefined}
                                autoComplete="email"
                                placeholder={t('auth.emailPlaceholder')}
                                required
                                value={form.email}
                                onChange={update('email')}
                            />
                            <PasswordField
                                id="auth-password"
                                label={t('auth.password')}
                                autoComplete={isLogin ? 'current-password' : 'new-password'}
                                placeholder={isLogin ? t('auth.passwordPlaceholder') : t('auth.newPasswordPlaceholder')}
                                required
                                minLength={isLogin ? undefined : 8}
                                maxLength={72}
                                value={form.password}
                                onChange={update('password')}
                            />
                            {isLogin && (
                                <label className="lp-auth-check">
                                    <input type="checkbox" checked={form.rememberMe} onChange={update('rememberMe')} />
                                    {t('auth.remember')}
                                </label>
                            )}
                            {error && <p className="lp-auth-error" role="alert">{error}</p>}
                            <button type="submit" className="lp-auth-submit" disabled={loading}>
                                {loading ? (isLogin ? t('auth.loggingIn') : t('auth.creating')) : (isLogin ? t('auth.logIn') : t('auth.createAccount'))}
                            </button>
                            {!isLogin && <p className="lp-auth-legal">{t('auth.legal')}</p>}
                        </form>

                        <p className="lp-auth-alt">
                            {isLogin ? t('auth.newHere') : t('auth.haveAccount')}
                            <button type="button" onClick={() => switchMode(isLogin ? 'register' : 'login')}>
                                {isLogin ? t('auth.createOne') : t('auth.logIn')}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
