import React, { useState, useEffect, useRef } from 'react';
import {
  Users, BarChart3, Briefcase, Activity, Search, Globe,
  ChevronRight, Mail, Phone, Facebook, Linkedin, Instagram,
  ShieldCheck, Zap, Plus, X, CheckCircle2, Bell, Radio,
  FileDown, Lock, Menu, ClipboardList, Calendar, TrendingUp,
  Download, MapPin, DollarSign, Clock, AlertCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, AreaChart, Area
} from 'recharts';
import { Client } from '@stomp/stompjs';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

// Import custom components
import Auth from './Auth';
import JobForm from './JobForm';
import ATSPanel from './ATSPanel';
import InterviewScheduler from './InterviewScheduler';
import CandidateDashboard from './CandidateDashboard';
import HRAnalytics from './HRAnalytics';
import JobManagement from './JobManagement';
import API from './api';

export default function App() {
  // --- States ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ sourced: 0, mandates: 0, automation: 0, hires: 0 });
  const [chartData, setChartData] = useState([]);
  const [candidateFeed, setCandidateFeed] = useState([]);
  const [systemLogs, setSystemLogs] = useState([]);

  // UI States
  const [showForm, setShowForm] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedIndex, setFeedIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global search
  const [globalSearch, setGlobalSearch] = useState('');

  // Dashboard active tab
  const [activeTab, setActiveTab] = useState('overview');

  // WebSocket notifications
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Toast notifications (real-time popups)
  const [toasts, setToasts] = useState([]);
  const stompClient = useRef(null);

  const liveUpdates = [
    { id: 1, text: "JWT Token Verified: Secure Tunnel Active", time: "Live" },
    { id: 2, text: "Syncing with Spring Boot Backend...", time: "Active" },
    { id: 3, text: "System Health: Optimal (AES-256)", time: "Stable" },
  ];

  // --- Effects: Load Session & Data ---
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      if (token && role) {
        try {
          // Validate the token is still valid against the backend
          await API.get('/auth/validate');
          setIsAuthenticated(true);
          setUserRole(role);
          if (role === 'admin') fetchAdminData();
        } catch (err) {
          // Token is invalid (backend restarted or expired) — clear stale session
          console.warn('Stale session detected, clearing localStorage');
          localStorage.clear();
        }
      }
      setLoading(false);
    };
    checkSession();

    const interval = setInterval(() => {
      setFeedIndex((prev) => (prev + 1) % liveUpdates.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // --- WebSocket Connection ---
  useEffect(() => {
    if (isAuthenticated && userRole === 'admin') {
      connectWebSocket();
    }
    return () => {
      if (stompClient.current) {
        stompClient.current.deactivate();
      }
    };
  }, [isAuthenticated, userRole]);

  const connectWebSocket = () => {
    const client = new Client({
      brokerURL: 'ws://localhost:8080/ws',
      reconnectDelay: 5000,
      onConnect: () => {
        console.log('🔔 WebSocket Connected');
        client.subscribe('/topic/applications', (message) => {
          const data = JSON.parse(message.body);
          const notification = {
            id: Date.now(),
            message: data.message,
            type: data.type,
            candidateName: data.candidateName,
            role: data.role,
            matchScore: data.matchScore,
            time: new Date().toLocaleTimeString(),
          };
          setNotifications(prev => [notification, ...prev]);
          setUnreadCount(prev => prev + 1);

          // Show toast popup
          const toastId = Date.now();
          setToasts(prev => [...prev, { ...notification, id: toastId }]);
          setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== toastId));
          }, 5000);
        });
      },
      onStompError: (frame) => {
        console.error('WebSocket error:', frame);
      }
    });

    client.activate();
    stompClient.current = client;
  };

  // --- API Calls ---
  const fetchAdminData = async () => {
    try {
      const [statsRes, chartRes, candidateRes, logsRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/chart-data'),
        API.get('/admin/candidates'),
        API.get('/admin/logs')
      ]);
      setStats(statsRes.data);
      setChartData(chartRes.data);
      setCandidateFeed(candidateRes.data);
      setSystemLogs(logsRes.data);
    } catch (err) {
      console.error("Backend connection failed. Using fallback data.");
      setChartData([{ name: 'No Data', applicants: 0 }]);
      setCandidateFeed([]);
    }
  };

  // CSV Export
  const handleExportCSV = async () => {
    try {
      const res = await API.get('/applications/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'applications_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Export failed');
    }
  };

  const handleLogin = async (role, credentialsBuffer) => {
    try {
      const { mode, ...creds } = credentialsBuffer;
      let response;

      if (mode === 'register') {
        const registerPayload = { email: creds.username, password: creds.password, role: creds.role };
        await API.post('/auth/register', registerPayload);
        alert("Registration Successful! Please Login.");
        return;
      } else {
        response = await API.post('/auth/login', creds);
      }

      const { token, refreshToken, role: serverRole } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('role', role);
      localStorage.setItem('userEmail', creds.username);
      setUserRole(role);
      setIsAuthenticated(true);
      if (role === 'admin') fetchAdminData();
    } catch (err) {
      console.error(err);
      if (!err.response) {
        alert("Backend Offline — please make sure the server is running on port 8080");
      } else {
        alert(err.response?.data?.message || err.response?.data || "Invalid email or password");
      }
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setUserRole(null);
    if (stompClient.current) stompClient.current.deactivate();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold">Initializing Staffingen Secure Gateway...</div>;

  if (!isAuthenticated) return <Auth onLogin={handleLogin} />;

  if (userRole === 'candidate') return (
    <CandidateDashboard onLogout={handleLogout} />
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'jobs', label: 'Job Mandates', icon: Briefcase },
    { id: 'ats', label: 'ATS Tracker', icon: ClipboardList },
    { id: 'interviews', label: 'Interviews', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1E293B] font-sans relative overflow-x-hidden text-left">

      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-[200] space-y-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 300, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 300, scale: 0.8 }}
              className={`pointer-events-auto max-w-sm bg-white rounded-2xl shadow-2xl border-l-4 p-4 flex items-start gap-3 ${toast.type === 'NEW_APPLICATION' ? 'border-emerald-500' : 'border-blue-500'
                }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${toast.type === 'NEW_APPLICATION' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                }`}>
                {toast.type === 'NEW_APPLICATION' ? <Users size={18} /> : <Activity size={18} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{toast.message}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{toast.time}</span>
                  {toast.matchScore != null && toast.matchScore > 0 && (
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg ${toast.matchScore >= 80 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                      }`}>{toast.matchScore}% Match</span>
                  )}
                </div>
              </div>
              <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="pointer-events-auto text-slate-300 hover:text-slate-500">
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Terminate Session Button */}
      <button onClick={handleLogout} className="fixed bottom-6 right-6 md:bottom-12 md:right-12 z-[120] bg-slate-900 text-white px-5 md:px-8 py-3 md:py-4 rounded-[20px] md:rounded-[24px] font-black text-[9px] md:text-[10px] shadow-2xl flex items-center gap-2 md:gap-3 hover:bg-black transition-all uppercase tracking-widest">
        <Lock size={16} /> <span className="hidden sm:inline">Terminate JWT Session</span><span className="sm:hidden">Logout</span>
      </button>

      {/* Internship Summary Modal */}
      {showSummary && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#001529]/90 backdrop-blur-md p-4 text-left">
          <div className="bg-white w-full max-w-2xl rounded-[30px] md:rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
            <div className="bg-[#004A8D] p-6 md:p-10 text-white flex justify-between items-start">
              <div>
                <h3 className="text-2xl md:text-3xl font-bold tracking-tighter italic">Internship Performance Summary</h3>
                <p className="text-blue-200 text-[10px] font-black mt-3 uppercase tracking-[0.3em]">Staffingen Technologies Pvt. Ltd.</p>
              </div>
              <button onClick={() => setShowSummary(false)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-all"><X size={24} /></button>
            </div>
            <div className="p-6 md:p-12 space-y-8 md:space-y-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-12 border-b border-slate-100 pb-8 md:pb-10">
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Associate</p><p className="font-bold text-slate-800 text-lg uppercase">Ayush Sharma</p></div>
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Duration</p><p className="font-bold text-slate-800 text-lg uppercase italic">Nov 2025 – Jan 2026</p></div>
              </div>
              <div className="space-y-6 text-sm text-slate-600">
                <p className="font-black text-slate-900 text-xl tracking-tight uppercase border-b-4 border-[#E11D48] inline-block pb-1">Technical Contributions</p>
                <ul className="space-y-4 font-medium">
                  <li className="flex gap-3"><Zap size={16} className="text-[#E11D48] shrink-0" /> Built a full-stack Recruitment Dashboard with **React & Spring Boot**.</li>
                  <li className="flex gap-3"><Zap size={16} className="text-[#E11D48] shrink-0" /> Implemented **JWT Authentication** for secure role-based access control.</li>
                  <li className="flex gap-3"><Zap size={16} className="text-[#E11D48] shrink-0" /> Automated MIS reporting and AI-driven candidate matching logic.</li>
                  <li className="flex gap-3"><Zap size={16} className="text-[#E11D48] shrink-0" /> Resume Parsing with AI keyword extraction and match scoring.</li>
                  <li className="flex gap-3"><Zap size={16} className="text-[#E11D48] shrink-0" /> WebSocket-based real-time notification system.</li>
                </ul>
              </div>
              <div className="pt-6 md:pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-slate-50">
                <div className="flex items-center gap-2 text-emerald-600 font-black text-[10px] tracking-widest uppercase"><ShieldCheck size={18} /> Staffingen Verified</div>
                <button className="bg-[#E11D48] text-white px-6 md:px-8 py-3 md:py-4 rounded-2xl font-black text-[10px] tracking-widest uppercase shadow-xl hover:scale-105 transition-all">Download MIS Summary</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification Dropdown */}
      {showNotifications && (
        <div className="fixed top-16 right-4 md:top-20 md:right-12 z-[140] w-[90vw] max-w-sm bg-white rounded-[24px] shadow-2xl border border-slate-100 overflow-hidden animate-in slide-in-from-top-2 duration-200">
          <div className="bg-slate-50 p-5 border-b border-slate-100 flex justify-between items-center">
            <h4 className="font-black text-sm uppercase tracking-widest text-slate-800">Notifications</h4>
            <button onClick={() => { setShowNotifications(false); setUnreadCount(0); }} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm font-medium">No notifications yet</div>
            ) : (
              notifications.map(n => (
                <div key={n.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 ${n.type === 'NEW_APPLICATION' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">{n.message}</p>
                      <p className="text-[10px] text-slate-400 font-bold mt-1">{n.time}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Live Feed Strip */}
      <div className="bg-[#004A8D] text-white px-4 md:px-10 py-2 md:py-3 flex items-center justify-center gap-3 md:gap-6 border-b border-blue-900/50 shadow-inner">
        <div className="flex items-center gap-2 px-3 md:px-4 py-1 md:py-1.5 bg-white/10 rounded-full animate-pulse border border-white/5"><Radio size={12} className="text-[#E11D48]" /><span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em]">Live Pulse</span></div>
        <div className="overflow-hidden h-5 flex-1 max-w-3xl"><p className="text-[10px] md:text-xs font-bold tracking-tight">{liveUpdates[feedIndex].text} <span className="text-blue-300 ml-2 md:ml-3 font-medium">[{liveUpdates[feedIndex].time}]</span></p></div>
      </div>

      {/* Admin Navbar */}
      <nav className="bg-white/95 backdrop-blur-xl border-b border-slate-200 px-4 md:px-12 py-4 md:py-6 flex justify-between items-center sticky top-0 z-[100] shadow-sm">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="bg-[#004A8D] p-2 md:p-2.5 rounded-xl md:rounded-2xl text-white shadow-xl shadow-blue-900/20"><Globe size={22} /></div>
          <div><h1 className="text-lg md:text-2xl font-black tracking-tight text-[#004A8D] leading-none uppercase italic">STAFFINGEN LLC</h1><p className="text-[8px] md:text-[10px] text-slate-400 font-black tracking-[0.2em] md:tracking-[0.35em] uppercase mt-1 md:mt-2 leading-none">Connecting the Dots</p></div>
        </div>
        <div className="flex items-center gap-2 md:gap-5">
          {/* Bell Notification Icon */}
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 md:p-3 rounded-xl md:rounded-2xl hover:bg-slate-50 transition-colors"
          >
            <Bell size={20} className="text-slate-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#E11D48] text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-bounce">{unreadCount}</span>
            )}
          </button>

          {/* Global Search */}
          <div className="hidden lg:flex relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search candidates, skills..."
              className="pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium w-56 outline-none focus:border-[#004A8D] focus:ring-1 focus:ring-blue-100 transition-all"
            />
            {globalSearch && (
              <button onClick={() => setGlobalSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                <X size={12} />
              </button>
            )}
          </div>

          {/* Desktop buttons */}
          <div className="hidden md:flex gap-3">
            <button onClick={() => setShowSummary(true)} className="flex items-center gap-2 bg-white text-[#004A8D] border-2 border-[#004A8D] px-5 py-3 rounded-2xl font-black text-[10px] hover:bg-slate-50 transition-all uppercase tracking-widest shadow-sm">
              <FileDown size={16} /> MIS Summary
            </button>
            <button onClick={handleExportCSV} className="flex items-center gap-2 bg-white text-emerald-600 border-2 border-emerald-200 px-5 py-3 rounded-2xl font-black text-[10px] hover:bg-emerald-50 transition-all uppercase tracking-widest shadow-sm">
              <Download size={16} /> Export CSV
            </button>
            <button onClick={() => setActiveTab('jobs')} className="flex items-center gap-2 bg-[#004A8D] text-white px-6 py-3 rounded-2xl font-black text-[10px] shadow-2xl hover:scale-105 transition-all uppercase tracking-widest leading-none">
              <Plus size={16} /> New Mandate
            </button>
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-xl hover:bg-slate-50">
            <Menu size={22} className="text-slate-600" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 px-4 py-4 space-y-3 shadow-lg animate-in slide-in-from-top-2">
          {/* Mobile search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} placeholder="Search..." className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none" />
          </div>
          <button onClick={() => { setShowSummary(true); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 bg-slate-50 text-[#004A8D] px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest">
            <FileDown size={16} /> MIS Summary
          </button>
          <button onClick={() => { handleExportCSV(); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 bg-emerald-50 text-emerald-600 px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest">
            <Download size={16} /> Export CSV
          </button>
          <button onClick={() => { setActiveTab('jobs'); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 bg-[#004A8D] text-white px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest">
            <Plus size={16} /> New Mandate
          </button>
        </div>
      )}

      <main className="max-w-[1600px] mx-auto p-4 md:p-8 lg:p-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-16 gap-4">
          <div className="text-left space-y-2">
            <span className="text-[#E11D48] text-[11px] md:text-[12px] font-black uppercase tracking-[0.3em] mb-2 block border-l-4 border-[#E11D48] pl-4 leading-none italic">Sourcing Intelligence</span>
            <h2 className="text-3xl md:text-5xl font-black text-[#0F172A] tracking-tighter italic uppercase underline decoration-[#E11D48] decoration-4 md:decoration-8">Admin Portfolio</h2>
          </div>
          <p className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-widest">Backend Auth: <span className="text-emerald-500 font-bold">JWT ACTIVE</span></p>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex gap-2 md:gap-3 mb-8 md:mb-12 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab.id
                ? 'bg-[#004A8D] text-white shadow-xl'
                : 'bg-white text-slate-400 border border-slate-100 hover:border-slate-200'
                }`}
            >
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>

        {/* TAB: Overview */}
        {activeTab === 'overview' && (
          <>
            {/* Dynamic Metrics — Clickable */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-10 mb-8 md:mb-16 text-left">
              {[
                { label: 'Sourced Talent', val: stats.sourced || '0', icon: Users, color: 'text-[#004A8D] bg-blue-50', action: () => setActiveTab('ats') },
                { label: 'Active Roles', val: stats.mandates || '0', icon: Briefcase, color: 'text-[#004A8D] bg-blue-50', action: () => setActiveTab('jobs') },
                { label: 'Automation Flow', val: stats.automation || '0%', icon: Zap, color: 'text-amber-500 bg-amber-50', action: () => setActiveTab('analytics') },
                { label: 'Hired Globally', val: stats.hires || '0', icon: Globe, color: 'text-[#E11D48] bg-rose-50', action: () => setActiveTab('ats') },
              ].map((item, i) => (
                <div key={i} onClick={item.action} className="cursor-pointer bg-white p-5 md:p-10 rounded-[24px] md:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group border-b-[4px] md:border-b-[6px] border-b-transparent hover:border-b-[#004A8D]">
                  <div className={`w-10 h-10 md:w-14 md:h-14 rounded-2xl md:rounded-3xl ${item.color} flex items-center justify-center mb-4 md:mb-8 group-hover:rotate-12 transition-transform shadow-inner`}><item.icon size={20} /></div>
                  <p className="text-slate-400 text-[9px] md:text-[11px] font-black uppercase tracking-[0.1em] md:tracking-[0.15em] mb-1 md:mb-2">{item.label}</p>
                  <h3 className="text-2xl md:text-4xl font-black text-[#0F172A] tracking-tighter">{item.val}</h3>
                  <p className="text-[8px] md:text-[9px] text-slate-300 font-bold mt-2 uppercase tracking-widest group-hover:text-[#004A8D] transition-colors">Click to drill down →</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-12 mb-12 md:mb-16 text-left">
              <div className="lg:col-span-2 bg-white p-6 md:p-12 rounded-[30px] md:rounded-[50px] border border-slate-100 shadow-sm">
                <h3 className="font-black text-lg md:text-2xl text-[#0F172A] flex items-center gap-3 md:gap-4 mb-6 md:mb-12 uppercase italic"><div className="w-2 h-6 md:h-8 bg-[#004A8D] rounded-full"></div> Recruitment Performance Data</h3>
                <div className="h-[250px] md:h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs><linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#004A8D" stopOpacity={0.15} /><stop offset="95%" stopColor="#004A8D" stopOpacity={0} /></linearGradient></defs>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 700 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 700 }} />
                      <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.15)', padding: '16px' }} />
                      <Area type="monotone" dataKey="applicants" stroke="#004A8D" strokeWidth={4} fillOpacity={1} fill="url(#colorApps)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 md:p-12 rounded-[30px] md:rounded-[50px] border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6 md:mb-10"><h3 className="font-black text-base md:text-xl text-[#0F172A] uppercase italic underline decoration-[#E11D48] decoration-4 underline-offset-8">AI Talent Screen</h3><span className="text-[10px] md:text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 md:px-3 py-1 md:py-1.5 rounded-xl border border-emerald-100 uppercase">Live Feed</span></div>
                <div className="space-y-4 md:space-y-6">
                  {candidateFeed.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Users size={32} className="mx-auto mb-3 opacity-30" />
                      <p className="text-xs font-bold">No recent applications yet</p>
                    </div>
                  ) : (
                    candidateFeed.map(c => (
                      <div key={c.id} className="p-4 md:p-6 rounded-[20px] md:rounded-[30px] bg-slate-50 border border-slate-100 flex justify-between items-center hover:bg-white hover:shadow-xl transition-all hover:-translate-y-1">
                        <div><p className="text-[9px] md:text-[10px] font-black text-[#004A8D] mb-1 md:mb-2 uppercase tracking-widest">{c.id}</p><h4 className="font-black text-sm md:text-base text-slate-800 tracking-tight">{c.name}</h4><p className="text-[10px] md:text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-1">{c.role}</p></div>
                        <span className={`text-[10px] md:text-[11px] font-black px-2 md:px-3 py-1 md:py-1.5 rounded-xl shadow-lg text-white ${parseInt(c.match) >= 80 ? 'bg-emerald-500' : parseInt(c.match) >= 50 ? 'bg-amber-500' : 'bg-[#E11D48]'}`}>{c.match}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* System Logs Section */}
            <div className="bg-white p-6 md:p-10 rounded-[30px] md:rounded-[40px] border border-slate-100 shadow-sm mb-12">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-base md:text-xl text-[#0F172A] uppercase italic flex items-center gap-3">
                  <div className="w-2 h-6 bg-amber-500 rounded-full"></div> System Activity Logs
                </h3>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{systemLogs.length} entries</span>
              </div>
              <div className="space-y-3 max-h-[350px] overflow-y-auto">
                {systemLogs.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Clock size={32} className="mx-auto mb-3 opacity-30" />
                    <p className="text-xs font-bold">No system logs yet</p>
                  </div>
                ) : (
                  systemLogs.map((log, i) => (
                    <div key={log.id || i} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white transition-all">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${log.action === 'STATUS_CHANGE' ? 'bg-blue-50 text-blue-600' :
                        log.action === 'NEW_APPLICATION' ? 'bg-emerald-50 text-emerald-600' :
                          'bg-amber-50 text-amber-600'
                        }`}>
                        {log.action === 'STATUS_CHANGE' ? <Activity size={14} /> :
                          log.action === 'NEW_APPLICATION' ? <Users size={14} /> :
                            <AlertCircle size={14} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-700 truncate">{log.details}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{log.performedBy}</span>
                          <span className="text-[9px] font-bold text-slate-300">
                            {log.timestamp ? new Date(log.timestamp).toLocaleString() : ''}
                          </span>
                        </div>
                      </div>
                      <span className={`text-[8px] font-black px-2 py-1 rounded-lg uppercase tracking-widest shrink-0 ${log.action === 'STATUS_CHANGE' ? 'bg-blue-50 text-blue-600' :
                        log.action === 'NEW_APPLICATION' ? 'bg-emerald-50 text-emerald-600' :
                          'bg-slate-100 text-slate-500'
                        }`}>{log.action?.replace('_', ' ')}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {/* TAB: ATS Tracker */}
        {activeTab === 'jobs' && (
          <div className="mb-12 md:mb-24">
            <JobManagement />
          </div>
        )}

        {activeTab === 'ats' && (
          <div className="mb-12 md:mb-24">
            <ATSPanel />
          </div>
        )}
        {activeTab === 'analytics' && (
          <div className="mb-12 md:mb-24">
            <HRAnalytics />
          </div>
        )}

        {activeTab === 'interviews' && (
          <div className="mb-12 md:mb-24">
            <InterviewScheduler />
          </div>
        )}
      </main>

      {/* Official Footer */}
      <footer className="bg-[#002B54] text-white pt-16 md:pt-32 pb-8 md:pb-16 px-4 md:px-16 border-t-[8px] md:border-t-[12px] border-[#E11D48] text-left">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-20">
          <div className="col-span-1 md:col-span-2 space-y-8 md:space-y-12">
            <div className="flex items-center gap-3 md:gap-4"><div className="p-2 md:p-3 bg-white rounded-xl md:rounded-2xl shadow-xl"><Globe className="text-[#004A8D]" size={28} /></div><h4 className="text-2xl md:text-4xl font-black italic tracking-tighter uppercase leading-none">STAFFINGEN LLC</h4></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12 font-bold text-slate-300 text-sm">
              <div className="space-y-4 text-left"><h5 className="text-[#E11D48] text-[11px] md:text-[12px] font-black uppercase tracking-[0.3em] md:tracking-[0.35em] border-b border-white/10 pb-3 inline-block">US Headquarters</h5><p>114-05 101st Ave, Queens, NY 11419<br />3379 Peachtree Rd NE, Atlanta, GA 30326</p></div>
              <div className="space-y-4 text-left"><h5 className="text-[#E11D48] text-[11px] md:text-[12px] font-black uppercase tracking-[0.3em] md:tracking-[0.35em] border-b border-white/10 pb-3 inline-block">India Operational Hub</h5><p>CCC - Chandigarh Citi Center, VIP Road,<br />Zirakpur, Punjab 140603</p></div>
            </div>
          </div>
          <div className="space-y-6 md:space-y-10 text-left">
            <h5 className="font-black text-[11px] md:text-[12px] uppercase tracking-[0.3em] md:tracking-[0.35em] border-b border-white/10 pb-4 md:pb-5">Digital Network</h5>
            <div className="space-y-4 md:space-y-6 text-slate-300 font-bold text-sm"><p className="flex items-center gap-3 md:gap-4"><Mail size={16} className="text-[#E11D48]" /> info@staffingenLLC.com</p><p className="flex items-center gap-3 md:gap-4"><Phone size={16} className="text-[#E11D48]" /> +1-678-720-3211</p></div>
            <div className="flex gap-5 md:gap-6 pt-4 md:pt-8"><Linkedin size={22} className="hover:text-[#E11D48] cursor-pointer" /><Facebook size={22} className="hover:text-[#E11D48] cursor-pointer" /><Instagram size={22} className="hover:text-[#E11D48] cursor-pointer" /></div>
          </div>
          <div className="space-y-8 md:space-y-12 flex flex-col items-center md:items-end">
            <div className="bg-white px-6 md:px-8 py-4 md:py-5 rounded-[20px] md:rounded-[24px] flex flex-col items-center w-40 md:w-48 shadow-2xl border-b-[6px] md:border-b-8 border-[#004A8D] font-bold text-black uppercase tracking-widest text-[10px] md:text-xs">E-Verify Participant</div>
            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-[30px] md:rounded-[40px] text-center w-48 md:w-56 backdrop-blur-md">
              <ShieldCheck className="mx-auto mb-3 md:mb-4 text-[#E11D48]" size={28} />
              <p className="text-[10px] md:text-[11px] font-black text-slate-400 tracking-[0.2em] md:tracking-[0.3em] uppercase mb-2 leading-none">Audit Compliance</p>
              <p className="text-lg md:text-xl font-black text-white tracking-tighter italic">ISO 9001:2015</p>
            </div>
          </div>
        </div>
        <div className="max-w-[1600px] mx-auto mt-16 md:mt-32 pt-8 md:pt-12 border-t border-white/5 text-[10px] md:text-[11px] text-slate-500 font-black flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6 uppercase tracking-widest">
          <p>© 2024 STAFFINGEN LLC | Global Solutions Hub</p>
          <p>ISO 9001 Registered Organization</p>
        </div>
      </footer>
    </div>
  );
}