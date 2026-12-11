import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ProfilePasswordField } from '@/components/common/profile-fields';
import { authService } from '@/services/auth.service';
import { parseApiError } from '@/utils/auth.utils';

export default function ProfilePasswordSection() {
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
      setMessage(t('profile.password.updateSuccess'));
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setIsSuccess(false);
      setMessage(parseApiError(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h4 className="mb-1 font-bold uppercase tracking-wider text-[#001D45] text-xs">
        {t('profile.password.securityHeading')}
      </h4>
      <p className="mb-6 text-sm text-gray-500">
        {t('profile.password.securitySubtitle')}
      </p>

      <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-5">
        <p className="text-sm font-semibold text-gray-900">{t('profile.password.changeTitle')}</p>
        <p className="mt-0.5 text-xs text-gray-500">
          {t('profile.password.changeHint')}
        </p>

        <div className="mt-4 flex max-w-md flex-col gap-3.5">
          <ProfilePasswordField
            label={t('profile.password.currentLabel')}
            value={currentPassword}
            onChange={setCurrentPassword}
            visible={showCurrent}
            onToggleVisible={() => setShowCurrent((v) => !v)}
            placeholder={t('profile.password.currentPlaceholder')}
            autoComplete="current-password"
          />
          <ProfilePasswordField
            label={t('profile.password.newLabel')}
            value={newPassword}
            onChange={setNewPassword}
            visible={showNew}
            onToggleVisible={() => setShowNew((v) => !v)}
            placeholder={t('profile.password.newPlaceholder')}
            autoComplete="new-password"
          />
          <ProfilePasswordField
            label={t('profile.password.confirmLabel')}
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirm}
            onToggleVisible={() => setShowConfirm((v) => !v)}
            placeholder={t('profile.password.confirmPlaceholder')}
            autoComplete="new-password"
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="mt-4 rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isLoading ? t('profile.password.updating') : t('profile.password.updateButton')}
        </button>

        {message && (
          <p
            className={`mt-3 text-sm font-medium ${isSuccess ? 'text-green-600' : 'text-red-500'}`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
