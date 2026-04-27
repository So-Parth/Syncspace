import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import './NeoPopBrutalism.css';

export const DashboardLayout = () => {
    const navigate = useNavigate();

    return (
        <div className="bg-ss-surface text-ss-on-surface font-body selection:bg-ss-primary-container selection:text-ss-on-primary-container min-h-screen">
          {/* TopNavBar */}
          <header className="bg-[#fffbff] flex justify-between items-center w-full px-6 py-4 fixed top-0 z-50 border-b-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex flex-1 items-center gap-8">
              <span className="text-2xl font-black text-[#b42c76] italic font-headline tracking-tight leading-none pt-1 cursor-pointer" onClick={() => navigate('/dashboard/recent')}>SyncSpace</span>
              
              <div className="hidden md:flex items-center gap-6">
                <NavLink to="/dashboard/recent" className={({ isActive }) => `font-bold font-headline transition-all hover:-translate-y-[2px] ${isActive ? 'text-[#b42c76] border-b-4 border-[#b42c76] pb-1' : 'text-slate-600'}`}>Dashboard</NavLink>
                <NavLink to="/dashboard/projects" className={({ isActive }) => `font-bold font-headline transition-all hover:-translate-y-[2px] ${isActive ? 'text-[#b42c76] border-b-4 border-[#b42c76] pb-1' : 'text-slate-600'}`}>Projects</NavLink>
                <NavLink to="/dashboard/team" className={({ isActive }) => `font-bold font-headline transition-all hover:-translate-y-[2px] ${isActive ? 'text-[#b42c76] border-b-4 border-[#b42c76] pb-1' : 'text-slate-600'}`}>Team</NavLink>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="material-symbols-outlined p-2 hover:bg-ss-surface-container-high rounded-full transition-colors hidden sm:block">notifications</button>
              <button 
                onClick={() => navigate('/dashboard/projects?new=true')}
                className="bg-[#b42c76] text-white px-4 py-2 rounded-xl border-2 border-black font-headline font-extrabold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all hidden sm:block"
              >
                New Project
              </button>
              <img alt="User profile" className="w-10 h-10 rounded-full border-2 border-black object-cover cursor-pointer" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxQL10TTq6tBjA0R_5r7CQ1xF33UmU428euXo7RYeffWRVaMzwUvQN3yaYnlORIBh6oQkgAqXH40aYG_gEy97jBuIUr43-KIGAx-oEQRPJXBvcASn8Fl4Dw0fHQt-xKgc2iBszemV8OBoMfDbagriOTyX7AWDcU_1HOOG0VBiDx9UZKh0zfgM_FSWMvBjKX8vspssoL-ztEYraqZJUtTAGKEJz3EIQ-BUmQsOu8GQ7e5KIgBmnVzbdAiIsyX-5e9eN6ynvjiLIhDIv" onClick={() => navigate('/dashboard/profile')} />
            </div>
          </header>

          <div className="flex pt-[72px] h-screen overflow-hidden">
            {/* SideNavBar */}
            <aside className="fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-[#fffae1] w-64 border-r-2 border-black pt-24 hidden xl:flex shrink-0">
                <div className="mb-8">
                  <h2 className="font-headline text-xl font-extrabold text-black">SyncSpace</h2>
                  <p className="font-label text-xs font-semibold uppercase tracking-wider text-slate-500">Creative Workspace</p>
                </div>
                
                <nav className="flex-1 space-y-2">
                  <NavLink to="/dashboard/recent" className={({ isActive }) => `flex items-center rounded-full px-4 py-3 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'}`}>
                      <span className="material-symbols-outlined mr-3">dashboard</span>
                      Dashboard
                  </NavLink>
                  <NavLink to="/dashboard/projects" className={({ isActive }) => `flex items-center rounded-full px-4 py-3 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'}`}>
                      <span className="material-symbols-outlined mr-3">tactic</span>
                      Projects
                  </NavLink>
                  <NavLink to="/dashboard/settings" className={({ isActive }) => `flex items-center rounded-full px-4 py-3 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'}`}>
                      <span className="material-symbols-outlined mr-3">settings</span>
                      Board Settings
                  </NavLink>
                  <NavLink to="/dashboard/team" className={({ isActive }) => `flex items-center rounded-full px-4 py-3 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'}`}>
                      <span className="material-symbols-outlined mr-3">group</span>
                      Team
                  </NavLink>
                  <NavLink to="/dashboard/reports" className={({ isActive }) => `flex items-center rounded-full px-4 py-3 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'}`}>
                      <span className="material-symbols-outlined mr-3">bar_chart</span>
                      Reports
                  </NavLink>
                </nav>
                
                <button className="mt-4 mb-8 bg-white border-2 border-black p-3 rounded-xl font-headline font-bold text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all text-black w-full text-center">
                    Invite Member
                </button>
                
                <div className="border-t-2 border-black/10 pt-4 space-y-2">
                  <a className="flex items-center text-black px-4 py-2 hover:bg-[#f6f0bc] rounded-full transition-colors font-label text-xs font-semibold uppercase tracking-wider" href="#">
                      <span className="material-symbols-outlined mr-3">archive</span>
                      Archive
                  </a>
                  <button onClick={() => navigate('/login')} className="w-full flex items-center text-black px-4 py-2 hover:bg-[#f6f0bc] rounded-full transition-colors font-label text-xs font-semibold uppercase tracking-wider text-left">
                      <span className="material-symbols-outlined mr-3">logout</span>
                      Logout
                  </button>
                </div>
            </aside>
            
            {/* Main Content Component Rendered Through Outlet */}
            <main className="flex-1 xl:ml-64 bg-ss-surface neo-grid p-6 lg:p-12 h-full overflow-y-auto w-full">
              <Outlet />
            </main>
          </div>
          
          {/* Global Floating Action Button */}
          <button onClick={() => navigate('/dashboard/projects?new=true')} className="fixed bottom-8 right-8 w-16 h-16 bg-[#b42c76] text-white rounded-full border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all z-50">
            <span className="material-symbols-outlined text-3xl font-bold" style={{fontVariationSettings: "'wght' 700"}}>add</span>
          </button>
        </div>
    );
};
