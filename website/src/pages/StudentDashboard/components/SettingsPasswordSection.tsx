import { useState } from 'react';
import { toast } from '@heroui/react';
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

  const canSubmit =
    currentPassword.length > 0 &&
    newPassword.length >= 8 &&
    newPassword === confirmPassword;

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success(t('studentDashboard.settings.password.updateSuccess'));
    } catch (error) {
      toast.danger(parseApiError(error));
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
          disabled={isLoading || !canSubmit}
          className="sd-settings-btn-primary"
        >
          {isLoading
            ? t('studentDashboard.settings.password.updating')
            : t('studentDashboard.settings.password.updateButton')}
        </button>
      </div>
    </div>
  );
}
