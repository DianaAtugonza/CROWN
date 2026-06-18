import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { KeyRound, ShieldAlert, Lock, User, Info, ArrowRight, CornerDownRight } from 'lucide-react';

const Login = () => {
  const { login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isResetMode, setIsResetMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register: registerLogin, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm();
  const { register: registerReset, handleSubmit: handleResetSubmit, formState: { errors: resetErrors }, reset: resetResetForm } = useForm();

  const onLogin = async (data) => {
    setError('');
    setLoading(true);
    try {
      await login(data.username, data.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const onReset = async (data) => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const msg = await resetPassword(data.oldPassword, data.newPassword);
      setSuccess(msg || 'Password updated successfully! Log in with your new credentials.');
      setIsResetMode(false);
      resetResetForm();
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (role) => {
    let username = '';
    let password = '';
    if (role === 'Director') {
      username = 'director';
      password = 'Director@123';
    } else if (role === 'BranchManager') {
      username = 'manager';
      password = 'Manager@123';
    } else if (role === 'SalesAgent') {
      username = 'agent';
      password = 'Agent@123';
    }
    
    // Programmatically login for easy demonstration
    onLogin({ username, password });
  };

  return (
    <div className="flex min-h-screen bg-slate-950 items-center justify-center p-6 relative overflow-hidden">
      {/* Background neon glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brandIndigo/20 rounded-full blur-[120px] animate-pulse-slow pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brandBlue/20 rounded-full blur-[120px] animate-pulse-slow pointer-events-none"></div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 z-10">
        
        {/* Left column: Branding / Demo guides */}
        <div className="lg:col-span-5 flex flex-col justify-center text-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-4xl">👑</span>
            <h1 className="text-3xl font-black tracking-wider bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">CROWN STORES</h1>
          </div>
          <h2 className="text-xl font-bold mb-4 text-slate-200">Retail Management System (CSRMS)</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-8">
            Complete management system streamlining categories, barcode products, suppliers procurement, sales transactions, cashier balancing, and analytical reporting.
          </p>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-md">
            <div className="flex items-center gap-2 mb-4 text-brandIndigo font-semibold text-sm">
              <Info size={16} />
              <span>Demo Quick Sign In</span>
            </div>
            
            <p className="text-xs text-slate-400 mb-4">Click a role button below to automatically load credentials and log in:</p>
            
            <div className="space-y-2.5">
              <button
                onClick={() => fillCredentials('Director')}
                disabled={loading}
                className="flex items-center justify-between w-full p-3 text-left text-xs bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-xl transition-all group"
              >
                <div>
                  <span className="font-bold text-slate-200 block">Director Account</span>
                  <span className="text-slate-500 font-mono text-[10px]">View consolidated reports & graphs</span>
                </div>
                <ArrowRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => fillCredentials('BranchManager')}
                disabled={loading}
                className="flex items-center justify-between w-full p-3 text-left text-xs bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-xl transition-all group"
              >
                <div>
                  <span className="font-bold text-slate-200 block">Branch Manager Account</span>
                  <span className="text-slate-500 font-mono text-[10px]">Full catalog, procurement & balancing access</span>
                </div>
                <ArrowRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => fillCredentials('SalesAgent')}
                disabled={loading}
                className="flex items-center justify-between w-full p-3 text-left text-xs bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-xl transition-all group"
              >
                <div>
                  <span className="font-bold text-slate-200 block">Sales Agent Account</span>
                  <span className="text-slate-500 font-mono text-[10px]">Register cash transactions & POS terminal</span>
                </div>
                <ArrowRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Form login / password resets */}
        <div className="lg:col-span-7 flex items-center justify-center">
          <div className="w-full max-w-md p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-xl shadow-2xl">
            
            {/* Notifications */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 mb-6 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl">
                <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-start gap-2.5 p-3.5 mb-6 text-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
                <KeyRound size={18} className="shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {!isResetMode ? (
              // Login Panel
              <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-5">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-slate-100">Sign In</h3>
                  <p className="text-slate-400 text-xs mt-1">Provide your credentials to unlock dashboard access.</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Username</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. manager"
                      className="w-full pl-10 pr-4 py-3 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-sm focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-600"
                      {...registerLogin('username', { required: 'Username is required' })}
                    />
                  </div>
                  {loginErrors.username && <p className="text-[10px] text-red-400 font-bold">{loginErrors.username.message}</p>}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-400">Password</label>
                    <button
                      type="button"
                      onClick={() => setIsResetMode(true)}
                      className="text-[11px] text-brandIndigo font-bold hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-sm focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-600"
                      {...registerLogin('password', { required: 'Password is required' })}
                    />
                  </div>
                  {loginErrors.password && <p className="text-[10px] text-red-400 font-bold">{loginErrors.password.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 text-slate-100 font-bold rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all mt-6"
                >
                  {loading ? 'Authenticating...' : 'Enter Dashboard'}
                </button>
              </form>
            ) : (
              // Reset Password Panel
              <form onSubmit={handleResetSubmit(onReset)} className="space-y-5">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-slate-100">Reset Password</h3>
                  <p className="text-slate-400 text-xs mt-1">Re-verify security credentials to configure a new access code.</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Current Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="password"
                      placeholder="Enter old password"
                      className="w-full pl-10 pr-4 py-3 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-sm focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-600"
                      {...registerReset('oldPassword', { required: 'Old password is required' })}
                    />
                  </div>
                  {resetErrors.oldPassword && <p className="text-[10px] text-red-400 font-bold">{resetErrors.oldPassword.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">New Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="password"
                      placeholder="Enter new password"
                      className="w-full pl-10 pr-4 py-3 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-sm focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-600"
                      {...registerReset('newPassword', { 
                        required: 'New password is required',
                        minLength: { value: 6, message: 'Password must be at least 6 characters' }
                      })}
                    />
                  </div>
                  {resetErrors.newPassword && <p className="text-[10px] text-red-400 font-bold">{resetErrors.newPassword.message}</p>}
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsResetMode(false);
                      setError('');
                      setSuccess('');
                    }}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-all text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold rounded-xl shadow-lg transition-all text-sm"
                  >
                    {loading ? 'Saving...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
