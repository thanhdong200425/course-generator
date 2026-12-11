import { useEffect, useState } from 'react';
import { Button, toast, Tooltip } from '@heroui/react';
import { CircleHelp } from 'lucide-react';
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
  const [formData, setFormData] = useState({ name: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    authService.getProfile().then((data) => {
      if (data) {
        setUser(data);
        setFormData({ name: data.name });
      }
    });
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.danger(t('validation.nameRequired'));
      return;
    }

    setIsLoading(true);
    try {
      const updated = await authService.updateProfile({ name: formData.name.trim() });
      setUser(updated);
      onUserUpdated(updated);
      setIsEditing(false);
      toast.success(t('studentDashboard.settings.account.updateSuccess'));
    } catch (err: unknown) {
      const response = (err as { response?: { status: number; data: { message?: string | string[] } } })
        .response;
      if (response) {
        const { status, data } = response;
        if (status === 400) {
          const msg = data.message;
          if (Array.isArray(msg)) {
            if (msg.some((m) => m.includes('should not be empty'))) {
              toast.danger(t('validation.nameRequired'));
            } else {
              toast.danger(msg[0] || t('profile.errors.invalidData'));
            }
          } else {
            toast.danger(msg || t('profile.errors.invalidData'));
          }
        } else if (status === 401) {
          toast.danger(t('profile.errors.sessionExpired'));
        } else {
          toast.danger(t('profile.errors.serverError'));
        }
      } else {
        toast.danger(t('profile.errors.networkError'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({ name: user.name });
    }
    setIsEditing(false);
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
          <div className="flex items-center gap-1">
            <label className="sd-settings-label mb-0" htmlFor="sd-settings-email">
              {t('studentDashboard.settings.account.emailLabel')}
            </label>
            <Tooltip delay={0}>
              <Button
                isIconOnly
                type="button"
                variant="tertiary"
                className="h-5 min-w-5 w-5 text-[#8A8D96]"
                aria-label={t('studentDashboard.settings.account.emailLockedTooltip')}
              >
                <CircleHelp size={14} />
              </Button>
              <Tooltip.Content>
                <p>{t('studentDashboard.settings.account.emailLockedTooltip')}</p>
              </Tooltip.Content>
            </Tooltip>
          </div>
          <input
            id="sd-settings-email"
            type="email"
            value={user.email}
            disabled
            className="sd-settings-input sd-settings-input-readonly"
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
      </form>
    </div>
  );
}
