import { useEffect, useState, useRef } from 'react';
import { Search, Bell, Settings, Menu, Plus, Star, Clock, FileText, Users, Trash2, ChevronUp, User, LogOut, Target } from 'lucide-react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import './Memphis.css';

export const DashboardLayout = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
  }, []);

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { to: '/dashboard/recent', icon: Clock, label: 'Recent' },
    { to: '/dashboard/goals', icon: Target, label: 'Goals' },
    { to: '/dashboard/drafts', icon: FileText, label: 'Drafts' },
    { to: '/dashboard/shared', icon: Users, label: 'Shared with me' },
    { to: '/dashboard/starred', icon: Star, label: 'Starred' },
    { to: '/dashboard/trash', icon: Trash2, label: 'Trash' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="flex w-screen h-screen overflow-hidden font-inter" style={{ background: '#FFFACD' }}>
      
      {/* SIDEBAR */}
      <aside className={`
        w-64 bg-white border-r-2 border-black flex-shrink-0 flex flex-col h-full z-20
        fixed md:relative
        transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
        transition-transform duration-200
      `}>
        {/* Logo */}
        <div className="p-5 flex items-center gap-3">
          <div className="w-8 h-8 text-yellow-500">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M12.0799 24L4 19.2479L9.95537 8.75216L18.04 13.4961L18.0446 4H29.9554L29.96 13.4961L38.0446 8.75216L44 19.2479L35.92 24L44 28.7521L38.0446 39.2479L29.96 34.5039L29.9554 44H18.0446L18.04 34.5039L9.95537 39.2479L4 28.7521L12.0799 24Z" fill="currentColor"/>
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">SyncSpace</h1>
        </div>

        {/* Nav Items */}
        <nav className="flex flex-col gap-2 px-3 mt-4">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm transition-colors
                ${isActive 
                  ? 'bg-pink-100 text-pink-600 border-2 border-pink-400' 
                  : 'text-gray-700 hover:bg-gray-100'
                }
              `}
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User Profile with Menu */}
        <div className="mt-auto p-4 border-t-2 border-gray-200 relative" ref={profileMenuRef}>
          {/* Dropdown Menu */}
          {profileMenuOpen && (
            <div className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-xl border-2 border-gray-200 shadow-lg overflow-hidden z-50">
              <button
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/dashboard/profile');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <User size={18} />
                Edit Profile
              </button>
              <button
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/dashboard/settings');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors border-t border-gray-100"
              >
                <Settings size={18} />
                Account Settings
              </button>
              <button
                onClick={() => {
                  setProfileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          )}

          {/* Profile Button */}
          <div 
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <div 
              className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-pink-400 border-2 border-black flex-shrink-0 flex items-center justify-center text-white font-bold text-sm"
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex flex-col overflow-hidden flex-1">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email || 'user@example.com'}</p>
            </div>
            <ChevronUp 
              size={18} 
              className={`text-gray-400 transition-transform ${profileMenuOpen ? '' : 'rotate-180'}`}
            />
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-full min-w-0" style={{ background: '#FFFACD' }}>
        
        {/* HEADER */}
        <header className="flex items-center justify-between gap-4 px-6 py-3 bg-white border-b-2 border-black sticky top-0 z-10">
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-gray-900"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={24} />
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="flex w-full h-11 items-center rounded-full bg-gray-200 border-2 border-transparent focus-within:border-pink-400 focus-within:bg-white transition-all">
              <div className="pl-4 flex items-center justify-center text-gray-500">
                <Search size={20} />
              </div>
              <input 
                type="text"
                className="w-full h-full bg-transparent border-none focus:ring-0 text-gray-900 placeholder:text-gray-500 px-3 text-base font-medium outline-none"
                placeholder="Search boards, templates, and people..."
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button className="hidden sm:flex h-10 px-5 items-center justify-center bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-500 hover:to-cyan-600 text-white text-sm font-bold rounded-full transition-all shadow-md hover:shadow-lg">
              Upgrade Plan
            </button>
            <button className="flex w-10 h-10 items-center justify-center rounded-full hover:bg-gray-100 text-gray-700 transition-colors relative shadow-sm bg-white border border-gray-200">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button className="flex w-10 h-10 items-center justify-center rounded-full hover:bg-gray-100 text-gray-700 transition-colors shadow-sm bg-white border border-gray-200">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-[1200px] mx-auto p-6 md:p-8 flex flex-col gap-8 pb-24">
            <Outlet />
          </div>
        </div>

        {/* FAB */}
        <button 
          onClick={() => navigate('/board/new')}
          className="fixed bottom-8 right-8 w-14 h-14 bg-cyan-400 text-white rounded-full shadow-lg hover:shadow-xl hover:bg-cyan-500 transition-all flex items-center justify-center z-50 group border-2 border-black"
        >
          <Plus size={28} className="group-hover:rotate-90 transition-transform duration-200" />
        </button>
      </main>
    </div>
  );
};
