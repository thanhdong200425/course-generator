import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ProfilePasswordField } from '../../../components/common/profile-fields';
import { authService } from '../../../services/auth.service';
import { parseApiError } from '../../../utils/auth.utils';

export default function SettingsPasswordSection() {
  const { t } = useTranslation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async () => {
    setMessage('');
    if (!currentPassword) {
      setIsSuccess(false);
      setMessage(t('validation.currentPasswordRequired'));
      return;
    }
    if (newPassword.length < 8) {
      setIsSuccess(false);
      setMessage(t('validation.newPasswordTooShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setIsSuccess(false);
      setMessage(t('validation.passwordsDoNotMatch'));
      return;
    }

    setIsLoading(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsSuccess(true);
      setMessage(t('studentDashboard.settings.password.updateSuccess'));
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setIsSuccess(false);
      setMessage(parseApiError(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="sd-section-card">
      <div className="sd-sc-header">
        <div>
          <div className="sd-sc-title">{t('studentDashboard.settings.password.title')}</div>
          <div className="sd-sc-sub">{t('studentDashboard.settings.password.subtitle')}</div>
        </div>
      </div>

      <div className="sd-settings-password-panel">
        <p className="sd-settings-password-heading">
          {t('studentDashboard.settings.password.changeTitle')}
        </p>
        <p className="sd-settings-password-hint">
          {t('studentDashboard.settings.password.changeHint')}
        </p>

        <div className="sd-settings-password-fields">
          <ProfilePasswordField
            label={t('studentDashboard.settings.password.currentLabel')}
            value={currentPassword}
            onChange={setCurrentPassword}
            visible={showCurrent}
            onToggleVisible={() => setShowCurrent((v) => !v)}
            placeholder={t('studentDashboard.settings.password.currentPlaceholder')}
            autoComplete="current-password"
          />
          <ProfilePasswordField
            label={t('studentDashboard.settings.password.newLabel')}
            value={newPassword}
            onChange={setNewPassword}
            visible={showNew}
            onToggleVisible={() => setShowNew((v) => !v)}
            placeholder={t('studentDashboard.settings.password.newPlaceholder')}
            autoComplete="new-password"
          />
          <ProfilePasswordField
            label={t('studentDashboard.settings.password.confirmLabel')}
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirm}
            onToggleVisible={() => setShowConfirm((v) => !v)}
            placeholder={t('studentDashboard.settings.password.confirmPlaceholder')}
            autoComplete="new-password"
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="sd-settings-btn-primary"
        >
          {isLoading
            ? t('studentDashboard.settings.password.updating')
            : t('studentDashboard.settings.password.updateButton')}
        </button>

        {message && (
          <p
            className={`sd-settings-message ${isSuccess ? 'sd-settings-message-success' : 'sd-settings-message-error'}`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
