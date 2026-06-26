import React from 'react';
import { useTranslation } from 'react-i18next';
import { storage } from '../../utils/storage.utils';
import type { User } from '../../types';
import SettingsAccountSection from './components/SettingsAccountSection';
import SettingsPasswordSection from './components/SettingsPasswordSection';

export const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();

  const handleUserUpdated = (user: User) => {
    storage.set('graduation_current_user', user);
  };

  return (
    <div className="sd-settings-page">
      <div className="sd-page-header sd-settings-page-header">
        <div>
          <div className="sd-page-title">{t('studentDashboard.settings.title')}</div>
          <div className="sd-page-subtitle">
            {t('studentDashboard.settings.subtitle')}
          </div>
        </div>
      </div>

      <div className="sd-settings-stack">
        <SettingsAccountSection onUserUpdated={handleUserUpdated} />
        <SettingsPasswordSection />
      </div>
    </div>
  );
};
