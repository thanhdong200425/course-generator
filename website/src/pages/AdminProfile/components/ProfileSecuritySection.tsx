import { useState } from 'react';
import { adminAuthService, useAdminChangePasswordMutation } from '@/services/admin-auth.service';
import { parseApiError } from '@/utils/auth.utils';
import { AdminProfilePasswordField } from './profile-fields';

export default function ProfileSecuritySection() {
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
      setMessage('Password updated successfully.');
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
      setMessage('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setIsSuccess(false);
      setMessage('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setIsSuccess(false);
      setMessage('New passwords do not match.');
      return;
    }
    passwordMutation.mutate({ currentPassword, newPassword });
  };

  return (
    <div className="px-6 py-6">
      <h3 className="font-['Work_Sans'] text-[15px] font-bold text-[#111218]">Security</h3>
      <p className="mt-0.5 text-[12.5px] text-[#8A8D96]">
        Manage your password and active session.
      </p>

      <div className="mt-5 rounded-xl border border-[#ECEEF1] bg-[#FAFAFB] p-5">
        <p className="text-[13px] font-semibold text-[#111218]">Change password</p>
        <p className="mt-0.5 text-[12px] text-[#8A8D96]">
          Use at least 8 characters. Avoid reusing your current password.
        </p>

        <div className="mt-4 flex max-w-lg flex-col gap-3.5">
          <AdminProfilePasswordField
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            visible={showCurrent}
            onToggleVisible={() => setShowCurrent((v) => !v)}
            placeholder="Your current password"
            autoComplete="current-password"
          />
          <AdminProfilePasswordField
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            visible={showNew}
            onToggleVisible={() => setShowNew((v) => !v)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <AdminProfilePasswordField
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirm}
            onToggleVisible={() => setShowConfirm((v) => !v)}
            placeholder="Re-enter new password"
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
            {passwordMutation.isPending ? 'Updating…' : 'Update password'}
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
          <p className="text-[13px] font-semibold text-[#111218]">Sign out</p>
          <p className="mt-0.5 text-[12px] text-[#8A8D96]">
            End your administrator session on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={() => adminAuthService.logout()}
          className="shrink-0 rounded-[10px] border border-[#FECACA] bg-white px-4 py-2 text-[13px] font-semibold text-[#EF4444] transition-colors hover:bg-[#FEF2F2]"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
