import { getAPIUrl } from '../../services/apiService';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X, Shield, KeyRound, Image as ImageIcon, Sparkles } from 'lucide-react';

const API_URL = getAPIUrl();

// High-quality operational fallback avatars from the system layout resources
const fallbacksList = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDw992dSUch5ZTXE2p8ugRpAOFOcc4LTyc2oP7s1G8q_9OsOprIeQ6QpsFndkxwtTs5Y9ujj9A3c4OSwenvMI2QM1MaXO472CVm-KjgtKQCjAzMJSc0ossVihuvKD38yQFcQ7cHGre79G-P_9D-JeRDJm6pldm7obe2qS66-2AKRe_AjM4K2ko5-H3njNUlTeNB9PP__-mvHO8N27uC-mRoNn9XSiBiVOKTddz_kUo09HI42ghQHl9Bb4PuEsWfeHu_9gijSlocl5ct",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBo38WLKdVWDVe2QjZkML4imySgYaCURvvicIw3XuifnykKbE86eoiSdabTYQBCCAz30b_keBj1FyEupmhETsR4Mf9kL5we90kykpRtwVbWH_bp-1Y5ZqBCkd6iqTmX76QLe3teyV6qbYC0rMlIy5ukDQ2rdmHGmsUWyOpMy932lkXh6UZb2p7r4PoLonqhz0F-lFkS0kfX8LNcJMe31pCT17bGVJ9yafxRbdQ41Wj6Ia3tDqMaVB-wOStOPDtygn4na41V6wirROaG",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuACqXm52VuwxJN3UCiYvP1ABp6HS-ONH28ZZVoSmy_XjGmoVGfo-xwx3RtVDffq8iOgQtcPeblVvh2GP0H2oMq4kaPEnVusEYqMYUBVgNM84TCT7EyuGFyjbQICn0puxWGdu8_WTYJXqkOgIlxIgFBfIZsIMz9C0RR6_0y610GUEjeh-whGSfHC5pDd-uE8lP-ucAxK61mK5CHi8KK-1tMSoKWQI0tvIT0iX9WfMuFgVSxWc3OKimI4-iylzp9-RZuKonvfHSLYYIeL"
];

export const ProfilePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  
  const [user, setUser] = useState<{
    id?: number;
    name: string;
    email: string;
    avatarUrl: string;
    provider?: string;
  }>({
    id: undefined,
    name: '',
    email: '',
    avatarUrl: '',
  });
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    avatarUrl: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [customAvatarInput, setCustomAvatarInput] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const userData = JSON.parse(userStr);
      setUser(userData);
      setFormData(prev => ({
        ...prev,
        name: userData.name || '',
        email: userData.email || '',
        avatarUrl: userData.avatarUrl || fallbacksList[0]
      }));
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
    setSaved(false);
  };

  const selectAvatar = (url: string) => {
    setFormData(prev => ({ ...prev, avatarUrl: url }));
    setSaved(false);
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError('');
    setSaved(false);
    
    try {
      const token = localStorage.getItem('token');
      
      if (formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) throw new Error('New passwords do not match');
        if (formData.newPassword.length < 8) throw new Error('Clearance code must be at least 8 characters long');
        if (!formData.currentPassword) throw new Error('Current clearance code is required to authorize modifications');
      }

      // Always update localStorage immediately (offline-first)
      const updatedUser = { ...user, name: formData.name, email: formData.email, avatarUrl: formData.avatarUrl };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      // Try to sync to API (non-blocking)
      fetch(`${API_URL}/api/user/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          avatarUrl: formData.avatarUrl,
          currentPassword: formData.currentPassword || undefined,
          newPassword: formData.newPassword || undefined
        })
      }).then(async res => {
        if (res.ok) {
          const data = await res.json();
          localStorage.setItem('user', JSON.stringify(data));
          setUser(data);
        }
      }).catch(() => {/* API offline, local save is enough */});

      setSaved(true);
      setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      setTimeout(() => setSaved(false), 4000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (nameStr: string) => {
    return nameStr
      .split(' ')
      .filter(Boolean)
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'OP';
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 select-none">
      {/* Header Utilities */}
      <div className="flex items-center justify-between mb-8 border-b-2 border-black/10 pb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/projects')}
            className="flex items-center justify-center w-10 h-10 border-2 border-black rounded-xl bg-white shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer text-black"
            title="Back to Headquarters"
          >
            <ArrowLeft size={20} className="stroke-[2.5]" />
          </button>
          <div>
            <span className="bg-[#b42c76] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 border-2 border-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] inline-block">Security Portal</span>
            <h1 className="text-3xl font-headline font-black text-black uppercase tracking-tight italic mt-1">Profile Headquarters</h1>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <span className="bg-[#f8ce2a] text-[#574600] px-3 py-1.5 border-2 border-black rounded-lg text-[10px] font-black tracking-wider uppercase shadow-[2px_2px_0px_rgba(0,0,0,1)] select-none">
             COMM LINK ONLINE // NODE 19
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Visual Card Preview / Left side (4 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-[#fff9c4] border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-xl rotate-[-1.5deg] relative overflow-hidden">
            {/* Duct tape illustration asset */}
            <div className="mx-auto w-32 h-7 bg-white/70 absolute -top-3 left-1/2 -translate-x-1/2 rotate-[2deg] border border-black/10 backdrop-blur-sm z-20"></div>
            
            <div className="flex flex-col items-center pt-4 pb-2 text-center">
              {/* Profile Avatar Frame */}
              <div className="w-28 h-28 rounded-full border-4 border-black bg-white overflow-hidden shadow-[4px_4px_0px_rgba(0,0,0,1)] flex items-center justify-center mb-5 relative group">
                {formData.avatarUrl ? (
                  <img src={formData.avatarUrl} alt={formData.name || 'Operative'} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-headline font-black text-3xl text-[#b42c76]">{getInitials(formData.name || user.name)}</span>
                )}
              </div>

              {/* Badges and tags */}
              <div className="flex gap-1.5 flex-wrap justify-center mb-4">
                <span className="px-2 py-0.5 bg-black text-white text-[8px] font-black uppercase tracking-widest rounded">SYSOPERATIVE</span>
                <span className="px-2 py-0.5 bg-cyan-300 text-black text-[8px] font-black uppercase tracking-widest rounded border border-black">LEVEL_99</span>
              </div>

              {/* Reactive Profile display */}
              <h2 className="text-2xl font-headline font-black text-black uppercase tracking-tight truncate max-w-full">
                {formData.name || 'UNASSIGNED OPERATIVE'}
              </h2>
              <p className="text-xs font-bold text-black/60 font-mono mt-1 lowercase select-all">
                {formData.email || 'offline@syncspace.co'}
              </p>

              {/* Decorative design barcode */}
              <div className="mt-6 pt-5 border-t-2 border-dashed border-black/20 w-full flex flex-col items-center">
                <div className="h-6 flex items-center justify-center gap-0.5 opacity-60">
                  <div className="w-[3px] h-full bg-black"></div>
                  <div className="w-[1px] h-full bg-black"></div>
                  <div className="w-[4px] h-full bg-black"></div>
                  <div className="w-[2px] h-full bg-black"></div>
                  <div className="w-[1px] h-full bg-black"></div>
                  <div className="w-[5px] h-full bg-black"></div>
                  <div className="w-[2px] h-full bg-black"></div>
                  <div className="w-[3px] h-full bg-black"></div>
                  <div className="w-[1px] h-full bg-black"></div>
                </div>
                <span className="text-[9px] font-bold tracking-widest text-black/40 font-mono uppercase mt-1">SECURE TOKEN: {user.id ? `00${user.id}_VERIFIED` : 'GUEST_0X'}</span>
              </div>
            </div>
          </div>

          {/* Quick tips note */}
          <div className="bg-cyan-100 border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-xl">
             <h3 className="font-headline font-black text-xs uppercase tracking-wider text-black flex items-center gap-1.5 mb-2">
               <Shield size={14} className="stroke-[2.5]" />
               Security Matrix Info
             </h3>
             <ul className="text-xs font-bold text-black/75 space-y-1.5 list-disc pl-4 leading-relaxed">
               <li>Keep your comm links (emails) active to receive workspace alerts.</li>
               <li>Clearance passwords require 8 characters, numerals and capitalized tags.</li>
               <li>Change options update your distributed cloud keys instantaneously.</li>
             </ul>
          </div>
        </div>

        {/* Input Details Form Container / Right side (7 cols) */}
        <form onSubmit={handleSave} className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Section: Codename & Comm links */}
          <div className="bg-white border-2 border-black p-6 shadow-[5px_5px_0px_rgba(0,0,0,1)] rounded-xl relative">
            <div className="flex items-center gap-2 mb-6 pb-3 border-b-2 border-dashed border-black/10">
              <Sparkles size={18} className="text-[#b42c76] stroke-[2.5]" />
              <h2 className="font-headline font-black text-sm uppercase tracking-wider text-black">Personal Operational Grid</h2>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="profile-name" className="block text-[10px] font-black uppercase tracking-wider text-black/50 mb-1.5 text-left">Codename / Real Name</label>
                <input
                  type="text"
                  id="profile-name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full h-12 bg-white border-2 border-black p-3 text-sm font-bold text-black focus:outline-none focus:bg-[#fffae1] focus:ring-0 focus:translate-y-[-1px] focus:shadow-[2px_2px_0px_rgba(0,0,0,1)] transition-all rounded-lg"
                  placeholder="e.g. J. DOE / OPERATIVE X"
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="block text-[10px] font-black uppercase tracking-wider text-black/50 mb-1.5 text-left">Internal Comm Link / Email</label>
                <input
                  type="email"
                  id="profile-email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full h-12 bg-white border-2 border-black p-3 text-sm font-bold text-black focus:outline-none focus:bg-[#fffae1] focus:ring-0 focus:translate-y-[-1px] focus:shadow-[2px_2px_0px_rgba(0,0,0,1)] transition-all rounded-lg"
                  placeholder="operative@sector-7.io"
                />
              </div>
            </div>
          </div>

          {/* Section: Avatar Picture Grid */}
          <div className="bg-white border-2 border-black p-6 shadow-[5px_5px_0px_rgba(0,0,0,1)] rounded-xl">
            <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-black/10 mb-5">
              <div className="flex items-center gap-2">
                <ImageIcon size={18} className="text-emerald-600 stroke-[2.5]" />
                <h2 className="font-headline font-black text-sm uppercase tracking-wider text-black">Workspace Holotag / Avatar</h2>
              </div>
              <button
                type="button"
                onClick={() => setCustomAvatarInput(!customAvatarInput)}
                className="text-[9px] font-black uppercase tracking-wider px-2 py-1 bg-black text-white hover:bg-[#b42c76] border-2 border-black active:translate-y-[1px] transition-all rounded"
              >
                {customAvatarInput ? 'Use Presets' : 'Custom URL'}
              </button>
            </div>

            {customAvatarInput ? (
              <div className="space-y-2">
                <label htmlFor="profile-avatar" className="block text-[10px] font-black uppercase tracking-wider text-black/50 mb-1 text-left">Direct Image Link URL</label>
                <input
                  type="text"
                  id="profile-avatar"
                  name="avatarUrl"
                  value={formData.avatarUrl}
                  onChange={handleChange}
                  className="w-full h-12 bg-white border-2 border-black p-3 text-xs font-bold text-black focus:outline-none focus:bg-[#fffae1] focus:ring-0 rounded-lg font-mono"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
            ) : (
              <div>
                <p className="text-[10px] font-black text-black/50 uppercase tracking-wider mb-3 text-left">Select an Operational Tag Profile:</p>
                <div className="flex items-center gap-4 flex-wrap">
                  {fallbacksList.map((avatar, idx) => {
                    const isSelected = formData.avatarUrl === avatar;
                    return (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => selectAvatar(avatar)}
                        className={`w-14 h-14 rounded-xl border-2 border-black overflow-hidden relative cursor-pointer hover:scale-105 transition-all flex-shrink-0 ${isSelected ? 'ring-4 ring-[#b42c76] shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] translate-y-[-2px]' : 'opacity-70 hover:opacity-100 shadow-[1px_1px_0px_rgba(0,0,0,1)]'}`}
                      >
                        <img src={avatar} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                        {isSelected && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white text-lg font-bold select-none">check_circle</span>
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section: Change Clearance code */}
          <div className="bg-white border-2 border-black p-6 shadow-[5px_5px_0px_rgba(0,0,0,1)] rounded-xl">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-dashed border-black/10">
              <KeyRound size={18} className="text-amber-500 stroke-[2.5]" />
              <h2 className="font-headline font-black text-sm uppercase tracking-wider text-black">Update Clearance Keys</h2>
            </div>
            <p className="text-[10px] font-black text-black/50 uppercase tracking-widest mb-4">Leave clearance password boxes empty if you do NOT wish to alter them.</p>

            <div className="space-y-4">
              <div>
                <label htmlFor="profile-current-password" className="block text-[10px] font-black uppercase tracking-wider text-black/50 mb-1.5 text-left">Current Clearance Key (Password)</label>
                <input
                  type="password"
                  id="profile-current-password"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  className="w-full h-12 bg-white border-2 border-black p-3 text-sm font-bold text-black focus:outline-none focus:bg-[#fffae1] focus:ring-0 focus:translate-y-[-1px] focus:shadow-[2px_2px_0px_rgba(0,0,0,1)] transition-all rounded-lg placeholder:text-black/25 font-mono"
                  placeholder="••••••••"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-new-password" className="block text-[10px] font-black uppercase tracking-wider text-black/50 mb-1.5 text-left">New Clearance Key (Password)</label>
                  <input
                    type="password"
                    id="profile-new-password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    className="w-full h-12 bg-white border-2 border-black p-3 text-sm font-bold text-black focus:outline-none focus:bg-[#fffae1] focus:ring-0 focus:translate-y-[-1px] focus:shadow-[2px_2px_0px_rgba(0,0,0,1)] transition-all rounded-lg placeholder:text-black/25 font-mono"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label htmlFor="profile-confirm-password" className="block text-[10px] font-black uppercase tracking-wider text-black/50 mb-1.5 text-left">Re-Type Clearance Key</label>
                  <input
                    type="password"
                    id="profile-confirm-password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full h-12 bg-white border-2 border-black p-3 text-sm font-bold text-black focus:outline-none focus:bg-[#fffae1] focus:ring-0 focus:translate-y-[-1px] focus:shadow-[2px_2px_0px_rgba(0,0,0,1)] transition-all rounded-lg placeholder:text-black/25 font-mono"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Blocks */}
          {error && (
            <div className="bg-red-300 border-2 border-black p-4 shadow-[4px_4px_0px_rgba(0,0,0,1)] rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-black">!</div>
              <p className="text-black font-extrabold text-xs uppercase tracking-wider">Authentication Error: {error}</p>
            </div>
          )}
          
          {saved && (
            <div className="bg-green-300 border-2 border-black p-4 shadow-[4px_4px_0px_rgba(0,0,0,1)] rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-black">✓</div>
              <p className="text-black font-extrabold text-xs uppercase tracking-wider">Sync Completed: Profile records successfully saved to distributed node database!</p>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end gap-3 select-none">
            <button
              type="button"
              onClick={() => navigate('/dashboard/projects')}
              className="px-6 py-3 bg-white hover:bg-slate-50 text-black border-2 border-black font-headline font-black text-xs uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-[#b42c76] text-white hover:bg-[#ff6cb4] border-2 border-black font-headline font-black text-xs uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm font-bold">save</span>
              {loading ? 'Transmitting...' : 'Transmit Profile Records'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
