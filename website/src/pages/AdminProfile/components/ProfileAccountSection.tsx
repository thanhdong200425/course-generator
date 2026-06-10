import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { AdminUser } from '@/types';
import {
  ADMIN_ME_QUERY_KEY,
  adminAuthService,
  useAdminUpdateProfileMutation,
} from '@/services/admin-auth.service';
import { parseApiError } from '@/utils/auth.utils';
import { AdminProfileTextField } from './profile-fields';

interface ProfileAccountSectionProps {
  admin: AdminUser;
  onProfileUpdated: (admin: AdminUser) => void;
}

export default function ProfileAccountSection({
  admin,
  onProfileUpdated,
}: ProfileAccountSectionProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setName(admin.name);
      setEmail(admin.email);
    }
  }, [admin, isEditing]);

  const updateMutation = useAdminUpdateProfileMutation({
    onSuccess: (updated) => {
      adminAuthService.setAdminUser(updated);
      queryClient.setQueryData(ADMIN_ME_QUERY_KEY, updated);
      onProfileUpdated(updated);
      setIsEditing(false);
      setIsSuccess(true);
      setMessage('Profile updated successfully.');
      setTimeout(() => setMessage(''), 3000);
    },
    onError: (error) => {
      setIsSuccess(false);
      setMessage(parseApiError(error));
    },
  });

  const handleCancel = () => {
    setName(admin.name);
    setEmail(admin.email);
    setIsEditing(false);
    setMessage('');
  };

  const handleSave = () => {
    setMessage('');
    if (!name.trim()) {
      setIsSuccess(false);
      setMessage('Full name is required.');
      return;
    }
    if (!email.trim()) {
      setIsSuccess(false);
      setMessage('Email is required.');
      return;
    }
    updateMutation.mutate({ name: name.trim(), email: email.trim() });
  };

  return (
    <div className="border-b border-[#F0F1F3] px-6 py-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-['Work_Sans'] text-[15px] font-bold text-[#111218]">Account</h3>
          <p className="mt-0.5 text-[12.5px] text-[#8A8D96]">Update your display name and email.</p>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              setIsEditing(true);
              setMessage('');
            }}
            className="rounded-[10px] border border-[#E4E5E9] bg-white px-4 py-2 text-[13px] font-semibold text-[#111218] transition-colors hover:bg-[#FAFAFB]"
          >
            Edit
          </button>
        )}
      </div>

      {!isEditing ? (
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#ECEEF1] bg-[#FAFAFB] px-4 py-3">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.4px] text-[#8A8D96]">
              Full name
            </dt>
            <dd className="mt-1 text-[14px] font-semibold text-[#111218]">{admin.name}</dd>
          </div>
          <div className="rounded-xl border border-[#ECEEF1] bg-[#FAFAFB] px-4 py-3">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.4px] text-[#8A8D96]">
              Email
            </dt>
            <dd className="mt-1 text-[14px] font-semibold text-[#111218]">{admin.email}</dd>
          </div>
        </dl>
      ) : (
        <div className="max-w-lg rounded-xl border border-[#ECEEF1] bg-[#FAFAFB] p-5">
          <div className="flex flex-col gap-3.5">
            <AdminProfileTextField
              label="Full name"
              value={name}
              onChange={setName}
              placeholder="Your full name"
              icon="user"
            />
            <AdminProfileTextField
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="admin@school.edu"
              icon="mail"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="rounded-[10px] bg-[#0485F7] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(4,133,247,0.28)] transition-opacity disabled:opacity-60"
            >
              {updateMutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={updateMutation.isPending}
              className="rounded-[10px] border border-[#E4E5E9] bg-white px-4 py-2 text-[13px] font-semibold text-[#5C5E64]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {message && (
        <p
          className={`mt-4 text-[12.5px] font-medium ${isSuccess ? 'text-[#00BC7D]' : 'text-[#EF4444]'}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
