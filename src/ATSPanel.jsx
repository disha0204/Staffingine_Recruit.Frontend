import React, { useState, useEffect } from 'react';
import { Users, Search, ChevronDown, CheckCircle2, Clock, UserCheck, XCircle, Filter, X, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import API from './api';

const STATUS_OPTIONS = ['Pending', 'Screening', 'Interviewing', 'Hired', 'Rejected'];

const STATUS_COLORS = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Screening: 'bg-blue-50 text-blue-700 border-blue-200',
    Interviewing: 'bg-purple-50 text-purple-700 border-purple-200',
    Hired: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200'
};

const STATUS_ICONS = {
    Pending: Clock,
    Screening: Search,
    Interviewing: Users,
    Hired: CheckCircle2,
    Rejected: XCircle
};

const MATCH_RANGES = [
    { label: 'All Scores', min: 0, max: 100 },
    { label: '🔥 High Match (80%+)', min: 80, max: 100 },
    { label: '⚡ Mid Match (50-79%)', min: 50, max: 79 },
    { label: '⚠️ Low Match (<50%)', min: 0, max: 49 },
];

export default function ATSPanel() {
    const [applications, setApplications] = useState([]);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [matchFilter, setMatchFilter] = useState(MATCH_RANGES[0]);
    const [showFilters, setShowFilters] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const res = await API.get('/applications');
            setApplications(res.data);
        } catch (err) {
            console.error('Failed to fetch applications:', err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await API.put(`/applications/${id}/status`, { status: newStatus });
            setApplications(prev =>
                prev.map(app => app.id === id ? { ...app, status: newStatus } : app)
            );
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    // Smart multi-filter logic
    const filtered = applications.filter(app => {
        // Status filter
        if (filterStatus !== 'All' && app.status !== filterStatus) return false;

        // Match score filter
        const score = app.matchPercent || 0;
        if (score < matchFilter.min || score > matchFilter.max) return false;

        // Search filter (name, email, skills, role)
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const name = (app.name || '').toLowerCase();
            const email = (app.email || '').toLowerCase();
            const skills = (app.extractedSkills || '').toLowerCase();
            const role = (app.desiredRole || '').toLowerCase();
            if (!name.includes(q) && !email.includes(q) && !skills.includes(q) && !role.includes(q)) {
                return false;
            }
        }

        return true;
    });

    const statusCounts = STATUS_OPTIONS.reduce((acc, s) => {
        acc[s] = applications.filter(a => a.status === s).length;
        return acc;
    }, {});

    const activeFilterCount = (filterStatus !== 'All' ? 1 : 0) + (matchFilter !== MATCH_RANGES[0] ? 1 : 0) + (searchQuery.trim() ? 1 : 0);

    const clearFilters = () => {
        setFilterStatus('All');
        setMatchFilter(MATCH_RANGES[0]);
        setSearchQuery('');
    };

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004A8D]"></div>
        </div>
    );

    return (
        <div className="space-y-6 md:space-y-8">
            {/* SEARCH BAR */}
            <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name, email, skills, or role..."
                        className="w-full pl-12 pr-10 py-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-[#004A8D] focus:ring-2 focus:ring-blue-50 text-sm font-medium transition-all"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                            <X size={16} />
                        </button>
                    )}
                </div>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border-2 whitespace-nowrap ${showFilters || activeFilterCount > 0
                            ? 'bg-[#004A8D] text-white border-[#004A8D] shadow-xl'
                            : 'bg-white text-slate-500 border-slate-100 hover:border-slate-200'
                        }`}
                >
                    <SlidersHorizontal size={16} />
                    Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>
            </div>

            {/* FILTER PANEL */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white rounded-2xl border-2 border-slate-100 p-5 md:p-6 space-y-5">
                            <div className="flex items-center justify-between">
                                <h4 className="font-black text-xs text-slate-800 uppercase tracking-widest">Advanced Filters</h4>
                                {activeFilterCount > 0 && (
                                    <button onClick={clearFilters} className="text-[10px] font-black text-[#E11D48] uppercase tracking-widest hover:underline">
                                        Clear All
                                    </button>
                                )}
                            </div>

                            {/* Match Score Filter */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Match Score Range</label>
                                <div className="flex flex-wrap gap-2">
                                    {MATCH_RANGES.map(range => (
                                        <button
                                            key={range.label}
                                            onClick={() => setMatchFilter(range)}
                                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${matchFilter.label === range.label
                                                    ? 'bg-[#004A8D] text-white border-[#004A8D]'
                                                    : 'bg-white text-slate-500 border-slate-100 hover:border-slate-200'
                                                }`}
                                        >
                                            {range.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Status Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
                {STATUS_OPTIONS.map(status => {
                    const Icon = STATUS_ICONS[status];
                    return (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(filterStatus === status ? 'All' : status)}
                            className={`p-3 md:p-4 rounded-2xl border-2 transition-all text-left ${filterStatus === status ? 'border-[#004A8D] shadow-lg scale-[1.02]' : 'border-slate-100 hover:border-slate-200'}`}
                        >
                            <Icon size={16} className={`mb-2 ${STATUS_COLORS[status].split(' ')[1]}`} />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{status}</p>
                            <p className="text-xl md:text-2xl font-black text-slate-800">{statusCounts[status] || 0}</p>
                        </button>
                    );
                })}
            </div>

            {/* Results count */}
            {(searchQuery || matchFilter !== MATCH_RANGES[0] || filterStatus !== 'All') && (
                <div className="flex items-center gap-3 px-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Showing {filtered.length} of {applications.length} results
                    </span>
                    {activeFilterCount > 0 && (
                        <button onClick={clearFilters} className="text-[10px] font-black text-[#E11D48] uppercase tracking-widest hover:underline flex items-center gap-1">
                            <X size={10} /> Clear
                        </button>
                    )}
                </div>
            )}

            {/* Applications Table */}
            <div className="bg-white rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-4 md:p-8 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h3 className="font-black text-lg md:text-xl text-[#0F172A] uppercase italic flex items-center gap-3">
                        <div className="w-2 h-6 bg-[#E11D48] rounded-full"></div>
                        Application Tracker
                    </h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                        <Filter size={14} />
                        {filtered.length} Result{filtered.length !== 1 ? 's' : ''}
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="p-12 md:p-20 text-center text-slate-400">
                        <Search size={48} className="mx-auto mb-4 opacity-30" />
                        <p className="font-bold">{searchQuery ? `No results for "${searchQuery}"` : 'No applications match your filters'}</p>
                        {activeFilterCount > 0 && (
                            <button onClick={clearFilters} className="mt-4 text-[#004A8D] text-xs font-black uppercase tracking-widest hover:underline">
                                Clear all filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px]">
                            <thead>
                                <tr className="bg-slate-50 text-left">
                                    <th className="px-4 md:px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Candidate</th>
                                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Match</th>
                                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Skills</th>
                                    <th className="px-4 md:px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {filtered.map((app, index) => (
                                        <motion.tr
                                            key={app.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ delay: index * 0.02 }}
                                            className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors"
                                        >
                                            <td className="px-4 md:px-8 py-4 md:py-5">
                                                <p className="font-bold text-sm text-slate-800">{app.name}</p>
                                                <p className="text-xs text-slate-400">{app.email}</p>
                                            </td>
                                            <td className="px-4 py-4 md:py-5">
                                                <p className="text-xs font-bold text-slate-600 uppercase">{app.desiredRole}</p>
                                            </td>
                                            <td className="px-4 py-4 md:py-5">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-12 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${app.matchPercent >= 80 ? 'bg-emerald-500' : app.matchPercent >= 50 ? 'bg-amber-500' : 'bg-red-400'}`}
                                                            style={{ width: `${app.matchPercent}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-xs font-black text-slate-700">{app.matchPercent}%</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 md:py-5">
                                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                                    {(app.extractedSkills || 'N/A').split(',').slice(0, 3).map((skill, i) => (
                                                        <span key={i} className="bg-slate-50 text-slate-500 text-[9px] font-bold px-2 py-0.5 rounded-lg border border-slate-100">
                                                            {skill.trim()}
                                                        </span>
                                                    ))}
                                                    {(app.extractedSkills || '').split(',').length > 3 && (
                                                        <span className="text-[9px] font-bold text-slate-400">+{(app.extractedSkills || '').split(',').length - 3}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 md:px-8 py-4 md:py-5">
                                                <select
                                                    value={app.status}
                                                    onChange={(e) => updateStatus(app.id, e.target.value)}
                                                    className={`text-xs font-black px-3 py-2 rounded-xl border cursor-pointer outline-none ${STATUS_COLORS[app.status]}`}
                                                >
                                                    {STATUS_OPTIONS.map(s => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
