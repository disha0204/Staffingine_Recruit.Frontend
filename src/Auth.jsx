import React, { useState } from 'react';
import { Globe, Mail, Lock, ChevronRight, ShieldCheck, UserCircle, Briefcase, Zap, ArrowLeft, KeyRound, CheckCircle } from 'lucide-react';
import API from './api';

export default function Auth({ onLogin }) {
    const [role, setRole] = useState('candidate');
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Forgot Password states
    const [forgotMode, setForgotMode] = useState(false);
    const [forgotStep, setForgotStep] = useState(1); // 1=email, 2=otp, 3=newPassword
    const [forgotEmail, setForgotEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);
    const [forgotSuccess, setForgotSuccess] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        onLogin(role, { username: email, password, role, mode: isLogin ? 'login' : 'register' });
    };

    // Forgot Password handlers
    const handleForgotSubmitEmail = async (e) => {
        e.preventDefault();
        setForgotLoading(true);
        try {
            await API.post('/auth/forgot-password', { email: forgotEmail });
            setForgotStep(2);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setForgotLoading(true);
        try {
            const res = await API.post('/auth/verify-otp', { email: forgotEmail, otp });
            if (res.data.verified) {
                setForgotStep(3);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Invalid OTP');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setForgotLoading(true);
        try {
            await API.post('/auth/reset-password', { email: forgotEmail, otp, newPassword });
            setForgotSuccess(true);
            setTimeout(() => {
                setForgotMode(false);
                setForgotStep(1);
                setForgotSuccess(false);
                setForgotEmail('');
                setOtp('');
                setNewPassword('');
            }, 2500);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setForgotLoading(false);
        }
    };

    // Forgot Password UI
    const renderForgotPassword = () => (
        <div className="w-full max-w-md space-y-8">
            <div className="text-left">
                <button onClick={() => { setForgotMode(false); setForgotStep(1); }} className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 hover:text-[#004A8D] transition-colors">
                    <ArrowLeft size={14} /> Back to Login
                </button>
                <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter mb-2 italic uppercase">
                    {forgotSuccess ? 'Done!' : forgotStep === 1 ? 'Reset Access' : forgotStep === 2 ? 'Verify OTP' : 'New Password'}
                </h2>
                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] mb-10">
                    {forgotStep === 1 ? 'Enter your registered email' : forgotStep === 2 ? 'Check your inbox for 6-digit code' : 'Set your new secure password'}
                </p>
            </div>

            {forgotSuccess ? (
                <div className="text-center py-8 space-y-4">
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle size={40} />
                    </div>
                    <p className="text-lg font-black text-slate-800">Password Reset Successful!</p>
                    <p className="text-sm text-slate-400 font-medium">Redirecting to login...</p>
                </div>
            ) : forgotStep === 1 ? (
                <form onSubmit={handleForgotSubmitEmail} className="space-y-6">
                    <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-[#004A8D] transition-all shadow-sm">
                        <Mail className="text-slate-400 mr-4" size={20} />
                        <input required type="email" placeholder="Your registered email" className="bg-transparent border-none outline-none w-full text-sm font-bold text-slate-700 placeholder:text-slate-300" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
                    </div>
                    <button type="submit" disabled={forgotLoading} className="w-full py-5 bg-[#004A8D] text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl hover:bg-[#003a70] transition-all flex items-center justify-center gap-3 text-xs disabled:opacity-50">
                        {forgotLoading ? 'Sending OTP...' : 'Send OTP'} <ChevronRight size={18} />
                    </button>
                </form>
            ) : forgotStep === 2 ? (
                <form onSubmit={handleVerifyOtp} className="space-y-6">
                    <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-[#E11D48] transition-all shadow-sm">
                        <KeyRound className="text-slate-400 mr-4" size={20} />
                        <input required placeholder="Enter 6-digit OTP" maxLength={6} className="bg-transparent border-none outline-none w-full text-2xl font-black text-slate-700 placeholder:text-slate-300 tracking-[8px] text-center" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} />
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold text-center">Code sent to <span className="text-[#004A8D] font-black">{forgotEmail}</span></p>
                    <button type="submit" disabled={forgotLoading || otp.length !== 6} className="w-full py-5 bg-[#E11D48] text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl hover:bg-[#BE123C] transition-all flex items-center justify-center gap-3 text-xs disabled:opacity-50">
                        {forgotLoading ? 'Verifying...' : 'Verify OTP'} <ChevronRight size={18} />
                    </button>
                </form>
            ) : (
                <form onSubmit={handleResetPassword} className="space-y-6">
                    <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-[#004A8D] transition-all shadow-sm">
                        <Lock className="text-slate-400 mr-4" size={20} />
                        <input required type="password" placeholder="New secure password" minLength={6} className="bg-transparent border-none outline-none w-full text-sm font-bold text-slate-700 placeholder:text-slate-300" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                    </div>
                    <button type="submit" disabled={forgotLoading} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-3 text-xs disabled:opacity-50">
                        {forgotLoading ? 'Resetting...' : 'Reset Password'} <ChevronRight size={18} />
                    </button>
                </form>
            )}

            {/* Step indicator */}
            {!forgotSuccess && (
                <div className="flex justify-center gap-3 pt-4">
                    {[1, 2, 3].map(step => (
                        <div key={step} className={`w-3 h-3 rounded-full transition-all ${forgotStep >= step ? 'bg-[#004A8D] scale-110' : 'bg-slate-200'}`} />
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-white flex flex-col md:flex-row font-sans">

            {/* LEFT SIDE: BRANDING & IMPACT (MNC Style) */}
            <div className="hidden md:flex md:w-1/2 bg-[#004A8D] relative overflow-hidden p-16 flex-col justify-between text-left">
                {/* Abstract Background Shapes */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#E11D48]/20 rounded-full -ml-20 -mb-20 blur-3xl"></div>

                <div className="relative z-10 flex items-center gap-3">
                    <div className="bg-white p-2 rounded-xl shadow-2xl shadow-blue-900/40">
                        <Globe size={32} className="text-[#004A8D]" />
                    </div>
                    <h1 className="text-2xl font-black tracking-tighter text-white uppercase italic">Staffingen LLC</h1>
                </div>

                <div className="relative z-10">
                    <h2 className="text-6xl font-black text-white leading-none tracking-tighter mb-6">
                        CONNECTING <br />
                        <span className="text-[#E11D48]">THE DOTS</span> <br />
                        GLOBALLY.
                    </h2>
                    <p className="text-blue-100/70 text-lg font-medium max-w-md">
                        The world's most advanced AI-driven recruitment engine for elite talent and global enterprises.
                    </p>
                </div>

                <div className="relative z-10 flex gap-8">
                    <div className="text-left">
                        <p className="text-white font-black text-2xl tracking-tighter">94%</p>
                        <p className="text-blue-200 text-[10px] font-bold uppercase tracking-widest">Automation Rate</p>
                    </div>
                    <div className="h-10 w-[1px] bg-white/20"></div>
                    <div className="text-left">
                        <p className="text-white font-black text-2xl tracking-tighter">1.5K+</p>
                        <p className="text-blue-200 text-[10px] font-bold uppercase tracking-widest">Global Placements</p>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: LOGIN or FORGOT PASSWORD */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 bg-[#F8FAFC]">
                {forgotMode ? renderForgotPassword() : (
                    <div className="w-full max-w-md space-y-8">
                        <div className="text-left">
                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2 italic uppercase">
                                {isLogin ? 'Authorize' : 'Onboard'}
                            </h2>
                            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] mb-10">
                                Staffingen Secure Gateway
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* ROLE SELECTOR */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1 text-left block">Identity Access Management</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button type="button" onClick={() => setRole('candidate')} className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all font-bold text-xs uppercase tracking-widest ${role === 'candidate' ? 'border-[#004A8D] bg-[#004A8D] text-white shadow-xl shadow-blue-100' : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'}`}>
                                        <UserCircle size={18} /> Candidate
                                    </button>
                                    <button type="button" onClick={() => setRole('admin')} className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all font-bold text-xs uppercase tracking-widest ${role === 'admin' ? 'border-[#E11D48] bg-[#E11D48] text-white shadow-xl shadow-rose-100' : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'}`}>
                                        <Briefcase size={18} /> Admin
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="group">
                                    <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-[#004A8D] focus-within:border-transparent transition-all shadow-sm">
                                        <Mail className="text-slate-400 mr-4" size={20} />
                                        <input required type="email" placeholder="Corporate ID / Email" className="bg-transparent border-none outline-none w-full text-sm font-bold text-slate-700 placeholder:text-slate-300" value={email} onChange={(e) => setEmail(e.target.value)} />
                                    </div>
                                </div>
                                <div className="group">
                                    <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-[#004A8D] focus-within:border-transparent transition-all shadow-sm">
                                        <Lock className="text-slate-400 mr-4" size={20} />
                                        <input required type="password" placeholder="Access Token / Password" className="bg-transparent border-none outline-none w-full text-sm font-bold text-slate-700 placeholder:text-slate-300" value={password} onChange={(e) => setPassword(e.target.value)} />
                                    </div>
                                </div>
                            </div>

                            {/* Forgot Password Link */}
                            {isLogin && (
                                <div className="text-right">
                                    <button type="button" onClick={() => setForgotMode(true)} className="text-[10px] font-black text-[#E11D48] uppercase tracking-widest hover:underline">
                                        Forgot Password?
                                    </button>
                                </div>
                            )}

                            <button type="submit" className="group w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-3 text-xs">
                                {isLogin ? 'Initiate Session' : 'Create Credentials'}
                                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </form>

                        <div className="pt-8 text-center border-t border-slate-100">
                            <button onClick={() => setIsLogin(!isLogin)} className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-[#004A8D] transition-colors">
                                {isLogin ? "Request New Account Access" : "Acknowledge Existing Profile"}
                            </button>
                        </div>

                        <div className="flex items-center justify-center gap-4 pt-4">
                            <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase">
                                <ShieldCheck size={12} /> SSL Encrypted
                            </div>
                            <div className="flex items-center gap-1.5 text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full uppercase">
                                <Zap size={12} /> MFA Protected
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}