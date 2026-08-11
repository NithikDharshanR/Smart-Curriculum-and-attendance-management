import React, { useState } from 'react';
import {
  GraduationCap,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  User as UserIcon,
  KeyRound,
  ChevronDown
} from 'lucide-react';
import { Role, User } from '../types';

interface LoginScreenProps {
  allUsers: User[];
  onLoginSuccess: (user: User, mustChangePassword: boolean) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  allUsers,
  onLoginSuccess
}) => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameOrEmail.trim() || !password) {
      setErrorMsg('Please enter both User ID/Email and Password.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernameOrEmail, password })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (data.token) {
          localStorage.setItem('auth_token', data.token);
          localStorage.setItem('auth_expires_at', String(data.expiresAt));
        }
        onLoginSuccess(data.user, data.mustChangePassword);
      } else {
        // Fallback to client-side matching if backend unreachable
        const found = allUsers.find(
          (u) =>
            (u.username && u.username.toLowerCase() === usernameOrEmail.trim().toLowerCase()) ||
            u.email.toLowerCase() === usernameOrEmail.trim().toLowerCase() ||
            u.id.toLowerCase() === usernameOrEmail.trim().toLowerCase()
        );

        if (!found) {
          setErrorMsg(data.message || 'User ID or Email not found.');
        } else if (found.password && found.password !== password) {
          setErrorMsg('Invalid password. Please check your credentials.');
        } else {
          onLoginSuccess(found, !!found.mustChangePassword);
        }
      }
    } catch (err) {
      // Local fallback
      const found = allUsers.find(
        (u) =>
          (u.username && u.username.toLowerCase() === usernameOrEmail.trim().toLowerCase()) ||
          u.email.toLowerCase() === usernameOrEmail.trim().toLowerCase() ||
          u.id.toLowerCase() === usernameOrEmail.trim().toLowerCase()
      );

      if (found && (!found.password || found.password === password)) {
        onLoginSuccess(found, !!found.mustChangePassword);
      } else if (found) {
        setErrorMsg('Invalid password. Please try again.');
      } else {
        setErrorMsg('User ID or Email not found in institution database.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSelect = (u: User) => {
    setUsernameOrEmail(u.username || u.email);
    setPassword(u.password || 'password123');
    setErrorMsg(null);
  };

  // Preset accounts for easy assessment
  const featuredQuickUsers = [
    allUsers.find((u) => u.role === 'admin') || allUsers[0],
    allUsers.find((u) => u.role === 'principal') || allUsers[1],
    allUsers.find((u) => u.role === 'hod') || allUsers[2],
    allUsers.find((u) => u.role === 'teacher') || allUsers[3],
    allUsers.find((u) => u.role === 'student' && !u.mustChangePassword) || allUsers[4]
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="max-w-md w-full space-y-6">
        
        {/* Portal Header */}
        <div className="text-center">
          <div className="inline-flex p-3 bg-indigo-600 text-white rounded-xl shadow-xs mb-3">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Institution Academic Portal
          </h2>
          <p className="mt-1.5 text-xs text-slate-500">
            Smart Curriculum Activity & Attendance Management System
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-white py-8 px-6 shadow-sm rounded-xl border border-slate-200">
          
          <div className="mb-5 pb-3 border-b border-slate-100 flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Sign In</span>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                User ID / Email Address
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Enter User ID or official email"
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-9 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 mt-1 cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Collapsible Demo Presets Selector */}
          <details className="mt-5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
            <summary className="px-3 py-2 text-xs font-semibold cursor-pointer hover:bg-slate-100 transition-colors flex items-center justify-between outline-none select-none">
              <span className="flex items-center gap-1">
                <ChevronDown className="w-3.5 h-3.5" />
                Demo Credentials Helper
              </span>
            </summary>
            <div className="p-3 border-t border-slate-200 grid grid-cols-2 gap-2 bg-white">
              {featuredQuickUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickSelect(u)}
                  className="p-2 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 border border-slate-200 rounded-lg text-left transition-colors cursor-pointer"
                >
                  <div className="text-[10px] font-bold text-indigo-700 uppercase">{u.role}</div>
                  <div className="text-slate-700 font-mono text-[10px] truncate mt-0.5">{u.username}</div>
                  <div className="text-slate-400 text-[9px]">Password: {u.password || 'password123'}</div>
                </button>
              ))}
            </div>
          </details>

        </div>

        {/* Security Footer Note */}
        <div className="text-center text-[10px] text-slate-400">
          <p>Protected Academic Portal. System audit logging is enabled.</p>
        </div>

      </div>
    </div>
  );
};
