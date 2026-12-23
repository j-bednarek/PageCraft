import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../lang/lang';
import './auth.css';

function getSafeRedirectPath(path) {
    return path && path.startsWith('/') && !path.startsWith('//') ? path : null;
}

export default function AuthPage({ mode }) {
    const isLogin = mode === 'login';
    const { user, login } = useAuth();
    const { t } = useLang();
    const [searchParams] = useSearchParams();
    const [form, setForm] = useState({ name: '', surname: '', email: '', password: '', rememberMe: false });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const redirectPath = getSafeRedirectPath(searchParams.get('next'));
    const destination = redirectPath ?? (isLogin ? '/account' : '/templates');
    const redirectQuery = redirectPath ? `?next=${encodeURIComponent(redirectPath)}` : '';

    if (user) {
        return <Navigate to={destination} replace />;
    }

    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const response = isLogin
                ? await api.post('/auth/login', { email: form.email, password: form.password, rememberMe: form.rememberMe })
                : await api.post('/auth/register', { name: form.name, surname: form.surname, email: form.email, password: form.password });
            login(response.data.user);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
            setIsLoading(false);
        }
    }

    return (
        <div className="page auth">
            <div className="auth-card">
                <img src="/logo.svg" alt="" className="auth-logo" />
                <h1>{isLogin ? t('auth.loginTitle') : t('auth.registerTitle')}</h1>
                <p className="auth-subtitle">{isLogin ? t('auth.loginText') : t('auth.registerText')}</p>
                <form className="form" onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="form-row">
                            <label>
                                {t('auth.name')}
                                <input name="name" value={form.name} onChange={handleChange} required maxLength={100} autoComplete="given-name" />
                            </label>
                            <label>
                                {t('auth.surname')}
                                <input name="surname" value={form.surname} onChange={handleChange} required maxLength={100} autoComplete="family-name" />
                            </label>
                        </div>
                    )}
                    <label>
                        {t('auth.email')}
                        <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
                    </label>
                    <label>
                        {t('auth.password')}
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            minLength={isLogin ? undefined : 8}
                            autoComplete={isLogin ? 'current-password' : 'new-password'}
                        />
                    </label>
                    {isLogin && (
                        <label className="checkbox">
                            <input type="checkbox" name="rememberMe" checked={form.rememberMe} onChange={handleChange} />
                            {t('auth.remember')}
                        </label>
                    )}
                    {error && <p className="message message-error">{error}</p>}
                    <button type="submit" className="btn auth-submit" disabled={isLoading}>
                        {isLogin ? t('auth.logIn') : t('auth.createAccount')}
                    </button>
                </form>
                <p className="auth-switch">
                    {isLogin ? t('auth.newHere') : t('auth.haveAccount')}{' '}
                    <Link to={`/${isLogin ? 'register' : 'login'}${redirectQuery}`}>
                        {isLogin ? t('auth.createAccount') : t('auth.logIn')}
                    </Link>
                </p>
            </div>
        </div>
    );
}
