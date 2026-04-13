
import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, LayoutDashboard, Users, Briefcase, LogOut, Bell, Search, Clock, CheckCircle, ChevronDown
} from 'lucide-react';
import { useStore } from '../../store';
import { UserRole, ActivityType } from '../../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout, activities, users } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState<Set<string>>(new Set());
  
  const notificationRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return <>{children}</>;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const recentNotifications = activities
    .slice(0, 5)
    .map(activity => {
      const user = users.find(u => u.id === activity.userId);
      return {
        ...activity,
        userName: user?.fullName || 'System',
        isRead: readNotifications.has(activity.id)
      };
    });

  const unreadCount = recentNotifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = () => {
    const newRead = new Set(readNotifications);
    recentNotifications.forEach(n => newRead.add(n.id));
    setReadNotifications(newRead);
  };

  const navItems = [
    { 
      label: 'Dashboard', 
      path: currentUser.role === UserRole.ADMIN ? '/admin/dashboard' : 
            currentUser.role === UserRole.COORDINATOR ? '/coordinator/dashboard' : '/staff/my-jobs',
      icon: LayoutDashboard,
      roles: [UserRole.ADMIN, UserRole.COORDINATOR, UserRole.STAFF]
    },
    { label: 'Customers', path: '/customers', icon: Users, roles: [UserRole.ADMIN, UserRole.COORDINATOR] },
    { label: 'All Jobs', path: '/jobs', icon: Briefcase, roles: [UserRole.ADMIN, UserRole.COORDINATOR] },
  ].filter(item => item.roles.includes(currentUser.role));

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-20 lg:w-64 glass-sidebar transition-all duration-300">
          <div className="flex items-center justify-center lg:justify-start h-20 px-6">
            <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.3)]">
              <Briefcase className="text-white h-6 w-6" />
            </div>
            <span className="ml-3 hidden lg:block text-white font-extrabold text-xl tracking-tighter">BuildFlow</span>
          </div>
          
          <div className="flex flex-col flex-1 mt-6 overflow-y-auto scrollbar-hide">
            <nav className="flex-1 px-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group flex items-center justify-center lg:justify-start px-3 py-3 rounded-2xl transition-all duration-300 ${
                    location.pathname === item.path
                      ? 'bg-gradient-to-r from-indigo-600/20 to-transparent text-indigo-400 border border-white/5'
                      : 'text-gray-500 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <item.icon className={`h-5 w-5 ${location.pathname === item.path ? 'text-indigo-400' : 'text-gray-500 group-hover:text-white'}`} />
                  <span className="ml-3 hidden lg:block text-sm font-semibold">{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          <div className="p-4 border-t border-white/5">
            <button
              onClick={handleLogout}
              className="flex items-center justify-center lg:justify-start w-full px-3 py-3 text-gray-500 rounded-2xl hover:text-white hover:bg-red-500/10 group transition-all"
            >
              <LogOut className="h-5 w-5 group-hover:text-red-400" />
              <span className="ml-3 hidden lg:block text-sm font-semibold">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <header className="h-20 flex items-center justify-between px-4 sm:px-6 md:px-8 border-b border-white/5 z-20">
          <div className="flex items-center flex-1 max-w-xl">
             <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-gray-400 md:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="relative w-full ml-4 md:ml-0 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
              <input
                className="w-full bg-[#1A1D21] border border-white/5 rounded-2xl pl-11 pr-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                placeholder="Global search..."
                type="search"
              />
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="relative" ref={notificationRef}>
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-2xl transition-all relative"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 block h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-[#121417]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-4 w-80 glass-card rounded-3xl shadow-2xl border border-white/10 overflow-hidden transform origin-top-right z-50">
                  <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">Activity</h3>
                    <button onClick={handleMarkAsRead} className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors">Clean</button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {recentNotifications.map((n) => (
                      <Link key={n.id} to={`/jobs/${n.jobId}`} onClick={() => setNotificationsOpen(false)} className={`block px-6 py-4 hover:bg-white/5 border-b border-white/5 last:border-0 ${!n.isRead ? 'bg-indigo-500/5' : ''}`}>
                        <div className="flex space-x-3">
                          <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center">
                            <Clock className="h-4 w-4 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-300"><span className="font-bold text-white">{n.userName}</span> {n.content}</p>
                            <p className="text-[10px] text-gray-600 mt-1">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3 pl-4 border-l border-white/5">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white tracking-tight leading-none">{currentUser.fullName}</p>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold uppercase tracking-widest">{currentUser.role}</p>
              </div>
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#2D3139] to-[#1A1D21] border border-white/5 flex items-center justify-center text-white font-bold text-xs">
                {currentUser.fullName.split(' ').map(n => n[0]).join('')}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto scrollbar-hide px-4 sm:px-6 md:px-8 py-8">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>
          <div className="fixed inset-y-0 left-0 w-72 glass-sidebar flex flex-col">
            <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
              <span className="text-white font-black text-xl">BuildFlow</span>
              <button onClick={() => setSidebarOpen(false)}><X className="h-6 w-6 text-gray-500" /></button>
            </div>
            <nav className="flex-1 px-4 mt-6 space-y-2">
              {navItems.map((item) => (
                <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)} className="flex items-center px-4 py-4 rounded-2xl text-gray-400 hover:text-white hover:bg-white/5">
                  <item.icon className="h-5 w-5 mr-3" />
                  <span className="text-sm font-bold">{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};
