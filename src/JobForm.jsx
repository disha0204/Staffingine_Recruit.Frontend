import React, { useState, useEffect, useCallback } from 'react';
import { Globe, Upload, Send, CheckCircle, ShieldCheck, FileText, Zap, MapPin, DollarSign, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import API from './api';

export default function JobForm() {
    const [submitted, setSubmitted] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [fileName, setFileName] = useState('');
    const [result, setResult] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        desiredRole: '',
    });
    const [resumeFile, setResumeFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [jobOpenings, setJobOpenings] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);

    useEffect(() => {
        fetchJobOpenings();
    }, []);

    const fetchJobOpenings = async () => {
        try {
            const res = await API.get('/jobs/openings');
            setJobOpenings(res.data);
        } catch (err) {
            console.error('Failed to fetch jobs:', err);
            // Fallback demo jobs if backend has none yet
            setJobOpenings([
                { id: 1, title: 'Software Engineering Intern', salaryRange: '$25-35/hr', location: 'Remote', skills: 'Java, React, SQL', description: 'Join our engineering team as an intern.' },
                { id: 2, title: 'Java Backend Developer', salaryRange: '$80,000 - $120,000', location: 'New York, NY', skills: 'Java, Spring Boot, MySQL', description: 'Build scalable backend systems.' },
                { id: 3, title: 'React UI Architect', salaryRange: '$100,000 - $150,000', location: 'San Francisco, CA', skills: 'React, TypeScript, CSS', description: 'Lead frontend architecture and design systems.' },
            ]);
        } finally {
            setLoadingJobs(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const processFile = (file) => {
        if (file.type !== 'application/pdf') {
            alert('Please upload a PDF file');
            return;
        }
        setResumeFile(file);
        setFileName(file.name);
    };

    // Drag & Drop handlers
    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) processFile(file);
    }, []);

    const handleSelectJob = (title) => {
        setFormData(prev => ({ ...prev, desiredRole: title }));
        // Scroll to form
        document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.desiredRole) {
            alert('Please select a role or pick from job openings');
            return;
        }
        setUploading(true);
        setUploadProgress(0);

        // Simulate progress for UX
        const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 90) { clearInterval(progressInterval); return 90; }
                return prev + Math.random() * 15;
            });
        }, 200);

        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('email', formData.email);
            data.append('desiredRole', formData.desiredRole);
            if (resumeFile) {
                data.append('resume', resumeFile);
            }

            const res = await API.post('/applications/submit', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            clearInterval(progressInterval);
            setUploadProgress(100);
            setTimeout(() => {
                setResult(res.data);
                setSubmitted(true);
            }, 500);
        } catch (err) {
            clearInterval(progressInterval);
            setUploadProgress(0);
            console.error(err);
            alert(err.response?.data?.error || 'Failed to submit application');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-sans">
            {/* Header */}
            <nav className="w-full max-w-6xl mx-auto flex justify-between items-center py-5 md:py-7 px-4 md:px-8 border-b border-slate-200">
                <div className="flex items-center gap-2 text-left">
                    <div className="bg-[#004A8D] p-2 rounded-xl text-white shadow-lg shadow-blue-900/20"><Globe size={24} /></div>
                    <div>
                        <h1 className="text-lg md:text-xl font-black tracking-tight text-[#004A8D] leading-none">STAFFINGEN LLC</h1>
                        <p className="text-[9px] text-slate-400 font-black tracking-[0.3em] uppercase mt-1">Connecting the Dots</p>
                    </div>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
                {/* ACTIVE JOB OPENINGS */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-[#E11D48] p-2 rounded-xl text-white"><Sparkles size={20} /></div>
                        <div>
                            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Active Job Openings</h2>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Click a card to apply instantly</p>
                        </div>
                    </div>

                    {loadingJobs ? (
                        <div className="text-center py-12 text-slate-400 font-bold">Loading openings...</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <AnimatePresence>
                                {jobOpenings.map((job, index) => (
                                    <motion.div
                                        key={job.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
                                        whileHover={{ y: -6, scale: 1.02 }}
                                        onClick={() => handleSelectJob(job.title)}
                                        className={`cursor-pointer bg-white rounded-[24px] border-2 overflow-hidden shadow-sm hover:shadow-2xl transition-all ${formData.desiredRole === job.title ? 'border-[#004A8D] shadow-xl shadow-blue-100' : 'border-slate-100'
                                            }`}
                                    >
                                        <div className="p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">Active</span>
                                                {formData.desiredRole === job.title && (
                                                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="bg-[#004A8D] text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                                                        Selected ✓
                                                    </motion.span>
                                                )}
                                            </div>
                                            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-3">{job.title}</h3>
                                            <p className="text-slate-400 text-xs font-medium mb-4 line-clamp-2">{job.description}</p>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                    <DollarSign size={12} className="text-emerald-500" /> {job.salaryRange || 'Competitive'}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                    <MapPin size={12} className="text-blue-500" /> {job.location || 'Remote'}
                                                </div>
                                            </div>
                                            {job.skills && (
                                                <div className="flex flex-wrap gap-1.5 mt-4">
                                                    {job.skills.split(',').map((skill, i) => (
                                                        <span key={i} className="bg-slate-50 text-slate-500 text-[9px] font-bold px-2 py-1 rounded-lg">{skill.trim()}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </motion.section>

                {/* APPLICATION FORM */}
                <motion.section
                    id="application-form"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="bg-white w-full max-w-2xl mx-auto rounded-[30px] md:rounded-[40px] shadow-2xl shadow-blue-900/5 border border-slate-100 overflow-hidden text-left">
                        <div className="bg-[#004A8D] p-6 md:p-10 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
                            <h2 className="text-2xl md:text-3xl font-bold tracking-tighter italic relative z-10">Join our global network</h2>
                            <p className="text-blue-100 text-sm mt-2 font-medium relative z-10">Find elite opportunities at Staffingen LLC</p>
                        </div>

                        <div className="p-6 md:p-12">
                            <AnimatePresence mode="wait">
                                {submitted ? (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 200 }}
                                        className="py-8 md:py-12 text-center space-y-6"
                                    >
                                        {/* Success confetti effect */}
                                        <motion.div
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            transition={{ type: 'spring', stiffness: 150, delay: 0.2 }}
                                            className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner"
                                        >
                                            <CheckCircle size={48} />
                                        </motion.div>
                                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                                            <h3 className="text-xl md:text-2xl font-black text-slate-800">Application Transmitted!</h3>
                                            <p className="text-slate-500 text-sm mt-2 font-medium leading-relaxed">Our AI-driven engine has scanned your profile. Check your email for confirmation.</p>
                                        </motion.div>
                                        {result && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.6 }}
                                                className="bg-slate-50 rounded-3xl p-6 md:p-8 text-left space-y-4 mt-6"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Zap className="text-[#E11D48]" size={20} />
                                                    <h4 className="font-black text-sm text-slate-800 uppercase tracking-widest">AI Analysis Result</h4>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="bg-white p-4 rounded-2xl border border-slate-100">
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Match Score</p>
                                                        <motion.p
                                                            initial={{ scale: 0 }}
                                                            animate={{ scale: 1 }}
                                                            transition={{ delay: 0.8, type: 'spring' }}
                                                            className={`text-3xl font-black ${result.matchPercent >= 80 ? 'text-emerald-600' : result.matchPercent >= 50 ? 'text-amber-500' : 'text-red-500'}`}
                                                        >
                                                            {result.matchPercent}%
                                                        </motion.p>
                                                    </div>
                                                    <div className="bg-white p-4 rounded-2xl border border-slate-100">
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Skills Found</p>
                                                        <p className="text-sm font-bold text-slate-600">{result.extractedSkills || 'N/A'}</p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </motion.div>
                                ) : (
                                    <motion.form key="form" onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-2">
                                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Legal Full Name</label>
                                                <input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium transition-all" placeholder="Ayush Sharma" />
                                            </motion.div>
                                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="space-y-2">
                                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Corporate Email</label>
                                                <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#004A8D] text-sm font-medium transition-all" placeholder="ayush@staffingen.com" />
                                            </motion.div>
                                        </div>

                                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                                                Desired Expertise {formData.desiredRole && <span className="text-[#004A8D] ml-2">✓ {formData.desiredRole}</span>}
                                            </label>
                                            <select value={formData.desiredRole} onChange={(e) => setFormData({ ...formData, desiredRole: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold text-slate-700 appearance-none">
                                                <option value="">Select a role or click a Job Card above</option>
                                                {jobOpenings.map(job => (
                                                    <option key={job.id} value={job.title}>{job.title}</option>
                                                ))}
                                            </select>
                                        </motion.div>

                                        {/* Drag & Drop Upload Area */}
                                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Technical Resume (PDF)</label>
                                            <motion.label
                                                onDragOver={handleDragOver}
                                                onDragLeave={handleDragLeave}
                                                onDrop={handleDrop}
                                                animate={isDragging ? { scale: 1.02, borderColor: '#004A8D' } : { scale: 1, borderColor: '#e2e8f0' }}
                                                className={`border-2 border-dashed rounded-[24px] p-6 md:p-10 flex flex-col items-center justify-center hover:bg-slate-50 cursor-pointer group transition-colors ${isDragging ? 'bg-blue-50/50 border-[#004A8D]' : 'border-slate-200'
                                                    }`}
                                            >
                                                <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
                                                <AnimatePresence mode="wait">
                                                    {fileName ? (
                                                        <motion.div key="selected" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
                                                            <FileText className="text-[#004A8D] mb-3 mx-auto" size={32} />
                                                            <p className="text-[11px] text-[#004A8D] font-black uppercase tracking-widest">{fileName}</p>
                                                            <p className="text-[10px] text-slate-400 mt-1">Click or drop to change file</p>
                                                        </motion.div>
                                                    ) : isDragging ? (
                                                        <motion.div key="dragging" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                                                            <Upload className="text-[#004A8D] mb-3 mx-auto animate-bounce" size={40} />
                                                            <p className="text-[11px] text-[#004A8D] font-black uppercase tracking-widest">Drop your PDF here!</p>
                                                        </motion.div>
                                                    ) : (
                                                        <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                                                            <Upload className="text-slate-300 mb-3 group-hover:text-[#004A8D] transition-colors mx-auto" size={32} />
                                                            <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest">Drag & Drop or Click to Upload PDF</p>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </motion.label>
                                        </motion.div>

                                        {/* Upload Progress Bar */}
                                        {uploading && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                className="space-y-2"
                                            >
                                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    <span>Processing Resume...</span>
                                                    <span>{Math.round(uploadProgress)}%</span>
                                                </div>
                                                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                                    <motion.div
                                                        className="h-full rounded-full bg-gradient-to-r from-[#004A8D] to-[#E11D48]"
                                                        initial={{ width: '0%' }}
                                                        animate={{ width: `${uploadProgress}%` }}
                                                        transition={{ ease: 'easeOut' }}
                                                    />
                                                </div>
                                            </motion.div>
                                        )}

                                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="pt-4">
                                            <motion.button
                                                type="submit"
                                                disabled={uploading}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                className="w-full py-5 bg-[#E11D48] text-white rounded-[20px] font-black uppercase tracking-widest hover:bg-[#BE123C] transition-all shadow-xl shadow-rose-100 flex items-center justify-center gap-3 text-xs disabled:opacity-50"
                                            >
                                                {uploading ? 'Processing Resume...' : 'Submit Application'} <Send size={18} />
                                            </motion.button>
                                        </motion.div>

                                        <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            <ShieldCheck size={14} className="text-emerald-500" /> SECURE SSL ENCRYPTED TRANSMISSION
                                        </div>
                                    </motion.form>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.section>
            </div>

            {/* Mini Footer */}
            <footer className="text-center mt-8 md:mt-12 pb-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                © 2026 STAFFINGEN LLC | Equal Opportunity Employer
            </footer>
        </div>
    );
}