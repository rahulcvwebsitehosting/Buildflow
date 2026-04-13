
import React from 'react';
import { useStore } from '../store';
import { JobStatus } from '../types';
import { 
  Calendar, MapPin, ChevronRight, CheckCircle, AlertTriangle, Briefcase 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const StaffDashboard: React.FC = () => {
  const { currentUser, jobs, customers } = useStore();
  
  if (!currentUser) return null;

  const myJobs = jobs.filter(j => j.assignedToId === currentUser.id);
  const activeJobs = myJobs.filter(j => j.status !== JobStatus.COMPLETED && j.status !== JobStatus.CLOSED);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getStatusBadge = (status: JobStatus) => {
    switch (status) {
      case JobStatus.SCHEDULED: return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case JobStatus.IN_PROGRESS: return 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20';
      case JobStatus.COMPLETED: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-slate-400 bg-white/5 border-white/5';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="p-10 rounded-[2rem] bg-indigo-600 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold tracking-tight">{getGreeting()}, {currentUser.fullName.split(' ')[0]}!</h1>
          <p className="text-indigo-100/80 mt-2 font-medium text-lg">Welcome back. You have <span className="text-white font-bold">{activeJobs.length} jobs</span> assigned to you today.</p>
        </div>
        <div className="absolute top-0 right-[-5%] p-4 opacity-5 pointer-events-none">
          <Briefcase size={220} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white tracking-tight px-1">Your assigned jobs</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeJobs.length > 0 ? activeJobs.map(job => {
            const customer = customers.find(c => c.id === job.customerId);
            const isOverdue = new Date(job.dueDate) < new Date();

            return (
              <div key={job.id} className="bg-[#0d0e11] border border-white/5 rounded-2xl shadow-lg overflow-hidden group hover:border-white/10 transition-all">
                <Link to={`/jobs/${job.id}`} className="block p-7">
                  <div className="flex justify-between items-start mb-5">
                    <div>
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border mb-3 ${getStatusBadge(job.status)}`}>
                        {job.status.replace('_', ' ')}
                      </span>
                      <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-indigo-400 transition-colors">{job.title}</h3>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{customer?.companyName || 'Private Job'}</p>
                    </div>
                    {isOverdue && (
                      <div className="flex items-center text-red-500 bg-red-500/10 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-red-500/20">
                        Overdue
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs font-bold text-slate-500 mb-6">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-indigo-500" />
                      <span className="truncate">{job.siteAddress.city}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-indigo-500" />
                      <span>Due {new Date(job.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Site management details</span>
                    <ChevronRight className="h-4 w-4 text-slate-700 group-hover:text-white transition-all group-hover:translate-x-1" />
                  </div>
                </Link>
              </div>
            );
          }) : (
            <div className="col-span-full py-20 bg-[#0d0e11] border border-dashed border-white/10 rounded-2xl text-center flex flex-col items-center">
              <div className="h-16 w-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/5">
                <CheckCircle className="h-8 w-8 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">All caught up!</h3>
              <p className="text-slate-500 font-medium mt-1">You have no active job assignments at the moment.</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#0d0e11] border border-white/5 p-8 rounded-2xl shadow-xl">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-8">Performance overview</h3>
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold text-white">{myJobs.length}</p>
            <p className="text-[10px] text-slate-600 uppercase font-bold tracking-widest mt-2">Jobs assigned</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-emerald-500">{myJobs.filter(j => j.status === JobStatus.COMPLETED).length}</p>
            <p className="text-[10px] text-slate-600 uppercase font-bold tracking-widest mt-2">Jobs completed</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-indigo-500">100%</p>
            <p className="text-[10px] text-slate-600 uppercase font-bold tracking-widest mt-2">Safety rating</p>
          </div>
        </div>
      </div>
    </div>
  );
};
