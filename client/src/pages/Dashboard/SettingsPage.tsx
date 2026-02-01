import { useState } from 'react';
import { ArrowLeft, Bell, Moon, Globe, Shield, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SettingsPage = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    darkMode: false,
    language: 'en',
    twoFactor: false
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const ToggleSwitch = ({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) => (
    <button
      onClick={onToggle}
      className={`relative w-12 h-6 rounded-full transition-colors ${
        enabled ? 'bg-cyan-500' : 'bg-gray-300'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${
          enabled ? 'translate-x-6' : ''
        }`}
      />
    </button>
  );

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
          <p className="text-gray-500">Manage your account preferences</p>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Bell size={20} className="text-cyan-500" />
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Notifications</h2>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-gray-900">Email Notifications</p>
              <p className="text-sm text-gray-500">Receive updates about your boards via email</p>
            </div>
            <ToggleSwitch 
              enabled={settings.emailNotifications} 
              onToggle={() => handleToggle('emailNotifications')} 
            />
          </div>
          
          <div className="flex items-center justify-between py-2 border-t border-gray-100">
            <div>
              <p className="font-medium text-gray-900">Push Notifications</p>
              <p className="text-sm text-gray-500">Get real-time notifications in your browser</p>
            </div>
            <ToggleSwitch 
              enabled={settings.pushNotifications} 
              onToggle={() => handleToggle('pushNotifications')} 
            />
          </div>
        </div>
      </div>

      {/* Appearance Section */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Moon size={20} className="text-cyan-500" />
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Appearance</h2>
        </div>
        
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="font-medium text-gray-900">Dark Mode</p>
            <p className="text-sm text-gray-500">Switch to a darker color theme</p>
          </div>
          <ToggleSwitch 
            enabled={settings.darkMode} 
            onToggle={() => handleToggle('darkMode')} 
          />
        </div>
      </div>

      {/* Language Section */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Globe size={20} className="text-cyan-500" />
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Language & Region</h2>
        </div>
        
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="font-medium text-gray-900">Language</p>
            <p className="text-sm text-gray-500">Choose your preferred language</p>
          </div>
          <select 
            value={settings.language}
            onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value }))}
            className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-cyan-400 outline-none"
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="hi">हिंदी</option>
          </select>
        </div>
      </div>

      {/* Security Section */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Shield size={20} className="text-cyan-500" />
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Security</h2>
        </div>
        
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="font-medium text-gray-900">Two-Factor Authentication</p>
            <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
          </div>
          <ToggleSwitch 
            enabled={settings.twoFactor} 
            onToggle={() => handleToggle('twoFactor')} 
          />
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 rounded-2xl border-2 border-red-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Trash2 size={20} className="text-red-500" />
          <h2 className="text-sm font-semibold text-red-500 uppercase tracking-wide">Danger Zone</h2>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Delete Account</p>
            <p className="text-sm text-gray-500">Permanently delete your account and all data</p>
          </div>
          <button className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};
