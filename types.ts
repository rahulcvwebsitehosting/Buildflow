export enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff',
  COORDINATOR = 'coordinator'
}

export enum JobStatus {
  CREATED = 'created',
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CLOSED = 'closed'
}

export enum JobPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum ActivityType {
  CREATED = 'created',
  ASSIGNED = 'assigned',
  STATUS_CHANGE = 'status_change',
  NOTE = 'note',
  PHOTO_UPLOAD = 'photo_upload',
  COMPLETED = 'completed'
}

export enum LeadStatus {
  INQUIRY = 'inquiry',
  QUOTE_SENT = 'quote_sent',
  NEGOTIATION = 'negotiation',
  CONTRACT_SIGNED = 'contract_signed',
  ARCHIVED = 'archived'
}

export interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  avatarUrl?: string;
}

export interface Customer {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  type: 'individual' | 'company' | 'government' | 'other';
  address: {
    street: string;
    city: string;
    state: string;
    pin: string;
  };
  internalNotes?: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  companyName: string;
  contactPerson: string;
  email?: string;
  phone?: string;
  estimatedValue?: number;
  status: LeadStatus;
  notes?: string;
  createdAt: string;
}

export interface Job {
  id: string;
  jobNumber: string;
  customerId: string;
  assignedToId: string;
  title: string;
  description?: string;
  siteAddress: {
    street: string;
    city: string;
    state: string;
    pin: string;
  };
  status: JobStatus;
  priority: JobPriority;
  scheduledStartDate: string;
  dueDate: string;
  actualStartDate?: string;
  actualCompletionDate?: string;
  estimatedDurationDays: number;
  createdAt: string;
}

export interface ProjectDoc {
  id: string;
  jobId: string;
  name: string;
  fileUrl: string;
  fileType: string;
  uploadedBy: string;
  createdAt: string;
}

export interface DailyLog {
  id: string;
  jobId: string;
  staffId: string;
  weather?: string;
  workDone: string;
  materialsUsed?: string;
  manHours?: number;
  createdAt: string;
}

export interface JobActivity {
  id: string;
  jobId: string;
  userId: string;
  type: ActivityType;
  content: string;
  imageUrls?: string[];
  oldStatus?: JobStatus;
  newStatus?: JobStatus;
  createdAt: string;
}