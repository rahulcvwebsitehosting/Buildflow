
import { create } from 'zustand';
import { supabase } from './supabaseClient';
import { 
  User, UserRole, Customer, Job, JobActivity, JobStatus, JobPriority, ActivityType,
  Lead, LeadStatus, ProjectDoc, DailyLog
} from './types';

interface BuildFlowStore {
  currentUser: User | null;
  users: User[];
  customers: Customer[];
  jobs: Job[];
  activities: JobActivity[];
  leads: Lead[];
  documents: ProjectDoc[];
  dailyLogs: DailyLog[];
  isLoading: boolean;
  
  // Auth
  initialize: () => Promise<void>;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  
  // Data actions
  fetchData: () => Promise<void>;
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>;
  deleteCustomer: (id: string) => Promise<void>;
  addJob: (job: Omit<Job, 'id' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>;
  updateJob: (id: string, updates: Partial<Job>) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
  addActivity: (activity: Omit<JobActivity, 'id' | 'createdAt'>) => Promise<void>;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => Promise<void>;
  updateLeadStatus: (id: string, status: LeadStatus) => Promise<void>;
  addDailyLog: (log: Omit<DailyLog, 'id' | 'createdAt'>) => Promise<void>;
  uploadDocument: (doc: Omit<ProjectDoc, 'id' | 'createdAt'>) => Promise<void>;
  
  // Audit Logger
  logAction: (action: string, details?: any) => Promise<void>;
}

const getProfileWithHealing = async (userId: string, maxAttempts = 4) => {
  let attempts = 0;
  while (attempts < maxAttempts) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profile) return { profile, error: null };
    await new Promise(resolve => setTimeout(resolve, 800));
    attempts++;
  }
  const { data: healedProfile, error: rpcError } = await supabase.rpc('sync_current_profile');
  if (healedProfile) return { profile: healedProfile, error: null };
  return { profile: null, error: rpcError?.message || 'Profile sync failed' };
};

export const useStore = create<BuildFlowStore>((set, get) => ({
  currentUser: null,
  users: [],
  customers: [],
  jobs: [],
  activities: [],
  leads: [],
  documents: [],
  dailyLogs: [],
  isLoading: true,

  logAction: async (action: string, details: any = {}) => {
    const user = get().currentUser;
    if (!user) return;
    await supabase.from('activity_logs').insert([{
      user_id: user.id,
      action,
      details
    }]);
  },

  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { profile } = await getProfileWithHealing(session.user.id, 2);
        if (profile) {
          set({ 
            currentUser: { 
              id: profile.id, 
              email: profile.email, 
              username: profile.email.split('@')[0], 
              fullName: profile.full_name,
              role: profile.role as UserRole,
              isActive: true 
            }
          });
          await get().fetchData();
        }
      }
    } catch (err) {
      console.error("Initialization error:", err);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchData: async () => {
    const user = get().currentUser;
    if (!user) return;

    try {
      const [customers, jobs, activities, profiles, leads, docs, logs] = await Promise.all([
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }),
        supabase.from('job_activities').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*'),
        supabase.from('leads').select('*').order('created_at', { ascending: false }),
        supabase.from('job_documents').select('*').order('created_at', { ascending: false }),
        supabase.from('daily_site_logs').select('*').order('created_at', { ascending: false })
      ]);

      set({ 
        customers: customers.data?.map(c => ({
          id: c.id,
          companyName: c.company_name,
          contactPerson: c.contact_person,
          phone: c.phone,
          email: c.email,
          type: c.type as any,
          address: { street: c.address_street, city: c.address_city, state: c.address_state, pin: c.address_pin },
          createdAt: c.created_at
        })) || [],
        jobs: jobs.data?.map(j => ({
          id: j.id,
          jobNumber: j.job_number,
          customerId: j.customer_id,
          assignedToId: j.assigned_to_id,
          title: j.title,
          description: j.description,
          siteAddress: { street: j.site_street, city: j.site_city, state: j.site_state, pin: j.site_pin },
          status: j.status as JobStatus,
          priority: j.priority as JobPriority,
          scheduledStartDate: j.scheduled_start_date,
          dueDate: j.due_date,
          createdAt: j.created_at,
          estimatedDurationDays: j.estimated_duration_days
        })) || [],
        activities: activities.data?.map(a => ({
          id: a.id,
          jobId: a.job_id,
          userId: a.user_id,
          type: a.type as ActivityType,
          content: a.content,
          imageUrls: a.image_urls,
          oldStatus: a.old_status as JobStatus,
          newStatus: a.new_status as JobStatus,
          createdAt: a.created_at
        })) || [],
        users: profiles.data?.map(p => ({
          id: p.id,
          email: p.email,
          username: p.email.split('@')[0],
          fullName: p.full_name,
          role: p.role as UserRole,
          isActive: true
        })) || [],
        leads: leads.data?.map(l => ({
          id: l.id,
          companyName: l.company_name,
          contactPerson: l.contact_person,
          email: l.email,
          phone: l.phone,
          estimatedValue: l.estimated_value,
          status: l.status as LeadStatus,
          notes: l.notes,
          createdAt: l.created_at
        })) || [],
        documents: docs.data?.map(d => ({
          id: d.id,
          jobId: d.job_id,
          name: d.name,
          fileUrl: d.file_url,
          fileType: d.file_type,
          uploadedBy: d.uploaded_by,
          createdAt: d.created_at
        })) || [],
        dailyLogs: logs.data?.map(l => ({
          id: l.id,
          jobId: l.job_id,
          staffId: l.staff_id,
          weather: l.weather,
          workDone: l.work_done,
          materials_used: l.materials_used,
          manHours: l.man_hours,
          createdAt: l.created_at
        })) || []
      });
    } catch (error) {
      console.warn("Data fetch failed:", error);
    }
  },

  signUp: async (email, password, fullName, role) => {
    if (role === UserRole.ADMIN) {
      return { success: false, error: "Administrative registration is restricted." };
    }
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { 
          data: { full_name: fullName, role: role } 
        }
      });
      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },

  login: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ 
        email, 
        password: password || '' 
      });
      if (error) {
        if (error.message.includes('Email not confirmed')) {
          return { success: false, error: "Please verify your email address before logging in." };
        }
        return { success: false, error: error.message };
      }
      if (data?.user) {
        const { profile } = await getProfileWithHealing(data.user.id);
        if (profile) {
          set({ currentUser: {
            id: profile.id,
            email: profile.email,
            username: profile.email.split('@')[0],
            fullName: profile.full_name,
            role: profile.role as UserRole,
            isActive: true
          } });
          await get().fetchData();
          get().logAction('USER_LOGIN');
          return { success: true };
        } else {
          return { success: false, error: "Profile synchronization failed." };
        }
      }
      return { success: false, error: "Authentication failed." };
    } catch (err: any) {
      return { success: false, error: err.message || "An unexpected error occurred." };
    }
  },

  logout: async () => {
    await get().logAction('USER_LOGOUT');
    await supabase.auth.signOut();
    set({ currentUser: null, customers: [], jobs: [], activities: [], leads: [], documents: [], dailyLogs: [] });
  },

  addCustomer: async (customerData) => {
    const { error } = await supabase.from('customers').insert([{
      company_name: customerData.companyName,
      contact_person: customerData.contactPerson,
      phone: customerData.phone,
      email: customerData.email,
      type: customerData.type,
      address_street: customerData.address.street,
      address_city: customerData.address.city,
      address_state: customerData.address.state,
      address_pin: customerData.address.pin
    }]);
    if (error) return { success: false, error: error.message };
    
    await get().logAction('CREATE_CUSTOMER', { name: customerData.companyName });
    await get().fetchData();
    return { success: true };
  },

  deleteCustomer: async (id) => {
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (!error) {
      await get().logAction('DELETE_CUSTOMER', { id });
      await get().fetchData();
    }
  },

  addJob: async (jobData) => {
    const { error } = await supabase.from('jobs').insert([{
      job_number: jobData.jobNumber,
      customer_id: jobData.customerId,
      assigned_to_id: jobData.assignedToId,
      title: jobData.title,
      description: jobData.description,
      site_street: jobData.siteAddress.street,
      site_city: jobData.siteAddress.city,
      site_state: jobData.siteAddress.state,
      site_pin: jobData.siteAddress.pin,
      status: jobData.status,
      priority: jobData.priority,
      scheduled_start_date: jobData.scheduledStartDate,
      due_date: jobData.dueDate,
      estimated_duration_days: jobData.estimatedDurationDays
    }]);
    if (error) return { success: false, error: error.message };

    await get().logAction('CREATE_JOB', { title: jobData.title, job_number: jobData.jobNumber });
    await get().fetchData();
    return { success: true };
  },

  updateJob: async (id, updates) => {
    const { error } = await supabase.from('jobs').update(updates).eq('id', id);
    if (!error) {
      await get().logAction('UPDATE_JOB', { id, updates });
      await get().fetchData();
    }
  },

  deleteJob: async (id) => {
    const { error } = await supabase.from('jobs').delete().eq('id', id);
    if (!error) {
      await get().logAction('DELETE_JOB', { id });
      await get().fetchData();
    }
  },

  addActivity: async (activityData) => {
    const { error } = await supabase.from('job_activities').insert([{
      job_id: activityData.jobId,
      user_id: activityData.userId,
      type: activityData.type,
      content: activityData.content,
      image_urls: activityData.image_urls || [],
      old_status: activityData.oldStatus,
      new_status: activityData.newStatus
    }]);
    if (!error) await get().fetchData();
  },

  addLead: async (leadData) => {
    const { error } = await supabase.from('leads').insert([{
      company_name: leadData.companyName,
      contact_person: leadData.contactPerson,
      email: leadData.email,
      phone: leadData.phone,
      estimated_value: leadData.estimatedValue,
      status: leadData.status,
      notes: leadData.notes
    }]);
    if (!error) {
      await get().logAction('CREATE_LEAD', { company: leadData.companyName });
      await get().fetchData();
    }
  },

  updateLeadStatus: async (id, status) => {
    const { error } = await supabase.from('leads').update({ status }).eq('id', id);
    if (!error) {
      await get().logAction('UPDATE_LEAD_STATUS', { id, status });
      await get().fetchData();
    }
  },

  addDailyLog: async (logData) => {
    const { error } = await supabase.from('daily_site_logs').insert([{
      job_id: logData.jobId,
      staff_id: logData.staffId,
      weather: logData.weather,
      work_done: logData.workDone,
      materials_used: logData.materials_used,
      man_hours: logData.man_hours
    }]);
    if (!error) {
      await get().logAction('SUBMIT_DAILY_LOG', { job_id: logData.jobId });
      await get().fetchData();
    }
  },

  uploadDocument: async (docData) => {
    const { error } = await supabase.from('job_documents').insert([{
      job_id: docData.jobId,
      name: docData.name,
      file_url: docData.fileUrl,
      file_type: docData.fileType,
      uploaded_by: docData.uploadedBy
    }]);
    if (!error) {
      await get().logAction('UPLOAD_DOCUMENT', { name: docData.name });
      await get().fetchData();
    }
  }
}));
