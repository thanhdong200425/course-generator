import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { authService } from '../../services/auth.service';
import { configs } from '../../configs';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!email.trim()) {
      setError('Please enter your email');
      setIsLoading(false);
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password');
      setIsLoading(false);
      return;
    }

    try {
      await authService.login({ email, password });
      navigate('/dashboard');
    } catch (err: any) {
      const response = err.response;
      if (response) {
        const { status, data } = response;
        if (status === 401) {
          setError('Invalid email or password');
        } else if (status === 400) {
          const message = data.message;
          if (Array.isArray(message) && message.some(m => m.includes('longer than or equal to 8 characters'))) {
            setError('Password must be at least 8 characters long');
          } else {
            setError(message || 'Invalid request');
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
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-4 font-sans">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="w-12 h-12 bg-[#0056D2] rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-200">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
            <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-[#001D45] mb-1">{configs.appName}</h1>
        <p className="text-gray-500">Digital Academic Portal</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 w-full max-w-[480px] p-8 border border-gray-100">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h2>
          <p className="text-gray-500 text-sm">Please enter your academic credentials to continue.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Email Address"
            placeholder="scholar@university.edu"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            icon={<EmailIcon />}
          />

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-gray-700 uppercase tracking-wider">Password</label>
              <Link to="/forgot-password" title="Forgot password?" className="text-sm text-[#0056D2] font-semibold hover:underline">Forgot password?</Link>
            </div>
            <Input
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              icon={<LockIcon />}
            />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="remember" className="w-4 h-4 rounded border-gray-300 text-[#0056D2] focus:ring-[#0056D2]" />
            <label htmlFor="remember" className="text-sm text-gray-600">Keep me logged in on this device</label>
          </div>

          <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold shadow-lg shadow-blue-100" isLoading={isLoading}>
            Sign In →
          </Button>

          {error && <p className="text-center text-red-500 text-sm">{error}</p>}
        </form>

        <div className="mt-8 space-y-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-medium tracking-widest">Or sign in with</span></div>
          </div>

          <a 
            href={configs.googleAuthUrl} 
            className="w-full h-12 border border-gray-200 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors font-semibold text-gray-700"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Continue with Google
          </a>

          <p className="text-center text-sm text-gray-500 pt-2">
            New to Graduation? <Link to="/signup" className="text-[#0056D2] font-bold border-b-2 border-blue-100 hover:border-[#0056D2] transition-colors pb-0.5 ml-1">Create an account</Link>
          </p>
        </div>
      </div>

      <footer className="mt-12 flex gap-8 text-xs text-gray-400 font-medium uppercase tracking-widest">
        <Link to="/privacy" className="hover:text-gray-600">Privacy Policy</Link>
        <Link to="/support" className="hover:text-gray-600">Faculty Support</Link>
        <span>EST. 2024</span>
      </footer>

    </div>
  );
};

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

export default Login;
