
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore } from '../store';
import { 
  JobStatus, ActivityType, UserRole 
} from '../types';
import { 
  MapPin, Calendar, User, Clock, CheckCircle, 
  Plus, MessageSquare, Image as ImageIcon, ChevronRight, 
  AlertTriangle, Sparkles, Send, RefreshCw, FileText, Download,
  CloudRain, HardHat, Hammer, History, FilePlus
} from 'lucide-react';
import { generateJobSummary } from '../geminiService';

export const JobDetail: React.FC = () => {
  const { id } = useParams();
  const { 
    jobs, customers, users, activities, documents, dailyLogs,
    addActivity, updateJob, currentUser, uploadDocument, addDailyLog 
  } = useStore();
  
  const job = jobs.find(j => j.id === id);
  const customer = customers.find(c => c.id === job?.customerId);
  const assignedTo = users.find(u => u.id === job?.assignedToId);
  const jobActivities = activities.filter(a => a.jobId === id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const jobDocs = documents.filter(d => d.jobId === id);
  const jobLogs = dailyLogs.filter(l => l.jobId === id);

  const [noteContent, setNoteContent] = useState('');
  const [activeTab, setActiveTab] = useState<'timeline' | 'docs' | 'logs'>('timeline');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  // Daily Log Form State
  const [logWork, setLogWork] = useState('');
  const [logWeather, setLogWeather] = useState('Clear');
  const [logHours, setLogHours] = useState('8');

  if (!job) return (
    <div className="flex flex-col items-center justify-center py-20">
      <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
      <h2 className="text-xl font-bold">Job Not Found</h2>
      <Link to="/jobs" className="mt-4 text-indigo-600 font-bold hover:underline">Back to Jobs</Link>
    </div>
  );

  const handleAddNote = () => {
    if (!noteContent.trim() || !currentUser) return;
    addActivity({
      jobId: job.id,
      userId: currentUser.id,
      type: ActivityType.NOTE,
      content: noteContent
    });
    setNoteContent('');
  };

  const handleStatusChange = (newStatus: JobStatus) => {
    if (!currentUser) return;
    updateJob(job.id, { status: newStatus });
    addActivity({
      jobId: job.id,
      userId: currentUser.id,
      type: ActivityType.STATUS_CHANGE,
      content: `Status updated to ${newStatus.replace('_', ' ').toUpperCase()}`,
      oldStatus: job.status,
      newStatus
    });
  };

  const handleAiSummary = async () => {
    setIsSummarizing(true);
    const contentList = jobActivities.map(a => a.content);
    const summary = await generateJobSummary(job.title, contentList);
    setAiSummary(summary || "Summary generation failed.");
    setIsSummarizing(false);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !logWork) return;
    addDailyLog({
      jobId: job.id,
      staffId: currentUser.id,
      weather: logWeather,
      workDone: logWork,
      manHours: parseInt(logHours)
    });
    setLogWork('');
  };

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto px-4">
      {/* Breadcrumbs & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 text-sm text-gray-500 font-medium">
          <Link to="/jobs" className="hover:text-indigo-600 transition-colors">Jobs</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-bold">{job.jobNumber}</span>
        </div>
        <div className="flex space-x-2">
          {currentUser?.role !== UserRole.STAFF && (
            <button className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-all">
              Manage Access
            </button>
          )}
          {job.status !== JobStatus.COMPLETED && (
            <button 
              onClick={() => handleStatusChange(JobStatus.COMPLETED)}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black shadow-lg hover:bg-emerald-700 transition-all active:scale-95"
            >
              Complete Job
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Job Overview & Tabs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-sm rounded-2xl border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-black text-gray-900 tracking-tight">{job.title}</h1>
                  <p className="text-slate-500 font-medium mt-1">{customer?.companyName}</p>
                </div>
                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                  job.status === JobStatus.IN_PROGRESS ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-slate-50 text-slate-700 border-slate-100'
                }`}>
                  {job.status.replace('_', ' ')}
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="p-2 bg-white rounded-lg shadow-sm"><User className="h-4 w-4 text-indigo-600" /></div>
                  <div><p className="text-[10px] font-black uppercase text-slate-400">Assigned Lead</p><p className="text-sm font-bold text-slate-900">{assignedTo?.fullName}</p></div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="p-2 bg-white rounded-lg shadow-sm"><MapPin className="h-4 w-4 text-emerald-600" /></div>
                  <div><p className="text-[10px] font-black uppercase text-slate-400">Site Address</p><p className="text-sm font-bold text-slate-900">{job.siteAddress.city}</p></div>
                </div>
              </div>
            </div>
            
            {/* Tab Navigation */}
            <div className="border-t border-slate-100 flex p-1 bg-slate-50/50">
              {(['timeline', 'docs', 'logs'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
                    activeTab === tab ? 'bg-white text-indigo-600 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {tab === 'timeline' && 'Activity Feed'}
                  {tab === 'docs' && 'Document Vault'}
                  {tab === 'logs' && 'Daily Site Logs'}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="transition-all duration-300">
            {activeTab === 'timeline' && (
              <div className="space-y-6">
                <div className="bg-indigo-600 p-6 rounded-2xl text-white shadow-xl relative overflow-hidden group">
                  <Sparkles className="absolute -right-4 -top-4 h-32 w-32 opacity-10 group-hover:scale-110 transition-transform duration-700" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-black uppercase tracking-widest text-indigo-100 flex items-center">
                        <Sparkles className="h-4 w-4 mr-2" /> AI Progress Synthesis
                      </h3>
                      <button onClick={handleAiSummary} disabled={isSummarizing} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50">
                        <RefreshCw className={`h-4 w-4 ${isSummarizing ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                    {aiSummary ? (
                      <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                        <p className="text-sm font-medium leading-relaxed italic">"{aiSummary}"</p>
                      </div>
                    ) : (
                      <p className="text-indigo-100 text-sm">Reviewing {jobActivities.length} recent updates to generate a high-level executive summary.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <div className="flex items-center mb-6 space-x-2">
                    <History className="h-5 w-5 text-slate-400" />
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Project Timeline</h3>
                  </div>
                  <div className="space-y-6 relative">
                    <div className="absolute left-2.5 top-0 bottom-0 w-0.5 bg-slate-100"></div>
                    {jobActivities.length > 0 ? jobActivities.map(activity => (
                      <div key={activity.id} className="relative pl-10">
                        <div className="absolute left-0 top-1 h-5 w-5 rounded-full bg-white border-4 border-indigo-600 shadow-sm z-10"></div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-black text-slate-900">{users.find(u => u.id === activity.userId)?.fullName || 'System'}</span>
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{new Date(activity.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                          {activity.content}
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-10">
                        <p className="text-slate-400 text-sm font-medium italic">No activity recorded yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'docs' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-2">
                   <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Project Files</h3>
                   <button className="text-xs font-bold text-indigo-600 flex items-center bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">
                     <Plus className="h-3 w-3 mr-1" /> Upload New
                   </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {jobDocs.length > 0 ? jobDocs.map(doc => (
                    <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between hover:shadow-md transition-all group">
                      <div className="flex items-center space-x-3">
                        <div className="p-3 bg-red-50 rounded-xl group-hover:bg-red-100 transition-colors"><FileText className="h-5 w-5 text-red-500" /></div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 truncate max-w-[120px]">{doc.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{doc.fileType || 'PDF Document'}</p>
                        </div>
                      </div>
                      <button className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  )) : (
                    <div className="col-span-full py-16 bg-white rounded-2xl border border-dashed border-slate-200 text-center">
                      <div className="h-12 w-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CloudRain className="h-6 w-6 text-slate-300" />
                      </div>
                      <p className="text-slate-500 text-sm font-medium">Vault is empty</p>
                      <p className="text-slate-400 text-xs mt-1">Upload blueprints, permits, or site photos.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'logs' && (
              <div className="space-y-6">
                {/* Daily Log Submission Form - Only for Staff/Admin */}
                {(currentUser?.role === UserRole.STAFF || currentUser?.role === UserRole.ADMIN) && (
                  <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-xl">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center">
                      <HardHat className="h-4 w-4 mr-2" /> Submit Daily Site Log
                    </h3>
                    <form onSubmit={handleAddLog} className="space-y-4">
                      <div>
                        <textarea
                          required
                          value={logWork}
                          onChange={(e) => setLogWork(e.target.value)}
                          placeholder="What work was completed today?"
                          className="w-full bg-slate-800 border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <select 
                          value={logWeather}
                          onChange={(e) => setLogWeather(e.target.value)}
                          className="bg-slate-800 border-slate-700 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                          <option>Clear</option>
                          <option>Overcast</option>
                          <option>Rainy</option>
                          <option>Windy</option>
                        </select>
                        <input
                          type="number"
                          value={logHours}
                          onChange={(e) => setLogHours(e.target.value)}
                          className="bg-slate-800 border-slate-700 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                          placeholder="Man Hours"
                        />
                      </div>
                      <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl transition-all active:scale-95 flex items-center justify-center">
                        <Send className="h-4 w-4 mr-2" /> Post Site Report
                      </button>
                    </form>
                  </div>
                )}

                {/* Log History */}
                <div className="space-y-4">
                  {jobLogs.length > 0 ? jobLogs.map(log => (
                    <div key={log.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
                        <div className="flex items-center space-x-2">
                          <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center text-[10px] font-black text-indigo-600">
                             {users.find(u => u.id === log.staffId)?.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{users.find(u => u.id === log.staffId)?.fullName}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{new Date(log.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex space-x-3 text-[10px] font-black uppercase text-slate-500">
                          <span className="flex items-center"><CloudRain className="h-3 w-3 mr-1" /> {log.weather}</span>
                          <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {log.manHours}h</span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed font-medium">
                         {log.workDone}
                      </p>
                    </div>
                  )) : (
                    <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
                      <p className="text-slate-400 text-sm font-medium italic">No site logs submitted yet.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interaction & Attachments */}
        <div className="space-y-6">
          <div className="bg-white shadow-sm rounded-2xl border border-slate-200 p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6 flex items-center">
              <MessageSquare className="h-4 w-4 mr-2 text-indigo-500" /> Collaboration
            </h3>
            <div className="space-y-4">
              <textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Add a private team note..."
                className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none min-h-[120px] transition-all"
              />
              <button 
                onClick={handleAddNote}
                className="w-full flex items-center justify-center py-3 bg-slate-900 text-white rounded-xl text-sm font-black hover:bg-slate-800 transition-all active:scale-95 shadow-lg"
              >
                Post Note <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-2xl border border-slate-200 p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-4 flex items-center">
              <ImageIcon className="h-4 w-4 mr-2 text-emerald-500" /> Job Attachments
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <button className="py-8 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center group hover:bg-slate-100 transition-colors">
                <FilePlus className="h-6 w-6 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                <span className="text-[10px] font-black text-slate-400 uppercase mt-2">Upload Image / File</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ArrowRight = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);
