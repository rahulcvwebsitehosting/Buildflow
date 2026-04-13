
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { JobStatus, UserRole, JobPriority } from '../types';
import { 
  Search, Plus, ChevronRight, Briefcase, MapPin, Trash2, X, Sparkles, Loader2, ExternalLink, UserPlus, ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { suggestJobDescription } from '../geminiService';

export const JobList: React.FC = () => {
  const { jobs, customers, users, currentUser, addJob, deleteJob, addCustomer, isLoading } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isAddingQuickCustomer, setIsAddingQuickCustomer] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    customerId: '',
    assignedToId: '',
    siteAddress: { street: '', city: '', state: '', pin: '' },
    priority: JobPriority.MEDIUM,
    scheduledStartDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    estimatedDurationDays: 7,
    description: ''
  });

  const [quickCustomer, setQuickCustomer] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    type: 'company' as const,
    address: { street: '', city: '', state: '', pin: '' }
  });

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const customer = customers.find(c => c.id === job.customerId);
      const searchStr = `${job.title} ${job.jobNumber} ${customer?.companyName}`.toLowerCase();
      return searchStr.includes(searchTerm.toLowerCase());
    });
  }, [jobs, customers, searchTerm]);

  const handleAiSuggest = async () => {
    if (!formData.title) return;
    setIsSuggesting(true);
    const suggestion = await suggestJobDescription(formData.title);
    setFormData(prev => ({ ...prev, description: suggestion }));
    setIsSuggesting(false);
  };

  const handleQuickCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addCustomer(quickCustomer);
    setIsAddingQuickCustomer(false);
    setQuickCustomer({
      companyName: '', contactPerson: '', phone: '', email: '', type: 'company',
      address: { street: '', city: '', state: '', pin: '' }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title.length < 3) {
      alert("Please enter a title for the job.");
      return;
    }
    if (!formData.customerId || !formData.assignedToId) {
      alert("Please select a customer and project manager.");
      return;
    }
    
    const jobNumber = `JB${Math.floor(1000 + Math.random() * 9000)}`;
    await addJob({
      ...formData,
      jobNumber,
      status: JobStatus.CREATED
    });
    
    setIsAdding(false);
    setFormData({
      title: '', customerId: '', assignedToId: '',
      siteAddress: { street: '', city: '', state: '', pin: '' },
      priority: JobPriority.MEDIUM,
      scheduledStartDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      estimatedDurationDays: 7,
      description: ''
    });
  };

  const getStatusBadge = (status: JobStatus) => {
    switch (status) {
      case JobStatus.CREATED: return 'bg-white/5 text-slate-400 border-white/5';
      case JobStatus.SCHEDULED: return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case JobStatus.IN_PROGRESS: return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case JobStatus.COMPLETED: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-white/5 text-slate-500';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Active Jobs</h1>
          <p className="text-sm text-slate-500 font-medium">Manage your current site projects and team assignments.</p>
        </div>
        {currentUser?.role !== UserRole.STAFF && (
          <button 
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create new job
          </button>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#14161a] rounded-2xl shadow-2xl w-full max-w-xl p-8 relative border border-white/10">
            <button onClick={() => { setIsAdding(false); setIsAddingQuickCustomer(false); }} className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-lg transition-colors">
              <X className="h-5 w-5 text-slate-400" />
            </button>

            {isAddingQuickCustomer ? (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <button onClick={() => setIsAddingQuickCustomer(false)} className="flex items-center text-xs font-bold text-indigo-400 mb-6 hover:text-indigo-300">
                  <ArrowLeft className="h-3.5 w-3.5 mr-2" /> Back to job details
                </button>
                <h2 className="text-xl font-bold text-white mb-6">Quick add customer</h2>
                <form onSubmit={handleQuickCustomerSubmit} className="space-y-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5">Company name</label>
                      <input required value={quickCustomer.companyName} onChange={e => setQuickCustomer({...quickCustomer, companyName: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="Apex Structural Group" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">Primary contact</label>
                        <input required value={quickCustomer.contactPerson} onChange={e => setQuickCustomer({...quickCustomer, contactPerson: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none" placeholder="Mark Davis" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">Phone number</label>
                        <input required value={quickCustomer.phone} onChange={e => setQuickCustomer({...quickCustomer, phone: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none" placeholder="+1 (555) 000-0000" />
                      </div>
                    </div>
                  <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-indigo-700 transition-all mt-4">
                    Save customer
                  </button>
                </form>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                <h2 className="text-xl font-bold text-white mb-6">Create new job</h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5">Job title</label>
                      <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="Structural Remediation - Tower 4" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-xs font-semibold text-slate-400">Customer</label>
                          <button type="button" onClick={() => setIsAddingQuickCustomer(true)} className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase">+ Add new</button>
                        </div>
                        <select required value={formData.customerId} onChange={e => setFormData({...formData, customerId: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white">
                          <option value="">Select customer...</option>
                          {customers.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">Project manager</label>
                        <select required value={formData.assignedToId} onChange={e => setFormData({...formData, assignedToId: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white">
                          <option value="">Select manager...</option>
                          {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">Start date</label>
                        <input type="date" required value={formData.scheduledStartDate} onChange={e => setFormData({...formData, scheduledStartDate: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">Due date</label>
                        <input type="date" required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-xs font-semibold text-slate-400">Project scope & notes</label>
                        <button type="button" onClick={handleAiSuggest} disabled={isSuggesting || !formData.title} className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase flex items-center disabled:opacity-30">
                          {isSuggesting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Sparkles className="h-3 w-3 mr-1" />} Auto-suggest
                        </button>
                      </div>
                      <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white min-h-[100px]" placeholder="Brief project description or scope of work..." />
                    </div>
                  </div>
                  <div className="flex space-x-3 pt-2">
                    <button type="button" onClick={() => setIsAdding(false)} className="flex-1 px-4 py-3 bg-[#14161a] border border-white/10 text-slate-400 rounded-xl text-sm font-bold hover:text-white transition-all">Cancel</button>
                    <button type="submit" disabled={customers.length === 0} className="flex-[2] px-4 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-30">Create job</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-[#0d0e11] border border-white/5 rounded-2xl overflow-hidden">
        <div className="p-4 bg-white/5 border-b border-white/5">
          <div className="relative max-w-sm group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
            <input type="text" placeholder="Search by job ID or title..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#14161a] border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                <th className="px-6 py-4">Job ID</th>
                <th className="px-6 py-4">Project name</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-6"><div className="h-4 w-12 bg-white/5 rounded"></div></td>
                    <td className="px-6 py-6"><div className="h-4 w-48 bg-white/5 rounded"></div></td>
                    <td className="px-6 py-6"><div className="h-4 w-32 bg-white/5 rounded"></div></td>
                    <td className="px-6 py-6"><div className="h-6 w-20 bg-white/5 rounded-full"></div></td>
                    <td className="px-6 py-6"></td>
                  </tr>
                ))
              ) : filteredJobs.length > 0 ? filteredJobs.map((job) => {
                const customer = customers.find(c => c.id === job.customerId);
                return (
                  <tr key={job.id} className="hover:bg-white/[0.02] transition-all group">
                    <td className="px-6 py-6 text-xs font-bold text-indigo-400">{job.jobNumber}</td>
                    <td className="px-6 py-6">
                      <p className="text-sm font-bold text-white leading-tight">{job.title}</p>
                      <div className="flex items-center mt-1 text-[11px] text-slate-500">
                        <MapPin className="h-3 w-3 mr-1" /> {job.siteAddress.city}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-sm text-slate-400">{customer?.companyName || 'Private'}</td>
                    <td className="px-6 py-6">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(job.status)}`}>
                        {job.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-6 text-right space-x-2">
                      <Link to={`/jobs/${job.id}`} className="inline-flex items-center px-4 py-2 bg-white/5 border border-white/5 text-slate-300 rounded-xl text-xs font-bold hover:bg-white/10 hover:text-white transition-all">
                        Details <ChevronRight className="h-3.5 w-3.5 ml-1" />
                      </Link>
                      <button onClick={() => deleteJob(job.id)} className="p-2 text-slate-600 hover:text-red-500 transition-all"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="max-w-xs mx-auto">
                      <div className="h-14 w-14 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <Briefcase className="h-7 w-7 text-slate-600" />
                      </div>
                      <p className="text-white font-bold text-lg tracking-tight">No active jobs found</p>
                      <p className="text-slate-500 text-sm mt-1">Try a different search or create a new job entry.</p>
                      <button onClick={() => setIsAdding(true)} className="mt-6 px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 transition-all">Create your first job</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
