
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { UserRole } from '../types';
import { HardHat, Mail, Lock, User as UserIcon, ArrowRight, Loader2, AlertCircle, Info } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, signUp } = useStore();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.STAFF);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (isSignUp) {
      const result = await signUp(email, password, fullName, selectedRole);
      if (result.success) {
        setSuccessMsg('Account created. You can now sign in.');
        setIsSignUp(false);
        setPassword('');
      } else {
        setError(result.error || 'Registration failed.');
      }
    } else {
      const result = await login(email, password);
      if (result.success) {
        const { currentUser } = useStore.getState();
        if (currentUser?.role === UserRole.ADMIN) navigate('/admin/dashboard');
        else if (currentUser?.role === UserRole.COORDINATOR) navigate('/coordinator/dashboard');
        else navigate('/staff/my-jobs');
      } else {
        setError(result.error || 'Check your email and password.');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0b0d] flex items-center justify-center p-6 relative">
      <div className="w-full max-w-[940px] grid grid-cols-1 lg:grid-cols-2 rounded-[2rem] shadow-2xl border border-white/5 overflow-hidden z-10">
        
        {/* Branding Panel */}
        <div className="hidden lg:flex flex-col justify-center p-12 bg-[#14161a] border-r border-white/5">
           <div className="h-14 w-14 bg-indigo-600 rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-indigo-500/10">
             <HardHat className="text-white h-7 w-7" />
           </div>
           <h1 className="text-4xl font-bold text-white tracking-tight leading-tight mb-4">BuildFlow</h1>
           <p className="text-slate-400 text-base font-medium max-w-[280px]">Simple, powerful job management for site staff and office teams.</p>
           
           <div className="mt-12 space-y-4">
              <div className="flex items-center space-x-3 text-slate-500 text-sm font-medium">
                 <div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div>
                 <span>Real-time site updates</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-500 text-sm font-medium">
                 <div className="h-1.5 w-1.5 rounded-full bg-indigo-500"></div>
                 <span>Automated client reports</span>
              </div>
           </div>
        </div>

        {/* Auth Form Panel */}
        <div className="p-10 lg:p-14 flex flex-col justify-center bg-[#0d0e11]">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white tracking-tight">{isSignUp ? 'Create an account' : 'Welcome back'}</h2>
            <p className="text-slate-500 text-sm mt-1">{isSignUp ? 'Join your site team dashboard.' : 'Sign in to access your dashboard.'}</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Full name</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full bg-[#14161a] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all" placeholder="John Smith" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#14161a] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all" placeholder="john@apexgroup.com" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#14161a] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all" placeholder="Min. 8 characters" />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Your role</label>
                <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value as UserRole)} className="w-full bg-[#14161a] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all">
                  <option value={UserRole.STAFF}>Field Staff</option>
                  <option value={UserRole.COORDINATOR}>Site Coordinator</option>
                </select>
              </div>
            )}

            {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold flex items-center"><AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />{error}</div>}
            {successMsg && <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold flex items-center"><Info className="h-4 w-4 mr-2 flex-shrink-0" />{successMsg}</div>}

            <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-500/10 hover:bg-indigo-700 transition-all active:scale-[0.98] flex items-center justify-center mt-2">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>{isSignUp ? 'Create account' : 'Sign in'} <ArrowRight className="h-4 w-4 ml-2" /></>}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <button onClick={() => setIsSignUp(!isSignUp)} className="text-xs font-bold text-slate-500 hover:text-white transition-colors">
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
