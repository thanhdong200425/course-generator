import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { authService } from '../../../services/auth.service';
import type { User } from '../../../types';

interface SettingsAccountSectionProps {
  onUserUpdated: (user: User) => void;
}

export default function SettingsAccountSection({
  onUserUpdated,
}: SettingsAccountSectionProps) {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    authService.getProfile().then((data) => {
      if (data) {
        setUser(data);
        setFormData({ name: data.name, email: data.email });
      }
    });
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    setIsSuccess(false);

    if (!formData.name.trim()) {
      setMessage(t('validation.nameRequired'));
      setIsLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setMessage(t('validation.emailRequired'));
      setIsLoading(false);
      return;
    }

    try {
      const updated = await authService.updateProfile(formData);
      setUser(updated);
      onUserUpdated(updated);
      setIsEditing(false);
      setIsSuccess(true);
      setMessage(t('studentDashboard.settings.account.updateSuccess'));
      setTimeout(() => setMessage(''), 3000);
    } catch (err: unknown) {
      const response = (err as { response?: { status: number; data: { message?: string | string[] } } })
        .response;
      if (response) {
        const { status, data } = response;
        if (status === 409) {
          setMessage(t('profile.errors.emailTaken'));
        } else if (status === 400) {
          const msg = data.message;
          if (Array.isArray(msg)) {
            if (msg.some((m) => m.includes('must be an email'))) {
              setMessage(t('validation.emailInvalid'));
            } else if (msg.some((m) => m.includes('should not be empty'))) {
              setMessage(t('validation.nameRequired'));
            } else {
              setMessage(msg[0] || t('profile.errors.invalidData'));
            }
          } else {
            setMessage(msg || t('profile.errors.invalidData'));
          }
        } else if (status === 401) {
          setMessage(t('profile.errors.sessionExpired'));
        } else {
          setMessage(t('profile.errors.serverError'));
        }
      } else {
        setMessage(t('profile.errors.networkError'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({ name: user.name, email: user.email });
    }
    setIsEditing(false);
    setMessage('');
  };

  if (!user) {
    return (
      <div className="sd-section-card">
        <p className="text-sm text-[#8A8D96]">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="sd-section-card">
      <div className="sd-sc-header">
        <div>
          <div className="sd-sc-title">{t('studentDashboard.settings.account.title')}</div>
          <div className="sd-sc-sub">{t('studentDashboard.settings.account.subtitle')}</div>
        </div>
        {!isEditing && (
          <button
            type="button"
            className="sd-settings-link-btn"
            onClick={() => setIsEditing(true)}
          >
            {t('studentDashboard.settings.account.edit')}
          </button>
        )}
      </div>

      <form onSubmit={handleUpdate} className="sd-settings-form">
        <div className="sd-settings-field">
          <label className="sd-settings-label" htmlFor="sd-settings-name">
            {t('studentDashboard.settings.account.nameLabel')}
          </label>
          <input
            id="sd-settings-name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            readOnly={!isEditing}
            className={`sd-settings-input${!isEditing ? ' sd-settings-input-readonly' : ''}`}
          />
        </div>

        <div className="sd-settings-field">
          <label className="sd-settings-label" htmlFor="sd-settings-email">
            {t('studentDashboard.settings.account.emailLabel')}
          </label>
          <input
            id="sd-settings-email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            readOnly={!isEditing}
            className={`sd-settings-input${!isEditing ? ' sd-settings-input-readonly' : ''}`}
          />
        </div>

        {isEditing && (
          <div className="sd-settings-actions">
            <button
              type="submit"
              className="sd-settings-btn-primary"
              disabled={isLoading}
            >
              {isLoading
                ? t('studentDashboard.settings.account.saving')
                : t('studentDashboard.settings.account.save')}
            </button>
            <button
              type="button"
              className="sd-settings-btn-secondary"
              onClick={handleCancel}
              disabled={isLoading}
            >
              {t('common.cancel')}
            </button>
          </div>
        )}

        {message && (
          <p
            className={`sd-settings-message ${isSuccess ? 'sd-settings-message-success' : 'sd-settings-message-error'}`}
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
