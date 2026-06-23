import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminAuthService, useAdminChangePasswordMutation } from '@/services/admin-auth.service';
import { parseApiError } from '@/utils/auth.utils';
import { AdminProfilePasswordField } from './profile-fields';

export default function ProfileSecuritySection() {
  const { t } = useTranslation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const passwordMutation = useAdminChangePasswordMutation({
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsSuccess(true);
      setMessage(t('adminProfile.security.updateSuccess'));
      setTimeout(() => setMessage(''), 3000);
    },
    onError: (error) => {
      setIsSuccess(false);
      setMessage(parseApiError(error));
    },
  });

  const handleSubmit = () => {
    setMessage('');
    if (!currentPassword) {
      setIsSuccess(false);
      setMessage(t('adminProfile.security.errors.currentRequired'));
      return;
    }
    if (newPassword.length < 8) {
      setIsSuccess(false);
      setMessage(t('adminProfile.security.errors.minLength', { count: 8 }));
      return;
    }
    if (newPassword !== confirmPassword) {
      setIsSuccess(false);
      setMessage(t('adminProfile.security.errors.mismatch'));
      return;
    }
    passwordMutation.mutate({ currentPassword, newPassword });
  };

  return (
    <div className="px-6 py-6">
      <h3 className="font-['Work_Sans'] text-[15px] font-bold text-[#111218]">
        {t('adminProfile.security.title')}
      </h3>
      <p className="mt-0.5 text-[12.5px] text-[#8A8D96]">
        {t('adminProfile.security.subtitle')}
      </p>

      <div className="mt-5 rounded-xl border border-[#ECEEF1] bg-[#FAFAFB] p-5">
        <p className="text-[13px] font-semibold text-[#111218]">
          {t('adminProfile.security.changePassword')}
        </p>
        <p className="mt-0.5 text-[12px] text-[#8A8D96]">
          {t('adminProfile.security.passwordHint', { count: 8 })}
        </p>

        <div className="mt-4 flex max-w-lg flex-col gap-3.5">
          <AdminProfilePasswordField
            label={t('adminProfile.fields.currentPassword')}
            value={currentPassword}
            onChange={setCurrentPassword}
            visible={showCurrent}
            onToggleVisible={() => setShowCurrent((v) => !v)}
            placeholder={t('adminProfile.fields.currentPasswordPlaceholder')}
            autoComplete="current-password"
          />
          <AdminProfilePasswordField
            label={t('adminProfile.fields.newPassword')}
            value={newPassword}
            onChange={setNewPassword}
            visible={showNew}
            onToggleVisible={() => setShowNew((v) => !v)}
            placeholder={t('adminProfile.fields.newPasswordPlaceholder', { count: 8 })}
            autoComplete="new-password"
          />
          <AdminProfilePasswordField
            label={t('adminProfile.fields.confirmPassword')}
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirm}
            onToggleVisible={() => setShowConfirm((v) => !v)}
            placeholder={t('adminProfile.fields.confirmPasswordPlaceholder')}
            autoComplete="new-password"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={passwordMutation.isPending}
            className="rounded-[10px] bg-[#0485F7] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(4,133,247,0.28)] transition-opacity disabled:opacity-60"
          >
            {passwordMutation.isPending
              ? t('adminProfile.security.updating')
              : t('adminProfile.security.updatePassword')}
          </button>
        </div>

        {message && (
          <p
            className={`mt-3 text-[12.5px] font-medium ${isSuccess ? 'text-[#00BC7D]' : 'text-[#EF4444]'}`}
          >
            {message}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#ECEEF1] px-5 py-4">
        <div>
          <p className="text-[13px] font-semibold text-[#111218]">
            {t('adminProfile.signOut.title')}
          </p>
          <p className="mt-0.5 text-[12px] text-[#8A8D96]">
            {t('adminProfile.signOut.description')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => adminAuthService.logout()}
          className="shrink-0 rounded-[10px] border border-[#FECACA] bg-white px-4 py-2 text-[13px] font-semibold text-[#EF4444] transition-colors hover:bg-[#FEF2F2]"
        >
          {t('adminProfile.signOut.title')}
        </button>
      </div>
    </div>
  );
}
