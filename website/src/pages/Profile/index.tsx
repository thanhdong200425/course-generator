import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, Input, Button, Spinner } from '@heroui/react';
import InputField from '../../components/common/InputField';
import { authService } from '../../services/auth.service';
import type { User } from '../../types';
import ProfilePasswordSection from './components/ProfilePasswordSection';
import ProfileSummaryCard from './components/ProfileSummaryCard';

const ProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    authService.getProfile().then(data => {
      if (data) {
        setUser(data);
        setFormData({
          name: data.name,
          email: data.email
        });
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
      setIsEditing(false);
      setIsSuccess(true);
      setMessage(t('profile.updateSuccess'));
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      const response = err.response;
      if (response) {
        const { status, data } = response;
        if (status === 409) {
          setMessage(t('profile.errors.emailTaken'));
        } else if (status === 400) {
          const message = data.message;
          if (Array.isArray(message)) {
            if (message.some((m: string) => m.includes('must be an email'))) {
              setMessage(t('validation.emailInvalid'));
            } else if (message.some((m: string) => m.includes('should not be empty'))) {
              setMessage(t('validation.nameRequired'));
            } else {
              setMessage(message[0] || t('profile.errors.invalidData'));
            }
          } else {
            setMessage(message || t('profile.errors.invalidData'));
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

  if (!user) return <DashboardLayout><div>{t('common.loading')}</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div id="profile-page-wrapper">
        <div id="profile-header">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{t('profile.title')}</h2>
          <p className="text-gray-500">{t('profile.subtitle')}</p>
        </div>

        <div id="profile-main-grid">
          <ProfileSummaryCard user={user} />

          <Card id="profile-info-card">
            <Card.Content>
              <div className="flex justify-between items-center mb-8">
                <h4 className="font-bold text-[#001D45] uppercase text-xs tracking-wider">{t('profile.accountInfo')}</h4>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-sm text-primary font-bold hover:underline"
                  >
                    {t('profile.editProfile')}
                  </button>
                )}
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <InputField
                  label={t('profile.fullNameLabel')}
                  inputComponent={
                    <Input
                      value={formData.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      readOnly={!isEditing}
                      className={!isEditing ? 'bg-gray-50 cursor-default' : ''}
                    />
                  }
                />

                <InputField
                  label={t('profile.emailLabel')}
                  inputComponent={
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      readOnly={!isEditing}
                      className={!isEditing ? 'bg-gray-50 cursor-default' : ''}
                    />
                  }
                />

                {isEditing && (
                  <div className="flex gap-4 pt-4">
                    <Button type="submit" isDisabled={isLoading}>
                      {isLoading && <Spinner size="sm" />}
                      {t('profile.saveChanges')}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>{t('common.cancel')}</Button>
                  </div>
                )}

                {message && (
                  <p className={`text-sm font-bold ${isSuccess ? 'text-green-600' : 'text-red-500'}`}>
                    {message}
                  </p>
                )}
              </form>
            </Card.Content>
          </Card>

          <Card id="profile-security-card">
            <Card.Content>
              <ProfilePasswordSection />
            </Card.Content>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
