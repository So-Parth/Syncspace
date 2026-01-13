import React from 'react';
import { useNavigate } from 'react-router-dom';

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [isRegistering, setIsRegistering] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleAuth = async (e?: React.FormEvent) => {
      e?.preventDefault();
      setLoading(true);
      setError('');
      
      try {
          const endpoint = isRegistering ? 'http://localhost:3000/api/auth/register' : 'http://localhost:3000/api/auth/login';
          const payload = isRegistering ? { email, password, name } : { email, password };

          const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });
          const data = await res.json();
          
          if (!res.ok) throw new Error(data.error || 'Authentication failed');
          
          // Store token
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          
          navigate('/dashboard/recent');
      } catch (err: any) {
          setError(err.message);
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gray-50 text-gray-900">
        {/* Force light mode styles */}
        <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-gray-200 shadow-xl text-left">
            <div className="flex flex-col items-center gap-2 mb-8">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mb-2">
                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><path d="m9 16 3-3 3 3"/></svg>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{isRegistering ? 'Create an Account' : 'Welcome to SyncSpace'}</h1>
                <p className="text-gray-500 text-center">Your high-performance collaborative workspace</p>
            </div>

            <form onSubmit={handleAuth} className="flex flex-col gap-4">
                {error && (
                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                        {error}
                    </div>
                )}
                
                {isRegistering && (
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-semibold text-gray-700">Full Name</label>
                        <input 
                            type="text" 
                            required
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="p-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                            placeholder="John Doe"
                        />
                    </div>
                )}

                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-gray-700">Email</label>
                    <input 
                        type="email" 
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="p-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                        placeholder="you@example.com"
                    />
                </div>
                
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-gray-700">Password</label>
                    <input 
                        type="password" 
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="p-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                        placeholder="••••••••"
                    />
                </div>

                {!isRegistering && (
                    <div className="flex items-center justify-between mt-1">
                        <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
                            <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                            Remember me
                        </label>
                        <a href="#" className="text-sm text-blue-600 font-medium hover:underline">Forgot password?</a>
                    </div>
                )}

                <button 
                  type="submit"
                  disabled={loading}
                  className="h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                   {loading ? 'Processing...' : (isRegistering ? 'Sign Up' : 'Continue with Email')}
                </button>

                <div className="text-center mt-2">
                    <button 
                       type="button" 
                       onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                       className="text-sm text-gray-500 hover:text-gray-900 hover:underline"
                    >
                       {isRegistering ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
                    </button>
                </div>
            </form>

            <div className="flex flex-col gap-4 mt-4">
                <div className="relative my-2">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-500">Or continue with</span></div>
                </div>
                <button 
                  type="button"
                  onClick={() => navigate('/dashboard/recent')} // TEMPORARY BYPASS
                  className="h-12 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-all flex items-center justify-center gap-2"
                >
                   <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="google" />
                   Google
                </button>
                <button type="button" onClick={() => navigate('/dashboard/recent')} className="h-12 bg-gray-900 border border-gray-900 hover:bg-gray-800 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2">
                   Guest Access (ReadOnly)
                </button>
            </div>
            
            <p className="mt-8 text-center text-xs text-gray-400">
               By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
        </div>
    </div>
  );
};
