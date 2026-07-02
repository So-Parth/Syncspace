import { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import './NeoPopBrutalism.css';

export const DashboardLayout = () => {
    const navigate = useNavigate();
    const [boards, setBoards] = useState<any[]>([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const fetchBoards = async () => {
            const token = localStorage.getItem('token');
            const headers = {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            };
            try {
                const res = await fetch('/api/boards', { headers, signal: controller.signal });
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        setBoards(data);
                    }
                }
            } catch (err: any) {
                if (err.name === 'AbortError') return;
                console.error("Failed to load boards for quick access", err);
            }
        };

        fetchBoards();
        return () => controller.abort(); // fixed: abort cleanup
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="bg-ss-surface text-ss-on-surface font-body selection:bg-ss-primary-container selection:text-ss-on-primary-container min-h-screen">
          {/* TopNavBar */}
          <header className="bg-[#fffbff] flex justify-between items-center w-full px-6 py-4 fixed top-0 z-50 border-b-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex flex-1 items-center gap-8">
              <div 
                className="flex items-center gap-2 cursor-pointer select-none group" 
                onClick={() => navigate('/dashboard/recent')}
              >
                <div className="w-8 h-8 bg-[#f8ce2a] border-2 border-black rounded-lg flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] group-hover:rotate-6 group-hover:scale-105 transition-all">
                  <span className="material-symbols-outlined text-black font-extrabold text-[16px] select-none" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                </div>
                <span className={`text-2xl font-black text-black italic font-headline tracking-tighter leading-none pt-0.5 drop-shadow-[2px_2px_0_#ff6cb4] group-hover:drop-shadow-[2px_2px_0_#f8ce2a] transition-all ${isLoaded ? 'animate-dash-flicker-1' : 'opacity-10'}`}>
                  SyncSpace
                </span>
              </div>
              
              <div className="hidden md:flex items-center gap-6">
                <NavLink to="/dashboard/recent" className={({ isActive }) => `font-bold font-headline transition-all hover:-translate-y-[2px] ${isActive ? 'text-[#b42c76] border-b-4 border-[#b42c76] pb-1' : 'text-slate-600'}`}>Dashboard</NavLink>
                <NavLink to="/dashboard/projects" className={({ isActive }) => `font-bold font-headline transition-all hover:-translate-y-[2px] ${isActive ? 'text-[#b42c76] border-b-4 border-[#b42c76] pb-1' : 'text-slate-600'}`}>Projects</NavLink>
                <NavLink to="/dashboard/team" className={({ isActive }) => `font-bold font-headline transition-all hover:-translate-y-[2px] ${isActive ? 'text-[#b42c76] border-b-4 border-[#b42c76] pb-1' : 'text-slate-600'}`}>Team</NavLink>
              </div>
            </div>
            
            <div className="flex items-center gap-2 md:gap-4 md:mr-2">
              {/* Whiteboard Quick Access: Dropdown */}
              <div className="relative shrink-0" ref={dropdownRef}>
                  <button 
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-1.5 bg-[#f8ce2a] text-[#574600] px-3 md:px-4 py-2 rounded-xl border-2 border-black font-headline font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] md:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                    title="Quick Access Boards"
                  >
                    <span className="material-symbols-outlined text-lg select-none">palette</span>
                    <span className="hidden sm:inline">Whiteboards</span>
                    <span className="material-symbols-outlined text-xs select-none">arrow_drop_down</span>
                  </button>
                  
                  {dropdownOpen && (
                      <div className="absolute right-0 mt-3 w-64 bg-white border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-xl z-50 p-2 overflow-hidden">
                          <div className="p-2 border-b border-black text-sm font-headline font-black uppercase text-xs text-slate-500 tracking-wider">
                              Quick Access
                          </div>
                          
                          <div className="max-h-60 overflow-y-auto">
                              {/* Sandbox item */}
                              <button
                                onClick={() => {
                                    setDropdownOpen(false);
                                    navigate(`/board/demo`);
                                }}
                                className="w-full text-left p-2.5 hover:bg-[#fffae1] transition-colors rounded-lg flex items-center gap-2 font-headline font-semibold text-xs text-black border-b border-dashed border-slate-200"
                              >
                                <span className="material-symbols-outlined text-sm text-[#574600]">palette</span>
                                <div className="truncate">
                                    <span className="font-extrabold text-xs block">Demo Project View</span>
                                    <span className="font-label text-[10px] text-slate-500 font-semibold block uppercase tracking-wide">Free play-ground</span>
                                </div>
                              </button>

                              {/* Fetched boards */}
                              {boards.length > 0 ? (
                                  boards.map((b) => (
                                      <button
                                        key={b.id}
                                        onClick={() => {
                                            setDropdownOpen(false);
                                            navigate(`/dashboard/projects/${b.id}`);
                                        }}
                                        className="w-full text-left p-2.5 hover:bg-[#fffae1] transition-colors rounded-lg flex items-center gap-2 font-headline font-semibold text-xs text-black border-b border-dashed border-slate-100 last:border-b-0"
                                      >
                                        <span className="material-symbols-outlined text-sm text-blue-600">border_color</span>
                                        <div className="truncate">
                                            <span className="font-bold text-xs block truncate">{b.title || 'Untitled Board'}</span>
                                            <span className="font-label text-[9px] text-slate-400 font-semibold block uppercase tracking-wide text-left">My workspace board</span>
                                        </div>
                                      </button>
                                  ))
                              ) : null}
                          </div>
                      </div>
                  )}
              </div>

              <button className="material-symbols-outlined p-2 hover:bg-ss-surface-container-high rounded-full transition-colors hidden sm:block">notifications</button>
              <button 
                onClick={() => navigate('/dashboard/projects?new=true')}
                className="bg-[#b42c76] text-white px-4 py-2 rounded-xl border-2 border-black font-headline font-extrabold text-xs uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all hidden sm:block"
              >
                New Project
              </button>
              <img alt="User profile" className="w-10 h-10 rounded-full border-2 border-black object-cover cursor-pointer hover:scale-105 transition-transform" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxQL10TTq6tBjA0R_5r7CQ1xF33UmU428euXo7RYeffWRVaMzwUvQN3yaYnlORIBh6oQkgAqXH40aYG_gEy97jBuIUr43-KIGAx-oEQRPJXBvcASn8Fl4Dw0fHQt-xKgc2iBszemV8OBoMfDbagriOTyX7AWDcU_1HOOG0VBiDx9UZKh0zfgM_FSWMvBjKX8vspssoL-ztEYraqZJUtTAGKEJz3EIQ-BUmQsOu8GQ7e5KIgBmnVzbdAiIsyX-5e9eN6ynvjiLIhDIv" onClick={() => navigate('/dashboard/profile')} />
            </div>
          </header>

          <div className="flex pt-[72px] h-screen overflow-hidden">
            {/* SideNavBar */}
            <aside className="fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-[#fffae1] w-64 border-r-2 border-black pt-24 hidden xl:flex shrink-0">
                <div 
                  className="mb-8 bg-white border-2 border-black rounded-xl p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden group cursor-pointer select-none"
                  onClick={() => navigate('/dashboard/recent')}
                >
                  <div className="absolute -top-1.5 -right-1 text-[#f8ce2a] group-hover:rotate-12 transition-transform duration-300">
                     <span className="material-symbols-outlined text-2xl select-none" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                  </div>
                  <h2 className={`font-headline text-2xl font-black tracking-tighter text-black italic drop-shadow-[2px_2px_0_#ff6cb4] group-hover:drop-shadow-[2px_2px_0_#00d084] transition-all ${isLoaded ? 'animate-dash-flicker-1' : 'opacity-10'}`}>SyncSpace</h2>
                  <p className="font-label text-[10px] font-black uppercase tracking-wider text-slate-500 mt-1 bg-slate-100 border border-black/10 rounded px-1.5 py-0.5 inline-block">Creative Hub</p>
                </div>
                
                <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1">
                  <NavLink to="/dashboard/recent" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-1' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">dashboard</span>
                      Dashboard
                  </NavLink>
                  <NavLink to="/dashboard/projects" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-2' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">tactic</span>
                      Projects
                  </NavLink>
                  <NavLink to="/dashboard/starred" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-2' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">star</span>
                      Starred
                  </NavLink>
                  <NavLink to="/dashboard/drafts" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-3' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">architecture</span>
                      Draft Slates
                  </NavLink>
                  <NavLink to="/dashboard/shared" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-3' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">share</span>
                      Shared
                  </NavLink>
                  <NavLink to="/dashboard/settings" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-4' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">settings</span>
                      Board Settings
                  </NavLink>
                  <NavLink to="/dashboard/team" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-4' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">group</span>
                      Team
                  </NavLink>
                  <NavLink to="/dashboard/reports" className={({ isActive }) => `flex items-center rounded-full px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-slow' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">bar_chart</span>
                      Reports
                  </NavLink>
                </nav>
                
                <button 
                  onClick={() => navigate('/dashboard/team')}
                  className="mt-4 mb-4 bg-white border-2 border-black p-3 rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all text-black w-full text-center cursor-pointer select-none"
                >
                    Invite Member
                </button>
                
                <div className="border-t-2 border-black/10 pt-4 space-y-2">
                  <NavLink to="/dashboard/archive" className={({ isActive }) => `flex items-center rounded-full px-4 py-2 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${isActive ? 'bg-[#ff6cb4] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'text-black hover:bg-[#f6f0bc]'} ${isLoaded ? 'animate-dash-flicker-slow' : 'opacity-10'}`}>
                      <span className="material-symbols-outlined mr-3 text-lg">archive</span>
                      Archive
                  </NavLink>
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
