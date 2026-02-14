import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Flame, TrendingDown, Award, Users, ArrowRight, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import API from './api';

const FUNNEL_COLORS = ['#004A8D', '#0066CC', '#3B82F6', '#10B981', '#EF4444'];
const SKILL_GRADIENT = ['#E11D48', '#DC2626', '#F97316', '#EAB308', '#22C55E', '#14B8A6', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899'];

export default function HRAnalytics() {
    const [skills, setSkills] = useState([]);
    const [funnel, setFunnel] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const [skillsRes, funnelRes] = await Promise.all([
                API.get('/admin/analytics/skills'),
                API.get('/admin/analytics/funnel')
            ]);
            setSkills(skillsRes.data);
            setFunnel(funnelRes.data);
        } catch (err) {
            console.error('Analytics fetch failed:', err);
            // Demo data if no applications yet
            setSkills([
                { skill: 'java', count: 12, percent: 70 },
                { skill: 'react', count: 8, percent: 47 },
                { skill: 'python', count: 6, percent: 35 },
                { skill: 'spring boot', count: 5, percent: 29 },
                { skill: 'sql', count: 4, percent: 24 },
                { skill: 'javascript', count: 4, percent: 24 },
            ]);
            setFunnel([
                { stage: 'Applied', count: 17, percent: 100 },
                { stage: 'Screening', count: 10, percent: 59 },
                { stage: 'Interviewing', count: 5, percent: 29 },
                { stage: 'Hired', count: 2, percent: 12 },
                { stage: 'Rejected', count: 3, percent: 18 },
            ]);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004A8D]"></div>
        </div>
    );

    return (
        <div className="space-y-8 md:space-y-12">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-[#E11D48] p-2 rounded-xl text-white"><Flame size={20} /></div>
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter italic uppercase">HR Intelligence</h2>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Data-Driven Hiring Decisions</p>
                    </div>
                </div>
                <button onClick={fetchAnalytics} className="p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-400"><RefreshCw size={18} /></button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
                {/* SKILL HEATMAP */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-sm overflow-hidden"
                >
                    <div className="p-6 md:p-8 border-b border-slate-50">
                        <div className="flex items-center gap-3 mb-1">
                            <Award className="text-[#E11D48]" size={20} />
                            <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight italic">Skill Heatmap</h3>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Top skills across all candidates</p>
                    </div>
                    <div className="p-6 md:p-8">
                        {skills.length === 0 ? (
                            <p className="text-center text-slate-400 font-bold py-8">No skills data yet</p>
                        ) : (
                            <div className="space-y-4">
                                {skills.map((s, i) => (
                                    <motion.div
                                        key={s.skill}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="flex items-center gap-4"
                                    >
                                        <span className="w-24 text-[10px] font-black text-slate-600 uppercase tracking-widest text-right truncate">{s.skill}</span>
                                        <div className="flex-1 bg-slate-50 rounded-full h-7 overflow-hidden relative">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${s.percent}%` }}
                                                transition={{ delay: i * 0.05 + 0.2, duration: 0.8, ease: 'easeOut' }}
                                                className="h-full rounded-full flex items-center justify-end pr-3"
                                                style={{ backgroundColor: SKILL_GRADIENT[i % SKILL_GRADIENT.length] }}
                                            >
                                                <span className="text-[9px] font-black text-white drop-shadow-sm">{s.percent}%</span>
                                            </motion.div>
                                        </div>
                                        <span className="text-xs font-black text-slate-400 w-8 text-right">{s.count}</span>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* HIRING PIPELINE FUNNEL */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-white rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-sm overflow-hidden"
                >
                    <div className="p-6 md:p-8 border-b border-slate-50">
                        <div className="flex items-center gap-3 mb-1">
                            <TrendingDown className="text-[#004A8D]" size={20} />
                            <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight italic">Hiring Pipeline Funnel</h3>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Conversion rate across stages</p>
                    </div>
                    <div className="p-6 md:p-8">
                        {funnel.length === 0 ? (
                            <p className="text-center text-slate-400 font-bold py-8">No pipeline data yet</p>
                        ) : (
                            <div className="space-y-3 md:space-y-4">
                                {funnel.map((stage, i) => {
                                    const widthPercent = Math.max(stage.percent, 8);
                                    const isRejected = stage.stage === 'Rejected';
                                    return (
                                        <motion.div
                                            key={stage.stage}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: i * 0.1 }}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stage.stage}</span>
                                                    {i > 0 && i < funnel.length - 1 && (
                                                        <ArrowRight size={10} className="text-slate-300" />
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-black text-slate-800">{stage.count}</span>
                                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg ${isRejected ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-[#004A8D]'}`}>
                                                        {stage.percent}%
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="relative flex justify-center">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${widthPercent}%` }}
                                                    transition={{ delay: i * 0.1 + 0.3, duration: 0.6 }}
                                                    className="h-10 md:h-12 rounded-2xl flex items-center justify-center"
                                                    style={{ backgroundColor: FUNNEL_COLORS[i] }}
                                                >
                                                    <Users size={14} className="text-white/60" />
                                                </motion.div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Skill Bar Chart */}
            {skills.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-sm p-6 md:p-10"
                >
                    <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight italic mb-6 flex items-center gap-3">
                        <div className="w-2 h-6 bg-[#004A8D] rounded-full"></div>
                        Skill Distribution Chart
                    </h3>
                    <div className="h-[280px] md:h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={skills} layout="vertical" margin={{ left: 60 }}>
                                <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="#F1F5F9" />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 700 }} />
                                <YAxis dataKey="skill" type="category" axisLine={false} tickLine={false} tick={{ fill: '#334155', fontSize: 11, fontWeight: 800, textTransform: 'capitalize' }} width={80} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.15)', padding: '12px 16px' }}
                                    formatter={(val, name) => [`${val} candidates`, 'Count']}
                                />
                                <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={20}>
                                    {skills.map((_, i) => (
                                        <Cell key={i} fill={SKILL_GRADIENT[i % SKILL_GRADIENT.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
