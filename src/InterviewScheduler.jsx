import React, { useState, useEffect } from 'react';
import { Calendar, Clock, FileText, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import API from './api';

export default function InterviewScheduler() {
    const [interviews, setInterviews] = useState([]);
    const [applications, setApplications] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        applicationId: '',
        candidateName: '',
        interviewDate: '',
        interviewTime: '',
        notes: ''
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [intRes, appRes] = await Promise.all([
                API.get('/interviews'),
                API.get('/applications')
            ]);
            setInterviews(intRes.data);
            setApplications(appRes.data);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/interviews/schedule', form);
            setShowForm(false);
            setForm({ applicationId: '', candidateName: '', interviewDate: '', interviewTime: '', notes: '' });
            fetchData();
        } catch (err) {
            console.error('Failed to schedule interview:', err);
        }
    };

    const deleteInterview = async (id) => {
        try {
            await API.delete(`/interviews/${id}`);
            setInterviews(prev => prev.filter(i => i.id !== id));
        } catch (err) {
            console.error('Failed to delete interview:', err);
        }
    };

    const handleAppSelect = (e) => {
        const appId = e.target.value;
        const app = applications.find(a => a.id === parseInt(appId));
        setForm({
            ...form,
            applicationId: appId,
            candidateName: app ? app.name : ''
        });
    };

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004A8D]"></div>
        </div>
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="font-black text-lg md:text-xl text-[#0F172A] uppercase italic flex items-center gap-3">
                    <div className="w-2 h-6 bg-[#004A8D] rounded-full"></div>
                    Interview Calendar
                </h3>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-[#004A8D] text-white px-5 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-lg hover:scale-105 transition-all"
                >
                    <Plus size={16} /> Schedule Interview
                </button>
            </div>

            {/* Schedule Form */}
            {showForm && (
                <div className="bg-white rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-xl p-6 md:p-10 animate-in slide-in-from-top-4 duration-300">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Select Candidate</label>
                                <select
                                    required
                                    value={form.applicationId}
                                    onChange={handleAppSelect}
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium"
                                >
                                    <option value="">Choose a candidate...</option>
                                    {applications.map(app => (
                                        <option key={app.id} value={app.id}>{app.name} — {app.desiredRole}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Candidate Name</label>
                                <input
                                    readOnly
                                    value={form.candidateName}
                                    className="w-full p-4 bg-slate-100 border border-slate-200 rounded-2xl text-sm font-medium text-slate-500"
                                    placeholder="Auto-filled"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                                    <Calendar size={12} /> Interview Date
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={form.interviewDate}
                                    onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                                    <Clock size={12} /> Interview Time
                                </label>
                                <input
                                    type="time"
                                    required
                                    value={form.interviewTime}
                                    onChange={(e) => setForm({ ...form, interviewTime: e.target.value })}
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                                <FileText size={12} /> Notes
                            </label>
                            <textarea
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                rows={3}
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium resize-none"
                                placeholder="Interview agenda, round details..."
                            />
                        </div>

                        <div className="flex gap-4">
                            <button type="submit" className="flex items-center gap-2 bg-[#E11D48] text-white px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                                <CheckCircle2 size={16} /> Confirm Schedule
                            </button>
                            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Interview List */}
            {interviews.length === 0 ? (
                <div className="bg-white rounded-[30px] md:rounded-[40px] border border-slate-100 p-12 md:p-20 text-center text-slate-400">
                    <Calendar size={48} className="mx-auto mb-4 opacity-30" />
                    <p className="font-bold">No interviews scheduled</p>
                    <p className="text-xs mt-2">Click "Schedule Interview" to get started</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    {interviews.map(interview => (
                        <div key={interview.id} className="bg-white rounded-[24px] md:rounded-[30px] border border-slate-100 p-5 md:p-8 shadow-sm hover:shadow-xl transition-all group">
                            <div className="flex justify-between items-start mb-4 md:mb-6">
                                <div>
                                    <h4 className="font-black text-base md:text-lg text-slate-800 tracking-tight">{interview.candidateName}</h4>
                                    <p className="text-[10px] font-black text-[#004A8D] uppercase tracking-widest mt-1">Application #{interview.applicationId}</p>
                                </div>
                                <button
                                    onClick={() => deleteInterview(interview.id)}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-xl hover:bg-red-50 text-red-400"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-3 md:gap-4">
                                <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-xl text-xs font-bold">
                                    <Calendar size={14} /> {interview.interviewDate}
                                </div>
                                <div className="flex items-center gap-2 bg-purple-50 text-purple-700 px-3 py-2 rounded-xl text-xs font-bold">
                                    <Clock size={14} /> {interview.interviewTime}
                                </div>
                            </div>
                            {interview.notes && (
                                <p className="mt-4 text-sm text-slate-500 font-medium bg-slate-50 p-3 rounded-xl">{interview.notes}</p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
