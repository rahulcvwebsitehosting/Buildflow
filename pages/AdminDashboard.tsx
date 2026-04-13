
import React from 'react';
import { 
  Users, Briefcase, CheckCircle, Clock, ShieldCheck, DollarSign, ArrowRight, Download, Filter, Calendar as CalendarIcon
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell
} from 'recharts';
import { useStore } from '../store';
import { JobStatus, UserRole, LeadStatus } from '../types';
import { Link } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { customers, jobs, users, activities, currentUser, leads } = useStore();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const name = currentUser?.fullName.split(' ')[0] || "User";

  const monthlyData = [
    { name: 'Jan', value: 4000 }, { name: 'Feb', value: 3000 }, { name: 'Mar', value: 5000 },
    { name: 'Apr', value: 2780 }, { name: 'May', value: 1890 }, { name: 'Jun', value: 2390 },
    { name: 'Jul', value: 3490 }, { name: 'Aug', value: 4400 }, { name: 'Sep', value: 3800 },
    { name: 'Oct', value: 4100 }, { name: 'Nov', value: 4800 }, { name: 'Dec', value: 5500 },
  ];

  const stats = [
    { label: 'Pending quotes', value: '12', color: 'from-emerald-600 to-emerald-800' },
    { label: 'Active jobs', value: jobs.filter(j => j.status !== JobStatus.COMPLETED).length, color: 'from-indigo-600 to-indigo-800' },
    { label: 'Completed this week', value: '4', color: 'from-slate-700 to-slate-900' },
  ];

  if (jobs.length === 0 && customers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-16 w-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6">
          <Briefcase className="h-8 w-8 text-slate-400" />
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Welcome to BuildFlow</h2>
        <p className="text-slate-500 max-w-sm mt-2 font-medium">Your site office is ready. Start by adding your first client or creating a job.</p>
        <div className="flex space-x-4 mt-8">
          <Link to="/customers" className="px-6 py-3 bg-[#14161a] border border-white/10 text-white font-bold rounded-xl hover:bg-white/5 transition-all text-sm">
            Add Client
          </Link>
          <Link to="/jobs" className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/10 hover:bg-indigo-700 transition-all text-sm">
            Create Job
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {getGreeting()}, {name}
          </h1>
          <p className="text-slate-400 text-sm mt-1">Here is a summary of what's happening today.</p>
        </div>
        <div className="flex space-x-3">
           <button className="flex items-center px-4 py-2 bg-[#14161a] border border-white/10 rounded-xl text-slate-300 hover:text-white transition-all text-xs font-bold">
             <Filter className="h-3.5 w-3.5 mr-2" /> Filter
           </button>
           <button className="flex items-center px-4 py-2 bg-indigo-600 rounded-xl text-white hover:bg-indigo-700 transition-all text-xs font-bold shadow-sm shadow-indigo-500/10">
             <Download className="h-3.5 w-3.5 mr-2" /> Export
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className={`p-6 rounded-2xl bg-gradient-to-br ${stat.color} border border-white/5`}>
            <p className="text-white/60 text-xs font-bold uppercase tracking-wider">{stat.label}</p>
            <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#0d0e11] border border-white/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-base font-bold text-white">Monthly revenue</h2>
            <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-slate-400 outline-none">
              <option>Last 12 months</option>
            </select>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#14161a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }}
                  itemStyle={{ color: '#fff', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#0d0e11] border border-white/5 rounded-2xl p-6">
          <h2 className="text-base font-bold text-white mb-6">Upcoming schedule</h2>
          <div className="space-y-4">
             {[
               { date: '24 FEB', time: '09:00', title: 'Foundation Inspection', site: 'Metro Plaza' },
               { date: '26 FEB', time: '14:30', title: 'Site Handover', site: 'West Gate' }
             ].map((event, i) => (
               <div key={i} className="flex items-start space-x-4 p-4 bg-white/5 rounded-xl">
                  <div className="text-center min-w-[50px]">
                     <p className="text-xs font-bold text-indigo-400">{event.date}</p>
                     <p className="text-[10px] text-slate-500 font-medium mt-0.5">{event.time}</p>
                  </div>
                  <div>
                     <p className="text-sm font-bold text-white">{event.title}</p>
                     <p className="text-xs text-slate-500 mt-0.5">{event.site}</p>
                  </div>
               </div>
             ))}
          </div>
          <Link to="/jobs" className="mt-8 flex items-center justify-center w-full py-2.5 text-xs font-bold text-slate-400 hover:text-white border border-white/5 rounded-xl transition-all">
            View full calendar
          </Link>
        </div>
      </div>

      <div className="bg-[#0d0e11] border border-white/5 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Recent activity</h2>
          <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300">View all</button>
        </div>
        <div className="divide-y divide-white/5">
           {jobs.slice(0, 5).map((job) => (
             <div key={job.id} className="px-6 py-4 flex items-center justify-between group hover:bg-white/[0.02] transition-all">
                <div className="flex items-center space-x-4">
                   <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 text-xs font-bold border border-white/5">
                      {job.jobNumber}
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white">{job.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{customers.find(c => c.id === job.customerId)?.companyName || 'Private Job'}</p>
                   </div>
                </div>
                <div className="flex items-center space-x-6">
                   <div className="text-right hidden sm:block">
                      <p className="text-xs font-bold text-white">$ {Math.floor(Math.random() * 50000 + 10000).toLocaleString()}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Estimated budget</p>
                   </div>
                   <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                      job.status === 'completed' ? 'text-emerald-400 bg-emerald-400/10' : 'text-slate-400 bg-white/5'
                    }`}>
                      {job.status.replace('_', ' ')}
                   </span>
                </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};
