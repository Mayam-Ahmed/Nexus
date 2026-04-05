import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircleDollarSign, Building2, LogIn, AlertCircle, Shield, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { users } from '../../data/users';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { UserRole } from '../../types';

const getPasswordStrength = (password: string) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { score, label: 'Very Weak', color: 'bg-red-500' };
  if (score === 2) return { score, label: 'Weak', color: 'bg-orange-400' };
  if (score === 3) return { score, label: 'Fair', color: 'bg-yellow-400' };
  if (score === 4) return { score, label: 'Strong', color: 'bg-blue-500' };
  return { score, label: 'Very Strong', color: 'bg-green-500' };
};

export const LoginPage: React.FC = () => {
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('entrepreneur');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState<string | null>(null);
  const otpRefs = [
    React.createRef<HTMLInputElement>(), React.createRef<HTMLInputElement>(),
    React.createRef<HTMLInputElement>(), React.createRef<HTMLInputElement>(),
    React.createRef<HTMLInputElement>(), React.createRef<HTMLInputElement>(),
  ];

  const { login } = useAuth();
  const navigate = useNavigate();
  const strength = getPasswordStrength(password);

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 800));
      const found = users.find(u => u.email === email && u.role === role);
      if (!found) throw new Error('Invalid email or role combination');
      setStep('2fa');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (idx: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
    if (val && idx < 5) otpRefs[idx + 1].current?.focus();
  };

  const handleOtpKey = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs[idx - 1].current?.focus();
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    const code = otp.join('');
    if (code.length < 6) { setOtpError('Please enter all 6 digits'); return; }
    setIsLoading(true);
    try {
      await login(email, password, role);
      navigate(role === 'entrepreneur' ? '/dashboard/entrepreneur' : '/dashboard/investor');
    } catch (err) {
      setOtpError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (userRole: UserRole) => {
    setEmail(userRole === 'entrepreneur' ? 'sarah@techwave.io' : 'michael@vcinnovate.com');
    setPassword('password123');
    setRole(userRole);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-white" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 7H4C2.89543 7 2 7.89543 2 9V19C2 20.1046 2.89543 21 4 21H20C21.1046 21 22 20.1046 22 19V9C22 7.89543 21.1046 7 20 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 21V5C16 3.89543 15.1046 3 14 3H10C8.89543 3 8 3.89543 8 5V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
        <h2 className="mt-5 text-center text-3xl font-extrabold text-gray-900">
          {step === 'credentials' ? 'Sign in to Business Nexus' : 'Two-Factor Authentication'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {step === 'credentials'
            ? <><span>Don't have an account? </span><Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">Sign up</Link></>
            : <span className="text-gray-500">Enter the 6-digit code sent to your email</span>
          }
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10">
          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {['credentials', '2fa'].map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition ${
                  step === s ? 'bg-primary-100 text-primary-700' :
                  (step === '2fa' && s === 'credentials') ? 'bg-green-100 text-green-700' :
                  'bg-gray-100 text-gray-400'}`}>
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold ${
                    step === s ? 'bg-primary-600 text-white' :
                    (step === '2fa' && s === 'credentials') ? 'bg-green-600 text-white' :
                    'bg-gray-300 text-gray-500'}`}>{i + 1}</span>
                  {s === 'credentials' ? 'Credentials' : '2FA Verify'}
                </div>
                {i === 0 && <div className="flex-1 h-px bg-gray-200" />}
              </React.Fragment>
            ))}
          </div>

          {step === 'credentials' ? (
            <form onSubmit={handleCredentials} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">I am a...</label>
                <div className="grid grid-cols-2 gap-3">
                  {([['entrepreneur', Building2, 'Entrepreneur'], ['investor', CircleDollarSign, 'Investor']] as const).map(([r, Icon, label]) => (
                    <button key={r} type="button" onClick={() => setRole(r as UserRole)}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 text-sm font-medium transition ${
                        role === r ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                      <Icon size={18} /> {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required fullWidth />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Input type={showPassword ? 'text' : 'password'} value={password}
                    onChange={e => setPassword(e.target.value)} placeholder="••••••••" required fullWidth />
                  <button type="button" onClick={() => setShowPassword(o => !o)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className={`flex-1 h-1.5 rounded-full transition-all ${i <= strength.score ? strength.color : 'bg-gray-200'}`} />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${strength.score <= 2 ? 'text-red-500' : strength.score === 3 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {strength.label}
                    </p>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" className="rounded border-gray-300" /> Remember me
                </label>
                <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-500 font-medium">Forgot password?</Link>
              </div>
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-200 text-red-700 text-sm">
                  <AlertCircle size={16} />{error}
                </div>
              )}
              <Button type="submit" fullWidth isLoading={isLoading} leftIcon={<LogIn size={18} />}>Continue</Button>
              <div className="border-t border-gray-200 pt-4">
                <p className="text-xs text-center text-gray-400 mb-2">Demo accounts</p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => fillDemo('entrepreneur')}
                    className="text-xs py-2 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">Demo Entrepreneur</button>
                  <button type="button" onClick={() => fillDemo('investor')}
                    className="text-xs py-2 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">Demo Investor</button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerify2FA} className="space-y-5">
              <div className="flex justify-center mb-2">
                <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center">
                  <Shield size={28} className="text-primary-600" />
                </div>
              </div>
              <p className="text-center text-sm text-gray-600">A 6-digit code has been sent to <strong>{email}</strong></p>
              <p className="text-center text-xs text-gray-400">(Demo: enter any 6 digits)</p>
              <div className="flex justify-center gap-2">
                {otp.map((digit, i) => (
                  <input key={i} ref={otpRefs[i]} type="text" inputMode="numeric" maxLength={1} value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKey(i, e)}
                    className="w-11 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition" />
                ))}
              </div>
              {otpError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg text-red-700 text-sm">
                  <AlertCircle size={16} />{otpError}
                </div>
              )}
              <Button type="submit" fullWidth isLoading={isLoading} leftIcon={<Shield size={18} />}>Verify & Sign In</Button>
              <button type="button" onClick={() => setStep('credentials')}
                className="w-full text-sm text-gray-500 hover:text-gray-700 text-center">← Back to credentials</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
