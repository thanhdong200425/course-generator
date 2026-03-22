import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { authService } from '../../services/auth.service';
import type { User } from '../../types';

const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subjectArea: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    authService.getProfile().then(data => {
      if (data) {
        setUser(data);
        setFormData({
          fullName: data.fullName,
          email: data.email,
          subjectArea: data.subjectArea || ''
        });
      }
    });
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    
    try {
      const updated = await authService.updateProfile(formData);
      setUser(updated);
      setIsEditing(false);
      setMessage('Cập nhật hồ sơ thành công!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.message || 'Cập nhật thất bại');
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
            <div id="profile-avatar-box">
              <img src={`https://ui-avatars.com/api/?name=${user.fullName}&size=128&background=0056D2&color=fff`} alt="Avatar" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">{user.fullName}</h3>
            <p className="text-sm text-gray-500 font-medium uppercase tracking-widest mb-6">{user.subjectArea || 'Giảng viên'}</p>
            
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
          </Card>

          {/* Form Column */}
          <Card id="profile-info-card">
            <div className="flex justify-between items-center mb-8">
              <h4 className="font-bold text-[#001D45] uppercase text-xs tracking-wider">Thông tin tài khoản</h4>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="text-sm text-[#0056D2] font-bold hover:underline"
                >
                  Chỉnh sửa hồ sơ
                </button>
              )}
            </div>

            <form onSubmit={handleUpdate} className="space-y-6">
              <Input
                label="Họ và tên"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                readOnly={!isEditing}
                className={!isEditing ? 'bg-gray-50 border-transparent cursor-default' : ''}
              />
              
              <Input
                label="Email trường / Tổ chức"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                readOnly={!isEditing}
                className={!isEditing ? 'bg-gray-50 border-transparent cursor-default' : ''}
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700 uppercase tracking-wider">Môn học chính</label>
                <select 
                  className={`w-full h-12 rounded-lg border px-4 focus:ring-1 focus:ring-[#0056D2] outline-none appearance-none ${!isEditing ? 'bg-gray-50 border-transparent cursor-default' : 'bg-white border-gray-200'}`}
                  value={formData.subjectArea}
                  onChange={(e) => setFormData({...formData, subjectArea: e.target.value})}
                  disabled={!isEditing}
                >
                  <option value="Physics">Vật lý</option>
                  <option value="Mathematics">Toán học</option>
                  <option value="Chemistry">Hóa học</option>
                  <option value="Biology">Sinh học</option>
                </select>
              </div>

              {isEditing && (
                <div className="flex gap-4 pt-4">
                  <Button type="submit" isLoading={isLoading}>Lưu thay đổi</Button>
                  <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>Hủy</Button>
                </div>
              )}

              {message && (
                <p className={`text-sm font-bold ${message.includes('success') ? 'text-green-600' : 'text-red-500'}`}>
                  {message}
                </p>
              )}
            </form>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
