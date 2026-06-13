import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, Input, Button, Spinner } from '@heroui/react';
import InputField from '../../components/common/InputField';
import { authService } from '../../services/auth.service';
import type { User } from '../../types';
import ProfilePasswordSection from './components/ProfilePasswordSection';
import ProfileSummaryCard from './components/ProfileSummaryCard';

const ProfilePage: React.FC = () => {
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
      setMessage('Full name is required');
      setIsLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setMessage('Please enter your email');
      setIsLoading(false);
      return;
    }

    try {
      const updated = await authService.updateProfile(formData);
      setUser(updated);
      setIsEditing(false);
      setIsSuccess(true);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      const response = err.response;
      if (response) {
        const { status, data } = response;
        if (status === 409) {
          setMessage('This email is already used by another account');
        } else if (status === 400) {
          const message = data.message;
          if (Array.isArray(message)) {
            if (message.some((m: string) => m.includes('must be an email'))) {
              setMessage('Invalid email format');
            } else if (message.some((m: string) => m.includes('should not be empty'))) {
              setMessage('Full name is required');
            } else {
              setMessage(message[0] || 'Invalid update data');
            }
          } else {
            setMessage(message || 'Invalid update data');
          }
        } else if (status === 401) {
          setMessage('Session expired. Please sign in again.');
        } else {
          setMessage('A system error occurred. Please try again later.');
        }
      } else {
        setMessage('Cannot reach the server. Check your network connection.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <DashboardLayout><div>Loading...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div id="profile-page-wrapper">
        <div id="profile-header">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h2>
          <p className="text-gray-500">Manage your academic identity and teaching preferences.</p>
        </div>

        <div id="profile-main-grid">
          <ProfileSummaryCard user={user} />

          <Card id="profile-info-card">
            <Card.Content>
              <div className="flex justify-between items-center mb-8">
                <h4 className="font-bold text-[#001D45] uppercase text-xs tracking-wider">Account Information</h4>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-sm text-primary font-bold hover:underline"
                  >
                    Edit profile
                  </button>
                )}
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <InputField
                  label="Full name"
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
                  label="Institutional email"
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
                      Save changes
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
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
