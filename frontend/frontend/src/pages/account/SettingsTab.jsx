import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { translateLiteral } from '../../i18n';
import { useAuth } from '../../context/AuthContext';

function Field({ id, label, ...inputProps }) {
    return (
        <div className="acc-field">
            <label htmlFor={id}>{label}</label>
            <input id={id} {...inputProps} />
        </div>
    );
}

function FormMessage({ status }) {
    if (!status) return null;
    return (
        <div className={`acc-message acc-message-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
            {status.text}
        </div>
    );
}

function useSubmit() {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(null);

    const run = async (request, successText) => {
        setStatus(null);
        setIsLoading(true);
        try {
            const response = await request();
            setStatus({ type: 'success', text: successText || translateLiteral('server', response.data.message) });
            return response;
        } catch (err) {
            setStatus({ type: 'error', text: getErrorMessage(err) });
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    return { isLoading, status, setStatus, run };
}

function ProfileForm({ user, onUserUpdated }) {
    const { t } = useTranslation('account');
    const [name, setName] = useState(user.name);
    const [surname, setSurname] = useState(user.surname);
    const { isLoading, status, run } = useSubmit();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const response = await run(() => api.patch('/account/profile', { name, surname }), t('settings.profile.saved'));
        if (response) onUserUpdated(response.data.user);
    };

    return (
        <form className="acc-card acc-form" onSubmit={handleSubmit}>
            <div className="acc-form-head">
                <h3>{t('settings.profile.title')}</h3>
                <p className="acc-subtle">{t('settings.profile.lead')}</p>
            </div>
            <div className="acc-row">
                <Field id="acc-name" label={t('settings.profile.name')} value={name} required maxLength={100}
                    autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
                <Field id="acc-surname" label={t('settings.profile.surname')} value={surname} required maxLength={100}
                    autoComplete="family-name" onChange={(e) => setSurname(e.target.value)} />
            </div>
            <FormMessage status={status} />
            <div className="acc-form-foot">
                <button type="submit" className="acc-btn acc-btn-primary" disabled={isLoading}>
                    {isLoading ? t('settings.saving') : t('settings.profile.submit')}
                </button>
            </div>
        </form>
    );
}

function EmailForm({ user, onUserUpdated }) {
    const { t } = useTranslation('account');
    const [newEmail, setNewEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const { isLoading, status, run } = useSubmit();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const response = await run(() => api.patch('/account/email', { newEmail, currentPassword }), t('settings.email.saved'));
        if (response) {
            onUserUpdated(response.data.user);
            setNewEmail('');
            setCurrentPassword('');
        }
    };

    return (
        <form className="acc-card acc-form" onSubmit={handleSubmit}>
            <div className="acc-form-head">
                <h3>{t('settings.email.title')}</h3>
                <p className="acc-subtle">
                    <Trans t={t} i18nKey="settings.email.lead" values={{ email: user.email }} components={{ strong: <strong /> }} />
                </p>
            </div>
            <div className="acc-row">
                <Field id="acc-new-email" label={t('settings.email.new')} type="email" required value={newEmail}
                    placeholder={t('auth.emailPlaceholder', { ns: 'common' })} autoComplete="email" onChange={(e) => setNewEmail(e.target.value)} />
                <Field id="acc-email-password" label={t('settings.currentPassword')} type="password" required value={currentPassword}
                    autoComplete="current-password" onChange={(e) => setCurrentPassword(e.target.value)} />
            </div>
            <FormMessage status={status} />
            <div className="acc-form-foot">
                <button type="submit" className="acc-btn acc-btn-primary" disabled={isLoading}>
                    {isLoading ? t('settings.saving') : t('settings.email.submit')}
                </button>
            </div>
        </form>
    );
}

function PasswordForm() {
    const { t } = useTranslation('account');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { isLoading, status, setStatus, run } = useSubmit();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setStatus({ type: 'error', text: t('settings.password.mismatch') });
            return;
        }
        const response = await run(() => api.patch('/account/password', { currentPassword, newPassword }));
        if (response) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
    };

    return (
        <form className="acc-card acc-form" onSubmit={handleSubmit}>
            <div className="acc-form-head">
                <h3>{t('settings.password.title')}</h3>
                <p className="acc-subtle">{t('settings.password.lead')}</p>
            </div>
            <Field id="acc-current-password" label={t('settings.currentPassword')} type="password" required
                value={currentPassword} autoComplete="current-password"
                onChange={(e) => setCurrentPassword(e.target.value)} />
            <div className="acc-row">
                <Field id="acc-new-password" label={t('settings.password.new')} type="password" required minLength={8} maxLength={72}
                    value={newPassword} autoComplete="new-password" placeholder={t('auth.newPasswordPlaceholder', { ns: 'common' })}
                    onChange={(e) => setNewPassword(e.target.value)} />
                <Field id="acc-confirm-password" label={t('settings.password.repeat')} type="password" required
                    value={confirmPassword} autoComplete="new-password"
                    onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <FormMessage status={status} />
            <div className="acc-form-foot">
                <button type="submit" className="acc-btn acc-btn-primary" disabled={isLoading}>
                    {isLoading ? t('settings.saving') : t('settings.password.submit')}
                </button>
            </div>
        </form>
    );
}

function DeleteAccount() {
    const { t } = useTranslation('account');
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmed, setConfirmed] = useState(false);
    const { isLoading, status, run } = useSubmit();

    const handleDelete = async (e) => {
        e.preventDefault();
        const response = await run(() => api.delete('/account', { data: { password } }));
        if (response) {
            await logout();
            navigate('/', { replace: true });
        }
    };

    return (
        <div className="acc-card acc-danger">
            <div className="acc-form-head">
                <h3>{t('settings.delete.title')}</h3>
                <p className="acc-subtle">{t('settings.delete.lead')}</p>
            </div>

            {!isOpen && (
                <div className="acc-form-foot">
                    <button type="button" className="acc-btn acc-btn-danger-outline" onClick={() => setIsOpen(true)}>
                        {t('settings.delete.open')}
                    </button>
                </div>
            )}

            {isOpen && (
                <form className="acc-form acc-danger-confirm" onSubmit={handleDelete}>
                    <Field id="acc-delete-password" label={t('settings.delete.password')} type="password" required
                        value={password} autoComplete="current-password"
                        onChange={(e) => setPassword(e.target.value)} />
                    <label className="acc-check">
                        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                        {t('settings.delete.confirm')}
                    </label>
                    <FormMessage status={status} />
                    <div className="acc-form-foot">
                        <button type="button" className="acc-btn acc-btn-secondary" onClick={() => setIsOpen(false)}>
                            {t('settings.delete.cancel')}
                        </button>
                        <button type="submit" className="acc-btn acc-btn-danger" disabled={!confirmed || isLoading}>
                            {isLoading ? t('settings.delete.deleting') : t('settings.delete.submit')}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default function SettingsTab({ user, onUserUpdated }) {
    const { t } = useTranslation('account');
    return (
        <div className="acc-stack">
            <div className="acc-section-head">
                <h2>{t('settings.title')}</h2>
                <p className="acc-subtle">{t('settings.lead')}</p>
            </div>
            <ProfileForm user={user} onUserUpdated={onUserUpdated} />
            <EmailForm user={user} onUserUpdated={onUserUpdated} />
            <PasswordForm />
            <DeleteAccount />
        </div>
    );
}
