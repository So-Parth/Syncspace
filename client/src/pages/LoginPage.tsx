import { getAPIUrl } from '../services/apiService';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [isRegistering, setIsRegistering] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
          // Normalize cords to range [-1, 1] relative to center of viewport
          const x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
          const y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
          setMousePos({ x, y });
      };
      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleAuth = async (e?: React.FormEvent) => {
      e?.preventDefault();
      setLoading(true);
      setError('');
      
      const API_URL = getAPIUrl();
      try {
          // Attempt direct database authentication
          const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';
          const body = isRegistering 
              ? { email, password, name } 
              : { email, password };

          const res = await fetch(`${API_URL}${endpoint}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body)
          });

          if (!res.ok) {
              const errData = await res.json();
              throw new Error(errData.error || 'Authentication failed');
          }

          const data = await res.json();
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify({
              id: data.user.id,
              name: data.user.name,
              email: data.user.email,
              provider: 'local'
          }));

          navigate('/dashboard/recent');
      } catch (err: any) {
          console.warn('Local database auth failed, attempting client-side Firebase Auth sync fallback:', err);
          
          try {
              let userCredential;
              if (isRegistering) {
                  userCredential = await createUserWithEmailAndPassword(auth, email, password);
                  await updateProfile(userCredential.user, { displayName: name });
              } else {
                  userCredential = await signInWithEmailAndPassword(auth, email, password);
              }
              
              const firebaseToken = await userCredential.user.getIdToken();
              const res = await fetch(`${API_URL}/api/auth/firebase`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firebaseToken })
              });
              
              if (!res.ok) throw new Error('Failed to sync authentication with core server');
              const data = await res.json();
              
              localStorage.setItem('token', data.token);
              localStorage.setItem('user', JSON.stringify({
                  id: data.user.id,
                  name: data.user.name,
                  email: data.user.email,
                  provider: 'firebase'
              }));
              
              navigate('/dashboard/recent');
          } catch (fbErr: any) {
              setError(fbErr.message || err.message || 'Authentication failed');
          }
      } finally {
          setLoading(false);
      }
  };

  const handleBypassAuth = () => {
      // Instant offline bypass — no server call needed
      localStorage.setItem('token', 'bypass-demo-token');
      localStorage.setItem('user', JSON.stringify({
          id: 1,
          name: 'Parth S.',
          email: 'parth@syncspace.io',
          provider: 'demo',
          avatarUrl: '',
      }));
      navigate('/dashboard/recent');
  };

  const handleGoogleAuth = async (e: React.MouseEvent) => {
      e.preventDefault();
      setLoading(true);
      setError('');
      try {
          const result = await signInWithPopup(auth, googleProvider);
          const firebaseToken = await result.user.getIdToken();
          
          const API_URL = getAPIUrl();
          const res = await fetch(`${API_URL}/api/auth/firebase`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firebaseToken })
          });
          
          if (!res.ok) throw new Error('Failed to sync authentication with core server');
          const data = await res.json();
          
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify({ 
              id: data.user.id, 
              name: data.user.name, 
              email: data.user.email, 
              provider: 'google' 
          }));
          
          navigate('/dashboard/recent');
      } catch (err: any) {
          console.error('Google Auth Error:', err);
          setError(err.message || 'Failed to authenticate with Google');
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center bg-ss-surface text-black p-4 lg:p-0 overflow-hidden relative">
        {/* Background Grid & Elements */}
        <div 
            className="absolute inset-0 bg-[linear-gradient(#000_1px,transparent_1px),linear-gradient(90deg,#000_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.08] z-0 transition-transform duration-500 ease-out"
            style={{
                transform: `translate(${mousePos.x * -12}px, ${mousePos.y * -12}px)`
            }}
        ></div>
        <div 
            className="absolute bottom-10 right-10 w-48 h-48 bg-amber-300 rounded-full blur-[100px] opacity-30 z-0 transition-transform duration-700 ease-out"
            style={{
                transform: `translate(${mousePos.x * -30}px, ${mousePos.y * -30}px)`
            }}
        ></div>

        <div className="relative z-10 flex flex-col items-center justify-center scale-[0.85] md:scale-95 transform origin-center w-full mt-[-2vh]">
        {/* Logo Section */}
        <div className="mb-6 flex flex-col items-center relative z-20 animate-slide-down">
            <div className="relative">
                {/* Yellow Starburst Accent */}
                <div className="absolute -top-6 -right-10 text-amber-400 animate-pulse hover:rotate-12 transition-transform cursor-default drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">
                    <span className="material-symbols-outlined text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                </div>
                {/* Brand Title */}
                <h1 className="font-headline font-black text-6xl md:text-7xl lg:text-8xl italic tracking-tighter text-black flex items-center gap-2 drop-shadow-[6px_6px_0_#ff6cb4] transition-all hover:drop-shadow-[6px_6px_0_#f8ce2a] cursor-default animate-tube-flicker">
                    SyncSpace
                </h1>
            </div>
            <p className="font-headline font-extrabold uppercase tracking-[0.2em] text-[#b42c76] mt-4 text-sm bg-[#fff9c4] px-4 py-1 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-[-1deg] hover:rotate-[1deg] transition-transform">
                Creative Workspace
            </p>
        </div>

        <div className="w-full max-w-md relative z-10 animate-zoom-in stagger-1">
            {/* Orbital Elements */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Orbit 1: Pink Lightning */}
                <div 
                    className="absolute flex items-center justify-center z-0 transition-transform duration-500 ease-out"
                    style={{ transform: `translate(${mousePos.x * 25}px, ${mousePos.y * 25}px)` }}
                >
                    <div className="animate-orbit-1 flex items-center justify-center">
                        <div className="w-12 h-12 bg-[#ff6cb4] border-4 border-black rounded-full shadow-[4px_4px_0_rgba(0,0,0,1)] flex items-center justify-center cursor-pointer pointer-events-auto hover:bg-white hover:scale-125 hover:rotate-12 active:scale-95 transition-all duration-300 group">
                            <span className="material-symbols-outlined text-white group-hover:text-[#ff6cb4] font-black hidden md:block">bolt</span>
                        </div>
                    </div>
                </div>

                {/* Orbit 2: Green Star */}
                <div 
                    className="absolute flex items-center justify-center z-0 transition-transform duration-500 ease-out"
                    style={{ transform: `translate(${mousePos.x * -35}px, ${mousePos.y * -35}px)` }}
                >
                    <div className="animate-orbit-2 flex items-center justify-center">
                        <div className="w-10 h-10 bg-[#00d084] border-4 border-black rounded-md rotate-12 shadow-[4px_4px_0_rgba(0,0,0,1)] flex items-center justify-center cursor-pointer pointer-events-auto hover:bg-white hover:scale-125 hover:rotate-45 active:scale-95 transition-all duration-300 group">
                            <span className="material-symbols-outlined text-black group-hover:text-[#00d084] font-black hidden md:block">star</span>
                        </div>
                    </div>
                </div>

                {/* Orbit 3 (New): Cyan Artist Palette */}
                <div 
                    className="absolute flex items-center justify-center z-0 transition-transform duration-500 ease-out"
                    style={{ transform: `translate(${mousePos.x * 45}px, ${mousePos.y * 45}px)` }}
                >
                    <div className="animate-orbit-3 flex items-center justify-center">
                        <div className="w-11 h-11 bg-cyan-300 border-4 border-black rounded-full shadow-[4px_4px_0_rgba(0,0,0,1)] flex items-center justify-center cursor-pointer pointer-events-auto hover:bg-white hover:scale-125 hover:-rotate-12 active:scale-95 transition-all duration-300 group">
                            <span className="material-symbols-outlined text-black group-hover:text-cyan-400 font-black hidden md:block">palette</span>
                        </div>
                    </div>
                </div>

                {/* Orbit 4 (New): Yellow Sparkles */}
                <div 
                    className="absolute flex items-center justify-center z-0 transition-transform duration-500 ease-out"
                    style={{ transform: `translate(${mousePos.x * -50}px, ${mousePos.y * -50}px)` }}
                >
                    <div className="animate-orbit-4 flex items-center justify-center">
                        <div className="w-10 h-10 bg-[#f8ce2a] border-4 border-black rounded-lg shadow-[4px_4px_0_rgba(0,0,0,1)] flex items-center justify-center cursor-pointer pointer-events-auto hover:bg-white hover:scale-125 hover:rotate-[90deg] active:scale-95 transition-all duration-300 group">
                            <span className="material-symbols-outlined text-black group-hover:text-[#f8ce2a] font-black hidden md:block">auto_awesome</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Brutalist Sticky Note Form Container */}
            <div className="bg-[#fff9c4] p-8 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] rotate-[-1deg] hover:rotate-0 transition-transform duration-300 relative z-10">
                {/* Tape Graphic */}
                <div className="mx-auto w-32 h-8 bg-white/60 absolute -top-4 left-1/2 -translate-x-1/2 rotate-[-3deg] border border-black/10 backdrop-blur-sm z-20"></div>
                
                <div className="flex flex-col items-center gap-2 mb-8 relative z-10 pt-2">
                    <h1 className="text-4xl font-headline font-black italic uppercase tracking-tighter text-black w-full text-left">
                        {isRegistering ? 'New Recruit' : 'Welcome Back'}
                    </h1>
                    <p className="text-black/70 font-bold text-sm w-full text-left uppercase tracking-wider">
                        Secure Access Portal // Node 01
                    </p>
                </div>

                <form onSubmit={handleAuth} className="flex flex-col gap-5 relative z-10">
                    {error && (
                        <div className="p-3 bg-red-400 text-black border-2 border-black font-bold text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wider">
                            Error: {error}
                        </div>
                    )}
                    
                    {isRegistering && (
                        <div className="flex flex-col gap-2 animate-slide-up stagger-2">
                            <label className="text-xs font-black text-black uppercase tracking-widest">Codename / Full Name</label>
                            <input 
                                type="text" id="reg-name" name="name"
                                required
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="p-3 rounded-none border-4 border-black bg-white text-black font-bold focus:outline-none focus:bg-[#fdfbf7] transition-colors placeholder:text-black/30 w-full"
                                placeholder="J. DOE"
                            />
                        </div>
                    )}

                    <div className="flex flex-col gap-2 animate-slide-up stagger-3">
                        <label className="text-xs font-black text-black uppercase tracking-widest">Comm Link / Email</label>
                        <input 
                            type="email" id="auth-email" name="email"
                            required
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="p-3 rounded-none border-4 border-black bg-white text-black font-bold focus:outline-none focus:bg-[#fdfbf7] transition-colors placeholder:text-black/30 w-full"
                            placeholder="OPERATIVE@SECTOR.7"
                        />
                    </div>
                    
                    <div className="flex flex-col gap-2 animate-slide-up stagger-4">
                        <label className="text-xs font-black text-black uppercase tracking-widest">Clearance Code / Password</label>
                        <input 
                            type="password" id="auth-password" name="password"
                            required
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="p-3 rounded-none border-4 border-black bg-white text-black font-bold focus:outline-none focus:bg-[#fdfbf7] transition-colors placeholder:text-black/30 w-full"
                            placeholder="••••••••"
                        />
                    </div>

                    {!isRegistering && (
                        <div className="flex items-center justify-between mt-1">
                            <label htmlFor="remember-access" className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black cursor-pointer group">
                                <input type="checkbox" id="remember-access" name="rememberAccess" className="w-4 h-4 rounded-none border-2 border-black text-black focus:ring-0 checked:bg-black" />
                                <span>Remember Access</span>
                            </label>
                        </div>
                    )}

                    <button 
                      type="submit"
                      disabled={loading}
                      className="h-14 mt-4 w-full bg-[#ff6cb4] text-black hover:bg-[#f8ce2a] hover:text-black border-4 border-black font-headline font-black text-lg uppercase tracking-widest transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none disabled:opacity-50 animate-slide-up stagger-5"
                    >
                       {loading ? 'Processing...' : (isRegistering ? 'Authorize' : 'Initialize')}
                    </button>
                    
                    <div className="flex items-center gap-4 my-2 animate-slide-up stagger-5">
                        <div className="h-[2px] bg-black/10 flex-1"></div>
                        <span className="text-xs font-bold text-black/40 uppercase tracking-widest">OR</span>
                        <div className="h-[2px] bg-black/10 flex-1"></div>
                    </div>

                    <button 
                      type="button"
                      onClick={handleGoogleAuth}
                      disabled={loading}
                      className="h-14 w-full bg-white text-black hover:bg-gray-50 border-4 border-black font-headline font-black text-lg uppercase tracking-widest transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none disabled:opacity-50 flex items-center justify-center gap-3 animate-slide-up stagger-6"
                    >
                      <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      <span className="pt-0.5" style={{ fontSize: '14.3px' }}>Sign in with Google</span>
                    </button>

                    <button 
                      type="button"
                      onClick={handleBypassAuth}
                      disabled={loading}
                      className="h-14 w-full bg-[#00d084] text-black hover:bg-[#f8ce2a] border-4 border-black font-headline font-black text-lg uppercase tracking-widest transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none disabled:opacity-50 flex items-center justify-center gap-3 animate-slide-up stagger-6"
                    >
                      <span className="material-symbols-outlined font-black" style={{ marginLeft: '4px' }}>power_settings_new</span>
                      <span className="pt-[6.7px] pl-0 ml-0 text-[13.3px] leading-[18.8px]" style={{ height: '43.2882px', width: '267.913px' }}>Enter as Guest (Sandbox Bypass)</span>
                    </button>
                    
                </form>

                <div className="flex flex-col gap-3 mt-6 pt-6 border-t-4 border-black/10 relative z-10 w-full">
                    <button 
                       type="button" 
                       onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                       className="text-xs font-black uppercase tracking-widest mt-2 hover:bg-black hover:text-[#fff9c4] p-2 transition-colors border-2 border-transparent hover:border-black inline-block text-center mx-auto"
                       style={{ fontSize: '12.2px' }}
                    >
                       {isRegistering ? '← Back to Login' : "Request Clearance (Sign Up)"}
                    </button>
                </div>
            </div>
            
            {/* Small decorative sticky note */}
            <div className="absolute -bottom-10 -right-12 bg-cyan-200 border-2 border-black p-4 w-32 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-[12deg] z-20 hover:rotate-[5deg] hover:-translate-y-2 transition-all">
              <div className="w-8 h-2 bg-white/50 mx-auto -mt-2 mb-2 rotate-[-4deg]"></div>
              <p className="font-headline font-black text-sm uppercase leading-tight italic">Warning:<br/>Stay sync'd.</p>
            </div>
        </div>
        </div>

        {/* Decorative Elements Right */}
        <div 
            className="absolute bottom-12 right-12 hidden lg:flex flex-col gap-4 pointer-events-auto z-20 transition-transform duration-500 ease-out"
            style={{ transform: `translate(${mousePos.x * -18}px, ${mousePos.y * -18}px)` }}
        >
            <div className="bg-[#f8ce2a] border-2 border-black p-4 rounded-xl rotate-3 shadow-[8px_8px_0px_0px_#ff6cb4] w-64 cursor-default transition-transform hover:rotate-[5deg] hover:-translate-y-1">
                <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
                    <span className="font-headline font-bold text-black">Pro Tip</span>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-black">Use <span className="bg-black text-white px-1">CMD + K</span> to quickly jump between active whiteboard sessions.</p>
            </div>

            <div className="bg-[#f0eab4] border-2 border-black p-4 rounded-xl -rotate-2 shadow-[8px_8px_0px_0px_#ff6cb4] w-64 translate-x-[-20px] cursor-default transition-transform hover:rotate-[-5deg] hover:-translate-y-1">
                <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>groups</span>
                    <span className="font-headline font-bold text-black">New in Team</span>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-black">Collaborative brainstorming is now 40% faster with persistent sticky notes.</p>
            </div>
        </div>
    </div>
  );
};

