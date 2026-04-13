
import React, { useState } from 'react';
import { useStore } from '../store';
import { Plus, Search, Filter, Phone, Mail, MoreVertical, X, Trash2, Users, Loader2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CustomerList: React.FC = () => {
  const { customers, jobs, addCustomer, deleteCustomer } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    type: 'company' as const,
    address: { street: '', city: '', state: '', pin: '' }
  });

  const filteredCustomers = customers.filter(c => 
    c.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');

    const result = await addCustomer(formData);
    
    if (result.success) {
      setIsAdding(false);
      setFormData({
        companyName: '', contactPerson: '', phone: '', email: '', type: 'company',
        address: { street: '', city: '', state: '', pin: '' }
      });
    } else {
      setFormError(result.error || 'Check your internet connection and try again.');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Clients</h1>
          <p className="text-sm text-slate-500 font-medium">Your directory of property owners and development partners.</p>
        </div>
        <button 
          onClick={() => { setIsAdding(true); setFormError(''); }}
          className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 transition-all active:scale-95"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add client
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#14161a] rounded-2xl shadow-2xl w-full max-w-lg p-8 relative border border-white/10">
            <button onClick={() => setIsAdding(false)} className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-lg transition-colors">
              <X className="h-5 w-5 text-slate-400" />
            </button>
            <h2 className="text-xl font-bold text-white mb-6">Register a new client</h2>

            {formError && (
              <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold flex items-center">
                <AlertCircle className="h-4 w-4 mr-2" />
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Company / Organization name</label>
                <input required value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all" placeholder="Apex Structural Group" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Primary contact</label>
                  <input required value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none" placeholder="John Smith" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Phone number</label>
                  <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none" placeholder="+1 (555) 000-0000" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">Email address</label>
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-[#0d0e11] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none" placeholder="contact@apexgroup.com" />
              </div>

              <div className="flex space-x-3 pt-3">
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 px-4 py-3 bg-[#14161a] border border-white/10 text-slate-400 rounded-xl text-sm font-bold hover:text-white transition-all">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-[2] px-4 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center">
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : 'Save client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-[#0d0e11] border border-white/5 rounded-2xl overflow-hidden shadow-lg">
        <div className="p-4 bg-white/5 border-b border-white/5">
          <div className="relative max-w-sm group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 text-sm bg-[#14161a] border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="Search by name or company..." />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-white/5 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 text-left">Customer / Company</th>
                <th className="px-6 py-4 text-left">Contact info</th>
                <th className="px-6 py-4 text-left">Projects</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredCustomers.length > 0 ? filteredCustomers.map((customer) => {
                const activeJobsCount = jobs.filter(j => j.customerId === customer.id && j.status !== 'completed' && j.status !== 'closed').length;
                
                return (
                  <tr key={customer.id} className="hover:bg-white/[0.02] transition-all group">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-slate-300 font-bold text-sm">
                          {customer.companyName[0]}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-bold text-white">{customer.companyName}</div>
                          <div className="text-xs text-slate-500 font-medium">{customer.contactPerson}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-col text-xs text-slate-400 space-y-1">
                        <span className="flex items-center"><Phone className="h-3 w-3 mr-2" /> {customer.phone}</span>
                        {customer.email && <span className="flex items-center"><Mail className="h-3 w-3 mr-2" /> {customer.email}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${activeJobsCount > 0 ? 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20' : 'text-slate-600 bg-white/5 border-white/5'}`}>
                        {activeJobsCount} Active projects
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right">
                      <button onClick={() => deleteCustomer(customer.id)} className="p-2 text-slate-600 hover:text-red-500 transition-all"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="max-w-xs mx-auto">
                      <div className="h-14 w-14 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <Users className="h-7 w-7 text-slate-600" />
                      </div>
                      <p className="text-white font-bold text-lg tracking-tight">Your client list is empty</p>
                      <p className="text-slate-500 text-sm mt-1">Start by adding your first customer to manage their jobs.</p>
                      <button onClick={() => setIsAdding(true)} className="mt-6 px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 transition-all">Add your first client</button>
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
