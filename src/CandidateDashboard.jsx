import React, { useState, useEffect } from 'react';
import { Globe, User, FileText, Phone, CheckCircle, Clock, Search, Award, Briefcase, ChevronRight, RefreshCw, LogOut } from 'lucide-react';
import API from './api';
import JobForm from './JobForm';

const STATUS_STEPS = ['Pending', 'Screening', 'Interviewing', 'Hired'];

function StatusProgress({ status }) {
    const currentIndex = STATUS_STEPS.indexOf(status);
    const isRejected = status === 'Rejected';

    return (
        <div className="relative">
            {isRejected ? (
                <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
                    <p className="text-red-500 font-black text-sm uppercase tracking-widest">Application Closed</p>
                    <p className="text-red-400 text-xs mt-1 font-medium">We encourage you to apply for other openings</p>
                </div>
            ) : (
                <div className="flex items-center justify-between gap-0">
                    {STATUS_STEPS.map((step, i) => (
                        <React.Fragment key={step}>
                            <div className="flex flex-col items-center flex-1">
                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-xs font-black transition-all
                                    ${i <= currentIndex ? 'bg-[#004A8D] text-white shadow-lg shadow-blue-200' : 'bg-slate-100 text-slate-400'}`}>
                                    {i <= currentIndex ? <CheckCircle size={18} /> : i + 1}
                                </div>
                                <p className={`text-[9px] md:text-[10px] font-black uppercase tracking-widest mt-2 ${i <= currentIndex ? 'text-[#004A8D]' : 'text-slate-300'}`}>{step}</p>
                            </div>
                            {i < STATUS_STEPS.length - 1 && (
                                <div className={`flex-1 h-1 rounded-full -mt-5 mx-1 ${i < currentIndex ? 'bg-[#004A8D]' : 'bg-slate-100'}`} />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function CandidateDashboard({ onLogout }) {
    const [activeTab, setActiveTab] = useState('applications');
    const [applications, setApplications] = useState([]);
    const [profile, setProfile] = useState({ email: '', phone: '' });
    const [phoneInput, setPhoneInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState('');

    const userEmail = localStorage.getItem('userEmail') || '';

    useEffect(() => {
        if (userEmail) {
            fetchData();
        } else {
            setLoading(false);
        }
    }, [userEmail]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [appsRes, profileRes] = await Promise.all([
                API.get(`/candidate/applications?email=${userEmail}`),
                API.get(`/candidate/profile?email=${userEmail}`)
            ]);
            setApplications(appsRes.data);
            setProfile(profileRes.data);
            setPhoneInput(profileRes.data.phone || '');
        } catch (err) {
            console.error('Failed to fetch candidate data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await API.put('/candidate/profile', { email: userEmail, phone: phoneInput });
            setSaveMsg('Profile updated!');
            setTimeout(() => setSaveMsg(''), 3000);
        } catch (err) {
            alert('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { id: 'applications', label: 'My Applications', icon: FileText },
        { id: 'apply', label: 'Apply Now', icon: Briefcase },
        { id: 'profile', label: 'My Profile', icon: User },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-sans">
            {/* Header */}
            <nav className="bg-white border-b border-slate-100 px-4 md:px-12 py-4 md:py-5 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="bg-[#004A8D] p-2 rounded-xl text-white shadow-lg shadow-blue-900/20"><Globe size={22} /></div>
                    <div>
                        <h1 className="text-lg md:text-xl font-black tracking-tight text-[#004A8D] leading-none uppercase italic">STAFFINGEN</h1>
                        <p className="text-[8px] md:text-[9px] text-slate-400 font-black tracking-[0.2em] uppercase mt-1">Candidate Portal</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className="hidden md:block text-[10px] font-black text-slate-400 uppercase tracking-widest">{userEmail}</span>
                    <button onClick={onLogout} className="flex items-center gap-2 bg-slate-900 text-white px-4 md:px-5 py-2 md:py-2.5 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest hover:bg-black transition-all">
                        <LogOut size={14} /> Logout
                    </button>
                </div>
            </nav>

            {/* Tab Navigation */}
            <div className="max-w-5xl mx-auto px-4 md:px-8 pt-6 md:pt-8">
                <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab.id
                                ? 'bg-[#004A8D] text-white shadow-xl'
                                : 'bg-white text-slate-400 border border-slate-100 hover:border-slate-200'
                                }`}>
                            <tab.icon size={16} /> {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-10">
                {/* Applications Tab */}
                {activeTab === 'applications' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Application Tracker</h2>
                            <button onClick={fetchData} className="p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-400"><RefreshCw size={18} /></button>
                        </div>

                        {loading ? (
                            <div className="text-center py-16 text-slate-400 font-bold">Loading applications...</div>
                        ) : applications.length === 0 ? (
                            <div className="bg-white rounded-[30px] p-10 md:p-16 text-center border border-slate-100 shadow-sm">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Briefcase size={32} className="text-slate-300" />
                                </div>
                                <h3 className="text-xl font-black text-slate-800 mb-2">No Applications Yet</h3>
                                <p className="text-slate-400 text-sm font-medium mb-6">Start your journey by applying to one of our open positions.</p>
                                <button onClick={() => setActiveTab('apply')} className="bg-[#004A8D] text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                                    Browse & Apply <ChevronRight size={14} className="inline ml-1" />
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {applications.map(app => (
                                    <div key={app.id} className="bg-white rounded-[24px] md:rounded-[30px] border border-slate-100 shadow-sm overflow-hidden">
                                        <div className="p-5 md:p-8 border-b border-slate-50">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Application #{app.id}</p>
                                                    <h3 className="text-lg md:text-xl font-black text-slate-900 tracking-tight">{app.desiredRole}</h3>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {app.matchPercent != null && (
                                                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase ${app.matchPercent >= 80 ? 'bg-emerald-50 text-emerald-600' : app.matchPercent >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-500'
                                                            }`}>
                                                            <Award size={12} /> {app.matchPercent}% Match
                                                        </div>
                                                    )}
                                                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${app.status === 'Hired' ? 'bg-emerald-50 text-emerald-600' :
                                                        app.status === 'Rejected' ? 'bg-red-50 text-red-500' :
                                                            app.status === 'Interviewing' ? 'bg-blue-50 text-blue-600' :
                                                                'bg-slate-50 text-slate-500'
                                                        }`}>{app.status}</span>
                                                </div>
                                            </div>
                                            <StatusProgress status={app.status} />
                                        </div>
                                        <div className="px-5 md:px-8 py-4 bg-slate-50/50 flex flex-wrap gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            <span className="flex items-center gap-1.5"><Clock size={12} /> Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                                            {app.extractedSkills && app.extractedSkills !== 'N/A' && (
                                                <span className="flex items-center gap-1.5"><Search size={12} /> Skills: {app.extractedSkills}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Apply Tab */}
                {activeTab === 'apply' && (
                    <JobForm />
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="max-w-lg mx-auto">
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter italic uppercase mb-8">My Profile</h2>
                        <div className="bg-white rounded-[30px] p-8 md:p-10 border border-slate-100 shadow-sm space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Email Address</label>
                                <div className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-500">{userEmail}</div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Phone Number</label>
                                <input
                                    type="tel"
                                    value={phoneInput}
                                    onChange={(e) => setPhoneInput(e.target.value)}
                                    placeholder="+1 (555) 000-0000"
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium transition-all"
                                />
                            </div>
                            <button onClick={handleSaveProfile} disabled={saving}
                                className="w-full py-4 bg-[#004A8D] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50">
                                {saving ? 'Saving...' : 'Update Profile'}
                            </button>
                            {saveMsg && (
                                <div className="flex items-center justify-center gap-2 text-emerald-600 font-black text-xs">
                                    <CheckCircle size={16} /> {saveMsg}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="text-center py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                © 2026 STAFFINGEN LLC | Candidate Self-Service Portal
            </footer>
        </div>
    );
}
