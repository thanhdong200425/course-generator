import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { authService } from '../../services/auth.service';
import { configs } from '../../configs';

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    if (!formData.name.trim()) {
      setError('Họ và tên không được để trống');
      setIsLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setError('Vui lòng nhập email');
      setIsLoading(false);
      return;
    }
    if (!formData.password.trim()) {
      setError('Vui lòng nhập mật khẩu');
      setIsLoading(false);
      return;
    }

    try {
      await authService.signup(formData);
      navigate('/dashboard');
    } catch (err: any) {
      const response = err.response;
      if (response) {
        const { status, data } = response;
        if (status === 409) {
          setError('Email này đã được đăng ký tài khoản');
        } else if (status === 400) {
          const message = data.message;
          if (Array.isArray(message)) {
            if (message.some(m => m.includes('longer than or equal to 8 characters'))) {
              setError('Mật khẩu phải có ít nhất 8 ký tự');
            } else if (message.some(m => m.includes('must be an email'))) {
              setError('Định dạng email không hợp lệ');
            } else {
              setError(message[0] || 'Dữ liệu đăng ký không hợp lệ');
            }
          } else {
            setError(message || 'Dữ liệu đăng ký không hợp lệ');
          }
        } else {
          setError('Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.');
        }
      } else {
        setError('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="signup-page">
      {/* Left side - Editorial / Brand */}
      <div id="signup-editorial">
        <div id="signup-logo-row">
          <div id="signup-logo-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
              <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
            </svg>
          </div>
          <h1 className="text-xl font-bold text-[#001D45]">{configs.appNameShort}</h1>
        </div>

        <div id="signup-editorial-content">
          <h2 id="signup-main-title">
            Nâng tầm tiêu chuẩn <span className="text-[#0056D2]">Đánh giá Học thuật.</span>
          </h2>
          <p id="signup-main-desc">
            Tham gia cùng hàng ngàn giảng viên sử dụng {configs.appName} để tạo các bài thi chất lượng cao với độ chính xác của một học giả và tốc độ của công nghệ hiện đại.
          </p>

          <div id="signup-features">
            <div className="signup-feature-card">
              <div className="signup-feature-icon-wrapper bg-orange-50 text-orange-600">
                <SparklesIcon />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Ngân hàng câu hỏi thông minh</h4>
                <p className="text-sm text-gray-500">Các câu hỏi được lưu trữ đám mây an toàn, phân loại theo mục tiêu chương trình học.</p>
              </div>
            </div>
            
            <div className="signup-feature-card">
              <div className="signup-feature-icon-wrapper bg-blue-50 text-blue-600">
                <CheckIcon />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Chất lượng biên tập</h4>
                <p className="text-sm text-gray-500">Định dạng tự động đáp ứng các tiêu chuẩn bản thảo chuyên nghiệp.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-gray-400 text-sm font-medium">Xưởng thiết kế kỹ thuật số cho giảng viên © 2024</div>
      </div>

      {/* Right side - Form */}
      <div id="signup-form-side">
        <div id="signup-form-container">
          <div id="signup-form-header">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Tạo tài khoản cổng thông tin</h2>
            <p className="text-gray-500 text-sm">
              Truy cập không gian làm việc của học giả. Đã có tài khoản? 
              <Link to="/login" className="text-[#0056D2] font-bold border-b border-blue-100 hover:border-[#0056D2] ml-1">Đăng nhập tại đây</Link>
            </p>
          </div>

          <form id="signup-form" onSubmit={handleSubmit}>
            <Input
              label="Họ và tên"
              placeholder="GS. Nguyễn Văn A"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              icon={<UserIcon />}
            />
            
            <Input
              label="Email trường / Tổ chức"
              placeholder="ten@truong.edu.vn"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              icon={<EmailIcon />}
            />


            <Input
              label="Mật khẩu"
              placeholder="Tối thiểu 8 ký tự"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
              icon={<LockIcon />}
            />

            <div id="signup-terms-row">
              <input type="checkbox" id="terms" required className="w-4 h-4 rounded border-gray-300 text-[#0056D2] focus:ring-[#0056D2]" />
              <label htmlFor="terms" className="text-sm text-gray-500">
                Tôi đồng ý với <Link to="/ethics" className="text-[#0056D2] font-semibold">Thỏa thuận Đạo đức Học thuật</Link> và <Link to="/privacy" className="text-[#0056D2] font-semibold">Chính sách Bảo mật</Link>.
              </label>
            </div>

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Bắt đầu đăng ký →
            </Button>

            {error && <p className="text-center text-red-500 text-sm mt-4">{error}</p>}
          </form>

          <div id="signup-divider-row">
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-medium tracking-widest uppercase">Hoặc xác thực bằng</span></div>
            </div>

            <div id="signup-google-btn-wrapper">
              <a 
                href={configs.googleAuthUrl} 
                className="google-signup-btn"
              >
                <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                Tiếp tục với Google
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Icons specific to this page
const SparklesIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z"></path>
    <path d="M5 3l1 1"></path><path d="M19 3l-1 1"></path><path d="M5 19l1-1"></path><path d="M19 19l-1-1"></path>
  </svg>
);

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const EmailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
);


const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

export default Signup;
