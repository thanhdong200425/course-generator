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
      setError('Full name is required');
      setIsLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setError('Please enter your email');
      setIsLoading(false);
      return;
    }
    if (!formData.password.trim()) {
      setError('Please enter your password');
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
          setError('This email is already registered');
        } else if (status === 400) {
          const message = data.message;
          if (Array.isArray(message)) {
            if (message.some(m => m.includes('longer than or equal to 8 characters'))) {
              setError('Password must be at least 8 characters long');
            } else if (message.some(m => m.includes('must be an email'))) {
              setError('Invalid email format');
            } else {
              setError(message[0] || 'Invalid registration data');
            }
          } else {
            setError(message || 'Invalid registration data');
          }
        } else {
          setError('A server error occurred. Please try again later.');
        }
      } else {
        setError('Could not connect to the server. Please check your network connection.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="signup-page" className="font-sans">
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
            Elevating the Standards of <span className="text-[#0056D2]">Academic Assessment.</span>
          </h2>
          <p id="signup-main-desc">
            Join thousands of instructors using {configs.appName} to create high-quality exams with scholarly precision and modern efficiency.
          </p>

          <div id="signup-features">
            <div className="signup-feature-card">
              <div className="signup-feature-icon-wrapper bg-orange-50 text-orange-600">
                <SparklesIcon />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Intelligent Question Bank</h4>
                <p className="text-sm text-gray-500">Securely stored cloud assets, categorized by curriculum objectives.</p>
              </div>
            </div>
            
            <div className="signup-feature-card">
              <div className="signup-feature-icon-wrapper bg-blue-50 text-blue-600">
                <CheckIcon />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Editorial Excellence</h4>
                <p className="text-sm text-gray-500">Automatic formatting that meets professional manuscript standards.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-gray-400 text-sm font-medium">Digital design studio for educators © 2024</div>
      </div>

      {/* Right side - Form */}
      <div id="signup-form-side">
        <div id="signup-form-container">
          <div id="signup-form-header">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Create Portal Account</h2>
            <p className="text-gray-500 text-sm">
              Access your scholarly workspace. Already have an account? 
              <Link to="/login" className="text-[#0056D2] font-bold border-b border-blue-100 hover:border-[#0056D2] ml-1">Sign in here</Link>
            </p>
          </div>

          <form id="signup-form" onSubmit={handleSubmit}>
            <Input
              label="Full Name"
              placeholder="Prof. John Doe"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              icon={<UserIcon />}
            />
            
            <Input
              label="Institutional Email"
              placeholder="john.doe@university.edu"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              icon={<EmailIcon />}
            />

            <Input
              label="Password"
              placeholder="Minimum 8 characters"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
              icon={<LockIcon />}
            />

            <div id="signup-terms-row">
              <input type="checkbox" id="terms" required className="w-4 h-4 rounded border-gray-300 text-[#0056D2] focus:ring-[#0056D2]" />
              <label htmlFor="terms" className="text-sm text-gray-500">
                I agree to the <Link to="/ethics" className="text-[#0056D2] font-semibold">Academic Ethics Agreement</Link> and <Link to="/privacy" className="text-[#0056D2] font-semibold">Privacy Policy</Link>.
              </label>
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold shadow-lg shadow-blue-100" isLoading={isLoading}>
              Start Registration →
            </Button>

            {error && <p className="text-center text-red-500 text-sm mt-4">{error}</p>}
          </form>

          <div id="signup-divider-row">
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-medium tracking-widest uppercase">Or authenticate with</span></div>
            </div>

            <div id="signup-google-btn-wrapper">
              <a 
                href={configs.googleAuthUrl} 
                className="google-signup-btn h-12 rounded-xl border border-gray-200 flex items-center justify-center gap-3 font-semibold text-gray-700 hover:bg-gray-50 transition-all"
              >
                <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                Continue with Google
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
