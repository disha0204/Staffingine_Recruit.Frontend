import React, { useState, useEffect } from 'react';
import { Plus, Briefcase, MapPin, DollarSign, Edit3, Trash2, X, CheckCircle, Search, Users, ToggleLeft, ToggleRight, Clock, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import API from './api';

export default function JobManagement() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingJob, setEditingJob] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('all'); // all, active, inactive
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: '', description: '', salaryRange: '', location: '', skills: ''
    });

    useEffect(() => { fetchJobs(); }, []);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await API.get('/jobs/openings/all');
            setJobs(res.data);
        } catch (err) {
            console.error('Failed to fetch jobs:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCreate = () => {
        setEditingJob(null);
        setFormData({ title: '', description: '', salaryRange: '', location: '', skills: '' });
        setShowForm(true);
    };

    const handleOpenEdit = (job) => {
        setEditingJob(job);
        setFormData({
            title: job.title || '',
            description: job.description || '',
            salaryRange: job.salaryRange || '',
            location: job.location || '',
            skills: job.skills || ''
        });
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingJob) {
                await API.put(`/jobs/openings/${editingJob.id}`, { ...formData, active: editingJob.active });
            } else {
                await API.post('/jobs/openings', formData);
            }
            setShowForm(false);
            setEditingJob(null);
            setFormData({ title: '', description: '', salaryRange: '', location: '', skills: '' });
            fetchJobs();
        } catch (err) {
            alert('Failed to save: ' + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (job) => {
        try {
            if (job.active) {
                await API.delete(`/jobs/openings/${job.id}`);
            } else {
                await API.put(`/jobs/openings/${job.id}`, { ...job, active: true });
            }
            fetchJobs();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const handleDelete = async (job) => {
        if (!window.confirm(`Permanently deactivate "${job.title}"?`)) return;
        try {
            await API.delete(`/jobs/openings/${job.id}`);
            fetchJobs();
        } catch (err) {
            alert('Failed to delete');
        }
    };

    // Filtered & searched jobs
    const filteredJobs = jobs.filter(job => {
        const matchesFilter = filter === 'all' || (filter === 'active' ? job.active : !job.active);
        const matchesSearch = !searchQuery ||
            job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.skills?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.location?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const activeCount = jobs.filter(j => j.active).length;
    const inactiveCount = jobs.filter(j => !j.active).length;

    return (
        <div className="text-left">
            {/* Header & Stats */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                <div>
                    <span className="text-[#E11D48] text-[11px] font-black uppercase tracking-[0.3em] mb-2 block border-l-4 border-[#E11D48] pl-4 leading-none italic">Talent Acquisition</span>
                    <h2 className="text-3xl md:text-4xl font-black text-[#0F172A] tracking-tighter italic uppercase">Job Mandates</h2>
                </div>
                <button onClick={handleOpenCreate} className="flex items-center gap-2 bg-[#004A8D] text-white px-6 py-3.5 rounded-2xl font-black text-[10px] shadow-2xl hover:scale-105 transition-all uppercase tracking-widest">
                    <Plus size={16} /> Create New Mandate
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4 md:gap-8 mb-8">
                <div className="bg-white p-5 md:p-8 rounded-[24px] border border-slate-100 shadow-sm text-center">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-blue-50 text-[#004A8D] flex items-center justify-center mx-auto mb-3"><Briefcase size={20} /></div>
                    <p className="text-2xl md:text-3xl font-black text-[#0F172A]">{jobs.length}</p>
                    <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Jobs</p>
                </div>
                <div className="bg-white p-5 md:p-8 rounded-[24px] border border-slate-100 shadow-sm text-center">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3"><CheckCircle size={20} /></div>
                    <p className="text-2xl md:text-3xl font-black text-emerald-600">{activeCount}</p>
                    <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Active</p>
                </div>
                <div className="bg-white p-5 md:p-8 rounded-[24px] border border-slate-100 shadow-sm text-center">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3"><Trash2 size={20} /></div>
                    <p className="text-2xl md:text-3xl font-black text-red-500">{inactiveCount}</p>
                    <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Closed</p>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col md:flex-row gap-3 mb-8">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by title, skills, or location..."
                        className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-medium outline-none focus:border-[#004A8D] focus:ring-2 focus:ring-blue-50 transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    {[
                        { key: 'all', label: 'All', count: jobs.length },
                        { key: 'active', label: 'Active', count: activeCount },
                        { key: 'inactive', label: 'Closed', count: inactiveCount },
                    ].map(f => (
                        <button key={f.key} onClick={() => setFilter(f.key)}
                            className={`px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${filter === f.key ? 'bg-[#004A8D] text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'}`}>
                            {f.label} <span className="bg-white/20 px-1.5 py-0.5 rounded-md text-[8px]">{f.count}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Jobs List */}
            {loading ? (
                <div className="text-center py-16 text-slate-400 font-bold">Loading job mandates...</div>
            ) : filteredJobs.length === 0 ? (
                <div className="bg-white rounded-[30px] p-12 md:p-16 text-center border border-slate-100 shadow-sm">
                    <Briefcase size={48} className="mx-auto mb-4 text-slate-200" />
                    <h3 className="text-xl font-black text-slate-800 mb-2">
                        {jobs.length === 0 ? 'No Job Mandates Yet' : 'No Matching Jobs'}
                    </h3>
                    <p className="text-slate-400 text-sm font-medium mb-6">
                        {jobs.length === 0 ? 'Create your first job opening and candidates will see it immediately.' : 'Try adjusting your search or filters.'}
                    </p>
                    {jobs.length === 0 && (
                        <button onClick={handleOpenCreate} className="bg-[#004A8D] text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                            <Plus size={14} className="inline mr-2" /> Create First Mandate
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <AnimatePresence>
                        {filteredJobs.map((job, index) => (
                            <motion.div
                                key={job.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: index * 0.05 }}
                                className={`bg-white rounded-[24px] border-2 overflow-hidden shadow-sm hover:shadow-xl transition-all ${job.active ? 'border-slate-100' : 'border-red-100 opacity-70'}`}
                            >
                                <div className="p-6">
                                    {/* Header row */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-black text-slate-900 tracking-tight truncate">{job.title}</h3>
                                            <p className="text-slate-400 text-xs font-medium mt-1 line-clamp-2">{job.description || 'No description'}</p>
                                        </div>
                                        <span className={`shrink-0 ml-3 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full ${job.active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                                            {job.active ? 'Active' : 'Closed'}
                                        </span>
                                    </div>

                                    {/* Details */}
                                    <div className="flex flex-wrap items-center gap-4 mb-4">
                                        {job.salaryRange && (
                                            <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                                                <DollarSign size={12} className="text-emerald-500" /> {job.salaryRange}
                                            </span>
                                        )}
                                        {job.location && (
                                            <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                                                <MapPin size={12} className="text-blue-500" /> {job.location}
                                            </span>
                                        )}
                                        {job.createdAt && (
                                            <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                                                <Clock size={12} /> {new Date(job.createdAt).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>

                                    {/* Skills */}
                                    {job.skills && (
                                        <div className="flex flex-wrap gap-1.5 mb-5">
                                            {job.skills.split(',').map((skill, i) => (
                                                <span key={i} className="bg-slate-50 text-slate-600 text-[9px] font-bold px-2.5 py-1 rounded-lg border border-slate-100">{skill.trim()}</span>
                                            ))}
                                        </div>
                                    )}

                                    {/* Action buttons */}
                                    <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
                                        <button onClick={() => handleOpenEdit(job)} className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">
                                            <Edit3 size={12} /> Edit
                                        </button>
                                        <button onClick={() => handleToggleActive(job)} className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${job.active ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}>
                                            {job.active ? <><ToggleRight size={12} /> Deactivate</> : <><ToggleLeft size={12} /> Reactivate</>}
                                        </button>
                                        {!job.active && (
                                            <button onClick={() => handleDelete(job)} className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-all ml-auto">
                                                <Trash2 size={12} /> Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* CREATE / EDIT MODAL */}
            <AnimatePresence>
                {showForm && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#001529]/90 backdrop-blur-md p-4">
                        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white w-full max-w-lg rounded-[30px] overflow-hidden shadow-2xl">
                            <div className="bg-gradient-to-r from-[#004A8D] to-[#002B54] p-6 text-white flex justify-between items-center">
                                <div>
                                    <h3 className="text-xl font-bold tracking-tighter italic">{editingJob ? 'Edit Mandate' : 'Create New Mandate'}</h3>
                                    <p className="text-blue-200 text-[10px] font-black mt-1 uppercase tracking-widest">{editingJob ? `Editing: ${editingJob.title}` : 'This will be visible to candidates immediately'}</p>
                                </div>
                                <button onClick={() => setShowForm(false)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-all"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6 space-y-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Job Title *</label>
                                    <input required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium transition-all"
                                        placeholder="e.g. Senior Java Developer" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Description</label>
                                    <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium h-28 resize-none transition-all"
                                        placeholder="Describe the role, responsibilities, and requirements..." />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><DollarSign size={10} /> Salary Range</label>
                                        <input value={formData.salaryRange} onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
                                            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium transition-all"
                                            placeholder="$80K - $120K" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><MapPin size={10} /> Location</label>
                                        <input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium transition-all"
                                            placeholder="Remote / New York, NY" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><Zap size={10} /> Required Skills (comma separated)</label>
                                    <input value={formData.skills} onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium transition-all"
                                        placeholder="Java, Spring Boot, React, SQL" />
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-200 transition-all">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={saving} className="flex-[2] py-4 bg-[#E11D48] text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl hover:bg-[#BE123C] transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                                        {saving ? 'Saving...' : editingJob ? 'Update Mandate' : 'Publish Mandate'} <CheckCircle size={16} />
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
