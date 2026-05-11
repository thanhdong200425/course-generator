import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, Input, Button, Spinner } from '@heroui/react';
import InputField from '../../components/common/InputField';
import { authService } from '../../services/auth.service';
import type { User } from '../../types';

const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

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

    if (!formData.name.trim()) {
      setMessage('Họ và tên không được để trống');
      setIsLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setMessage('Vui lòng nhập email');
      setIsLoading(false);
      return;
    }

    try {
      const updated = await authService.updateProfile(formData);
      setUser(updated);
      setIsEditing(false);
      setMessage('Cập nhật hồ sơ thành công!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      const response = err.response;
      if (response) {
        const { status, data } = response;
        if (status === 409) {
          setMessage('Email này đã được sử dụng bởi một tài khoản khác');
        } else if (status === 400) {
          const message = data.message;
          if (Array.isArray(message)) {
            if (message.some((m: string) => m.includes('must be an email'))) {
              setMessage('Định dạng email không hợp lệ');
            } else if (message.some((m: string) => m.includes('should not be empty'))) {
              setMessage('Họ và tên không được để trống');
            } else {
              setMessage(message[0] || 'Dữ liệu cập nhật không hợp lệ');
            }
          } else {
            setMessage(message || 'Dữ liệu cập nhật không hợp lệ');
          }
        } else if (status === 401) {
          setMessage('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        } else {
          setMessage('Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.');
        }
      } else {
        setMessage('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <DashboardLayout><div>Đang tải...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div id="profile-page-wrapper">
        <div id="profile-header">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Hồ sơ của tôi</h2>
          <p className="text-gray-500">Quản lý danh tính học thuật và các tùy chọn học tập của bạn.</p>
        </div>

        <div id="profile-main-grid">
          {/* Avatar Column */}
          <Card id="profile-avatar-card">
            <Card.Content>
              <div id="profile-avatar-box">
                <img src={`https://ui-avatars.com/api/?name=${user.name}&size=128&background=0056D2&color=fff`} alt="Avatar" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">{user.name}</h3>
              <p className="text-sm text-gray-500 font-medium uppercase tracking-widest mb-6">Giảng viên</p>

              <div id="profile-stats-row">
                <div className="profile-stat-item">
                  <p className="profile-stat-value">124</p>
                  <p className="profile-stat-label">Đề thi</p>
                </div>
                <div className="profile-stat-item">
                  <p className="profile-stat-value">3.2k</p>
                  <p className="profile-stat-label">Câu hỏi</p>
                </div>
              </div>
            </Card.Content>
          </Card>

          {/* Form Column */}
          <Card id="profile-info-card">
            <Card.Content>
              <div className="flex justify-between items-center mb-8">
                <h4 className="font-bold text-[#001D45] uppercase text-xs tracking-wider">Thông tin tài khoản</h4>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-sm text-primary font-bold hover:underline"
                  >
                    Chỉnh sửa hồ sơ
                  </button>
                )}
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <InputField
                  label="Họ và tên"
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
                  label="Email trường / Tổ chức"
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
                      Lưu thay đổi
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>Hủy</Button>
                  </div>
                )}

                {message && (
                  <p className={`text-sm font-bold ${message.includes('thành công') ? 'text-green-600' : 'text-red-500'}`}>
                    {message}
                  </p>
                )}
              </form>
            </Card.Content>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
