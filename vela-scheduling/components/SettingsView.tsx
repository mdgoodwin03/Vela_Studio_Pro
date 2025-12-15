import React from 'react';
import { ThemeSettings } from '../types';
import { RotateCcw, Type, Palette, Layout, Save, CheckCircle2, RefreshCw, Cloud } from 'lucide-react';

interface SettingsViewProps {
  settings: ThemeSettings;
  onUpdate: (settings: ThemeSettings) => void;
  onReset: () => void;
  onSave: () => void;
  googleSyncEnabled: boolean;
  onToggleGoogleSync: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate, onReset, onSave, googleSyncEnabled, onToggleGoogleSync }) => {
  const handleChange = (key: keyof ThemeSettings, value: string) => {
    onUpdate({ ...settings, [key]: value });
  };

  return (
    <div className="max-w-4xl mx-auto pb-6">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors relative flex flex-col">
        <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-700 flex flex-wrap justify-between items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-teal-50">Settings & Preferences</h2>
                <p className="text-slate-500 dark:text-teal-400 text-sm mt-1">Manage integrations and customize your workspace</p>
            </div>
        </div>

        <div className="p-6 md:p-8 space-y-8 flex-1">
            
            {/* Integrations Section */}
            <section>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <Cloud size={18} />
                    Integrations & Sync
                </h3>
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h4 className="text-base font-semibold text-slate-800 dark:text-teal-50 mb-1">Google Calendar & Gmail</h4>
                        <p className="text-sm text-slate-500 dark:text-teal-400">
                            Sync your appointments to prevent double bookings and keep your schedule up to date.
                        </p>
                    </div>
                    <button
                        onClick={onToggleGoogleSync}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors border shadow-sm ${
                            googleSyncEnabled 
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800' 
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-teal-400 border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                    >
                        {googleSyncEnabled ? <CheckCircle2 size={18} /> : <RefreshCw size={18} />}
                        {googleSyncEnabled ? 'Sync Active' : 'Connect Google'}
                    </button>
                </div>
            </section>

            <hr className="border-slate-100 dark:border-slate-700" />

            {/* Colors Section */}
            <section>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <Palette size={18} />
                    Appearance
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-700 dark:text-teal-100">Background Color</label>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700">
                            <input 
                                type="color" 
                                value={settings.backgroundColor}
                                onChange={(e) => handleChange('backgroundColor', e.target.value)}
                                className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                            />
                            <div className="flex-1">
                                <p className="text-xs text-slate-500 dark:text-teal-400">Main App Background</p>
                                <p className="text-xs font-mono opacity-70">{settings.backgroundColor}</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-700 dark:text-teal-100">Text Color</label>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700">
                            <input 
                                type="color" 
                                value={settings.textColor}
                                onChange={(e) => handleChange('textColor', e.target.value)}
                                className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                            />
                            <div className="flex-1">
                                <p className="text-xs text-slate-500 dark:text-teal-400">Primary Text</p>
                                <p className="text-xs font-mono opacity-70">{settings.textColor}</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-700 dark:text-teal-100">Calendar & Card Color</label>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700">
                            <input 
                                type="color" 
                                value={settings.calendarColor}
                                onChange={(e) => handleChange('calendarColor', e.target.value)}
                                className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                            />
                            <div className="flex-1">
                                <p className="text-xs text-slate-500 dark:text-teal-400">Containers</p>
                                <p className="text-xs font-mono opacity-70">{settings.calendarColor}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <hr className="border-slate-100 dark:border-slate-700" />

            {/* Typography Section */}
            <section>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <Type size={18} />
                    Typography
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-700 dark:text-teal-100">Font Style</label>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { name: 'Modern', value: "'Inter', sans-serif" },
                                { name: 'Serif', value: "serif" },
                                { name: 'Mono', value: "monospace" }
                            ].map((font) => (
                                <button
                                    key={font.name}
                                    onClick={() => handleChange('fontFamily', font.value)}
                                    className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                                        settings.fontFamily === font.value 
                                            ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-500 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/20' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-teal-400 hover:border-indigo-300'
                                    }`}
                                    style={{ fontFamily: font.value }}
                                >
                                    {font.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
            
            <hr className="border-slate-100 dark:border-slate-700" />
            
            <section>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <Layout size={18} />
                    Preview
                </h3>
                <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 space-y-4">
                     <h1 className="text-3xl font-bold">Preview Title</h1>
                     <p className="opacity-80">This is how your text will look with the current settings. The background of this area matches your card color setting.</p>
                     <div className="flex gap-2">
                         <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg">Primary Button</button>
                         <button className="border border-current px-4 py-2 rounded-lg opacity-70">Secondary Button</button>
                     </div>
                </div>
            </section>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-t border-slate-100 dark:border-slate-700 p-4 md:px-8 flex items-center justify-between shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] dark:shadow-none mt-auto">
            <span className="text-xs text-slate-400 dark:text-teal-500 hidden md:inline">
                Changes are saved to local storage.
            </span>
            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                <button
                    onClick={onReset}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-teal-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                    <RotateCcw size={16} />
                    <span className="hidden sm:inline">Reset Defaults</span>
                    <span className="sm:hidden">Reset</span>
                </button>
                <button
                    onClick={onSave}
                    className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                    <Save size={18} />
                    Save All Changes
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;