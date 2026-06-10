import { useState } from 'react';
import { ProfilePasswordField } from '@/components/common/profile-fields';
import { authService } from '@/services/auth.service';
import { parseApiError } from '@/utils/auth.utils';

export default function ProfilePasswordSection() {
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

    setIsLoading(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsSuccess(true);
      setMessage('Password updated successfully.');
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
        Security
      </h4>
      <p className="mb-6 text-sm text-gray-500">
        Update your password to keep your account secure.
      </p>

      <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-5">
        <p className="text-sm font-semibold text-gray-900">Change password</p>
        <p className="mt-0.5 text-xs text-gray-500">
          Use at least 8 characters. Avoid reusing your current password.
        </p>

        <div className="mt-4 flex max-w-md flex-col gap-3.5">
          <ProfilePasswordField
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            visible={showCurrent}
            onToggleVisible={() => setShowCurrent((v) => !v)}
            placeholder="Your current password"
            autoComplete="current-password"
          />
          <ProfilePasswordField
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            visible={showNew}
            onToggleVisible={() => setShowNew((v) => !v)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <ProfilePasswordField
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirm}
            onToggleVisible={() => setShowConfirm((v) => !v)}
            placeholder="Re-enter new password"
            autoComplete="new-password"
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="mt-4 rounded-lg bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isLoading ? 'Updating…' : 'Update password'}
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
