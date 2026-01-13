import React from 'react';
import { 
  Layout, 
  Clock, 
  Star, 
  Trash2, 
  FileText, 
  Users,
  Search,
  Settings,
  Bell,
  Plus
} from 'lucide-react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';

export const DashboardLayout = () => {
  const location = useLocation();

  const SidebarItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <NavLink 
      to={to}
      className={({ isActive }) => `
        flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
        ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}
      `}
    >
      <Icon size={18} />
      {label}
    </NavLink>
  );

  return (
    <div className="flex w-screen h-screen bg-white font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-gray-200 flex flex-col bg-white">
        <div className="h-16 flex items-center px-5 border-b border-gray-100">
           <div className="flex items-center gap-2 font-bold text-xl text-gray-900">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
               <Layout size={18} />
             </div>
             SyncSpace
           </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-1">
          <SidebarItem to="/dashboard/recent" icon={Clock} label="Recent" />
          <SidebarItem to="/dashboard/drafts" icon={FileText} label="Drafts" />
          <SidebarItem to="/dashboard/shared" icon={Users} label="Shared with me" />
          <SidebarItem to="/dashboard/starred" icon={Star} label="Starred" />
          <SidebarItem to="/dashboard/trash" icon={Trash2} label="Trash" />
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-rose-400 to-orange-300 border-2 border-white shadow-sm" />
            <div className="flex flex-col">
               <span className="text-sm font-semibold text-gray-900">Parth</span>
               <span className="text-xs text-gray-500">Free Plan</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col bg-gray-50/50">
        {/* HEADER */}
        <header className="h-16 border-b border-gray-200 bg-white px-8 flex items-center justify-between">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search boards..." 
              className="w-full h-10 pl-10 pr-4 bg-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-100 transition-all font-medium text-gray-700"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
              Upgrade Plan
            </button>
            <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-600">
               <Bell size={20} />
            </button>
            <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-600">
               <Settings size={20} />
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-y-auto p-8">
           <Outlet />
        </div>

        {/* FAB */}
        <button className="fixed bottom-8 right-8 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:shadow-xl hover:bg-blue-700 transition-all flex items-center justify-center">
          <Plus size={28} />
        </button>
      </main>
    </div>
  );
};
