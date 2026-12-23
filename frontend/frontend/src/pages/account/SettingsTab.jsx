import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../lang/lang';

function FormMessage({ status }) {
    if (!status) return null;
    return <p className={`message message-${status.type}`}>{status.text}</p>;
}

function useFormSubmit() {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(null);

    async function submit(sendRequest, successText) {
        setStatus(null);
        setIsLoading(true);
        try {
            const response = await sendRequest();
            setStatus({ type: 'success', text: successText || response.data.message });
            return response;
        } catch (requestError) {
            setStatus({ type: 'error', text: getErrorMessage(requestError) });
            return null;
        } finally {
            setIsLoading(false);
        }
    }

    return { isLoading, status, setStatus, submit };
}

function ProfileForm({ user, onUserUpdated }) {
    const { t } = useLang();
    const [name, setName] = useState(user.name);
    const [surname, setSurname] = useState(user.surname);
    const { isLoading, status, submit } = useFormSubmit();

    async function handleSubmit(event) {
        event.preventDefault();
        const response = await submit(() => api.patch('/account/profile', { name, surname }), t('account.settings.profile.saved'));
        if (response) onUserUpdated(response.data.user);
    }

    return (
        <form className="card form" onSubmit={handleSubmit}>
            <h3>{t('account.settings.profile.title')}</h3>
            <div className="form-row">
                <label>
                    {t('auth.name')}
                    <input value={name} required maxLength={100} autoComplete="given-name" onChange={(event) => setName(event.target.value)} />
                </label>
                <label>
                    {t('auth.surname')}
                    <input value={surname} required maxLength={100} autoComplete="family-name" onChange={(event) => setSurname(event.target.value)} />
                </label>
            </div>
            <FormMessage status={status} />
            <button type="submit" className="btn" disabled={isLoading}>{t('account.settings.save')}</button>
        </form>
    );
}

function EmailForm({ user, onUserUpdated }) {
    const { t } = useLang();
    const [newEmail, setNewEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const { isLoading, status, submit } = useFormSubmit();

    async function handleSubmit(event) {
        event.preventDefault();
        const response = await submit(() => api.patch('/account/email', { newEmail, currentPassword }), t('account.settings.email.saved'));
        if (response) {
            onUserUpdated(response.data.user);
            setNewEmail('');
            setCurrentPassword('');
        }
    }

    return (
        <form className="card form" onSubmit={handleSubmit}>
            <h3>{t('account.settings.email.title')}</h3>
            <p className="muted">{t('account.settings.email.lead')} <strong>{user.email}</strong></p>
            <div className="form-row">
                <label>
                    {t('account.settings.email.new')}
                    <input type="email" value={newEmail} required autoComplete="email" onChange={(event) => setNewEmail(event.target.value)} />
                </label>
                <label>
                    {t('account.settings.currentPassword')}
                    <input type="password" value={currentPassword} required autoComplete="current-password" onChange={(event) => setCurrentPassword(event.target.value)} />
                </label>
            </div>
            <FormMessage status={status} />
            <button type="submit" className="btn" disabled={isLoading}>{t('account.settings.email.submit')}</button>
        </form>
    );
}

function PasswordForm() {
    const { t } = useLang();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { isLoading, status, setStatus, submit } = useFormSubmit();

    async function handleSubmit(event) {
        event.preventDefault();
        if (newPassword !== confirmPassword) {
            setStatus({ type: 'error', text: t('account.settings.password.mismatch') });
            return;
        }
        const response = await submit(() => api.patch('/account/password', { currentPassword, newPassword }));
        if (response) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
    }

    return (
        <form className="card form" onSubmit={handleSubmit}>
            <h3>{t('account.settings.password.title')}</h3>
            <p className="muted">{t('account.settings.password.lead')}</p>
            <label>
                {t('account.settings.currentPassword')}
                <input type="password" value={currentPassword} required autoComplete="current-password" onChange={(event) => setCurrentPassword(event.target.value)} />
            </label>
            <div className="form-row">
                <label>
                    {t('account.settings.password.new')}
                    <input type="password" value={newPassword} required minLength={8} autoComplete="new-password" onChange={(event) => setNewPassword(event.target.value)} />
                </label>
                <label>
                    {t('account.settings.password.repeat')}
                    <input type="password" value={confirmPassword} required autoComplete="new-password" onChange={(event) => setConfirmPassword(event.target.value)} />
                </label>
            </div>
            <FormMessage status={status} />
            <button type="submit" className="btn" disabled={isLoading}>{t('account.settings.password.submit')}</button>
        </form>
    );
}

function DeleteAccountForm() {
    const { t } = useLang();
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [isConfirmed, setIsConfirmed] = useState(false);
    const { isLoading, status, submit } = useFormSubmit();

    async function handleDelete(event) {
        event.preventDefault();
        const response = await submit(() => api.delete('/account', { data: { password } }));
        if (response) {
            await logout();
            navigate('/', { replace: true });
        }
    }

    return (
        <form className="card form card-danger" onSubmit={handleDelete}>
            <h3>{t('account.settings.delete.title')}</h3>
            <p className="muted">{t('account.settings.delete.lead')}</p>
            <label>
                {t('account.settings.delete.password')}
                <input type="password" value={password} required autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} />
            </label>
            <label className="checkbox">
                <input type="checkbox" checked={isConfirmed} onChange={(event) => setIsConfirmed(event.target.checked)} />
                {t('account.settings.delete.confirm')}
            </label>
            <FormMessage status={status} />
            <button type="submit" className="btn btn-danger" disabled={!isConfirmed || isLoading}>{t('account.settings.delete.submit')}</button>
        </form>
    );
}

export default function SettingsTab({ user, onUserUpdated }) {
    const { t } = useLang();
    return (
        <section className="settings">
            <h2>{t('account.settings.title')}</h2>
            <ProfileForm user={user} onUserUpdated={onUserUpdated} />
            <EmailForm user={user} onUserUpdated={onUserUpdated} />
            <PasswordForm />
            <DeleteAccountForm />
        </section>
    );
}
