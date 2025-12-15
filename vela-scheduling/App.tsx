import React, { useState, useEffect } from 'react';
import { Calendar, Plus, RefreshCw, Scissors, Menu, CheckCircle2, Users, Moon, Sun, Briefcase, Settings as SettingsIcon } from 'lucide-react';
import CalendarView from './components/CalendarView';
import BookingModal from './components/BookingModal';
import SmartInput from './components/SmartInput';
import ClientManager from './components/ClientManager';
import StylistManager from './components/StylistManager';
import SettingsView from './components/SettingsView';
import { Appointment, AppointmentType, SmartBookingResult, Client, Stylist, ThemeSettings } from './types';
import { MOCK_APPOINTMENTS, MOCK_GOOGLE_EVENTS, MOCK_CLIENTS, MOCK_STYLISTS } from './constants';

const DEFAULT_DARK_THEME: ThemeSettings = {
    textColor: '#f0fdfa', // teal-50
    backgroundColor: '#020617', // slate-950
    calendarColor: '#1e293b', // slate-800
    fontFamily: "'Inter', sans-serif"
};

const DEFAULT_LIGHT_THEME: ThemeSettings = {
    textColor: '#0f172a', // slate-900
    backgroundColor: '#f8fafc', // slate-50
    calendarColor: '#ffffff', // white
    fontFamily: "'Inter', sans-serif"
};

// Helper for safe local storage reading
const loadState = <T,>(key: string, fallback: T): T => {
    try {
        const saved = localStorage.getItem(key);
        if (saved !== null) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.error(`Failed to load ${key}`, e);
    }
    return fallback;
};

function App() {
  // --- State Initialization with Robust Persistence ---

  // 1. Appointments
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
        const saved = localStorage.getItem('vela_appointments');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Re-hydrate Date objects
            return parsed.map((a: any) => ({
                ...a,
                start: new Date(a.start),
                end: new Date(a.end)
            }));
        }
    } catch (e) {
        console.error("Failed to load appointments", e);
    }
    return MOCK_APPOINTMENTS;
  });

  // 2. Clients
  const [clients, setClients] = useState<Client[]>(() => loadState('vela_clients', MOCK_CLIENTS));

  // 3. Stylists
  const [stylists, setStylists] = useState<Stylist[]>(() => loadState('vela_stylists', MOCK_STYLISTS));
  
  // 4. Settings & Preferences
  const [googleSyncEnabled, setGoogleSyncEnabled] = useState(() => loadState('vela_sync_enabled', true));
  
  const [darkMode, setDarkMode] = useState(() => loadState('vela_darkmode', true));
  
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(() => {
      const savedTheme = loadState<ThemeSettings | null>('vela_theme', null);
      if (savedTheme) return savedTheme;
      // Fallback based on current dark mode preference if no custom theme saved
      return loadState('vela_darkmode', true) ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME;
  });

  // UI State (Non-persisted)
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [smartBookingData, setSmartBookingData] = useState<SmartBookingResult | null>(null);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'calendar' | 'clients' | 'team' | 'settings'>('calendar');
  const [focusStylistId, setFocusStylistId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Derived state
  const ownerProfile = stylists.find(s => s.role.toLowerCase().includes('owner')) || stylists[0];
  const now = new Date();
  const currentWeekEnd = new Date(now);
  currentWeekEnd.setDate(now.getDate() + (6 - now.getDay()));
  currentWeekEnd.setHours(23, 59, 59, 999);

  // --- Persistence Effects (Save on Change) ---

  useEffect(() => {
    localStorage.setItem('vela_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('vela_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('vela_stylists', JSON.stringify(stylists));
  }, [stylists]);

  useEffect(() => {
    localStorage.setItem('vela_theme', JSON.stringify(themeSettings));
  }, [themeSettings]);

  useEffect(() => {
    localStorage.setItem('vela_darkmode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('vela_sync_enabled', JSON.stringify(googleSyncEnabled));
  }, [googleSyncEnabled]);

  // --- Logic Effects ---

  // Google Sync Logic
  // Only runs on mount. If sync is enabled, ensures mock Google events exist.
  useEffect(() => {
      if (googleSyncEnabled) {
          setAppointments(prev => {
              const hasExternal = prev.some(a => a.type === AppointmentType.EXTERNAL_GOOGLE);
              if (!hasExternal) {
                   const syncedEvents = MOCK_GOOGLE_EVENTS.map(e => ({...e, id: `g-${Date.now()}-${Math.random()}`}));
                   return [...prev, ...syncedEvents];
              }
              return prev;
          });
      }
  }, []); // Run once on mount

  // Dark Mode CSS Toggle
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // --- Handlers ---

  const toggleGoogleSync = () => {
    const newState = !googleSyncEnabled;
    setGoogleSyncEnabled(newState);
    
    if (newState) {
      // Add events
      const syncedEvents = MOCK_GOOGLE_EVENTS.map(e => ({...e, id: `g-${Date.now()}-${Math.random()}`}));
      setAppointments(prev => [...prev, ...syncedEvents]);
      showNotification("Synced with Google Calendar & Gmail");
    } else {
      // Remove events
      setAppointments(prev => prev.filter(a => a.type !== AppointmentType.EXTERNAL_GOOGLE));
      showNotification("Google Sync Disabled");
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleManualSave = () => {
      try {
        localStorage.setItem('vela_appointments', JSON.stringify(appointments));
        localStorage.setItem('vela_clients', JSON.stringify(clients));
        localStorage.setItem('vela_stylists', JSON.stringify(stylists));
        localStorage.setItem('vela_theme', JSON.stringify(themeSettings));
        localStorage.setItem('vela_darkmode', JSON.stringify(darkMode));
        localStorage.setItem('vela_sync_enabled', JSON.stringify(googleSyncEnabled));
        showNotification("All changes saved permanently");
      } catch (e) {
        console.error("Save failed", e);
        showNotification("Failed to save changes");
      }
  };

  const handleSmartParsed = (result: SmartBookingResult) => {
    setSmartBookingData(result);
    setIsBookingModalOpen(true);
  };

  const handleSaveBooking = (apptData: Partial<Appointment>) => {
    const start = apptData.start!;
    const end = apptData.end!;

    // Blocked Day Logic
    if (apptData.type === AppointmentType.BLOCKED) {
        const alreadyBlocked = appointments.some(a => 
            a.type === AppointmentType.BLOCKED && 
            a.start.toDateString() === start.toDateString() &&
            (!editingAppointment || a.id !== editingAppointment.id)
        );
        if (alreadyBlocked) {
            showNotification("Failed: This day is already blocked.");
            return;
        }
    } else {
        const isDayBlocked = appointments.some(a => 
            a.type === AppointmentType.BLOCKED && 
            a.start.toDateString() === start.toDateString() &&
            (!editingAppointment || a.id !== editingAppointment.id)
        );
        if (isDayBlocked) {
            showNotification("Cannot schedule: This day is blocked out.");
            return; 
        }
    }

    const hasConflict = appointments.some(a => {
      if (editingAppointment && a.id === editingAppointment.id) return false;
      if (apptData.type === AppointmentType.BLOCKED) return false;
      if (a.type === AppointmentType.BLOCKED) return false;
      return (a.start < end && a.end > start);
    });

    if (hasConflict) {
        showNotification("Scheduled with a conflict!");
    } else {
        showNotification(editingAppointment ? "Appointment Updated" : "Appointment Scheduled Successfully");
    }

    if (editingAppointment) {
      setAppointments(prev => prev.map(a => a.id === editingAppointment.id ? { ...a, ...apptData, start, end } as Appointment : a));
    } else {
      const newAppointment: Appointment = {
        id: Math.random().toString(36).substr(2, 9),
        title: apptData.title || 'New Appointment',
        clientName: apptData.clientName || 'Client',
        clientId: apptData.clientId,
        start,
        end,
        type: apptData.type || AppointmentType.SALON,
        location: apptData.location,
        locationUrl: apptData.locationUrl,
        notes: apptData.notes,
        weddingDetails: apptData.weddingDetails
      };
      setAppointments(prev => [...prev, newAppointment]);
    }

    setSmartBookingData(null);
    setEditingAppointment(null);
  };

  const handleDeleteAppointment = (id: string) => {
      setAppointments(prev => prev.filter(a => a.id !== id));
      setEditingAppointment(null);
      setIsBookingModalOpen(false);
      showNotification("Removed from schedule");
  };

  const handleAddClient = (client: Client) => {
      setClients(prev => [...prev, client]);
      showNotification("Client Added");
  };

  const handleUpdateClient = (updatedClient: Client) => {
      setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
      showNotification("Client Profile Updated");
  };
  
  const handleDeleteClient = (clientId: string) => {
      setClients(prev => prev.filter(c => c.id !== clientId));
      showNotification("Client Removed");
  };

  const handleAddStylist = (stylist: Stylist) => {
      setStylists(prev => [...prev, stylist]);
      showNotification("Team Member Added");
  };

  const handleUpdateStylist = (updatedStylist: Stylist) => {
      setStylists(prev => prev.map(s => s.id === updatedStylist.id ? updatedStylist : s));
      showNotification("Stylist Profile Updated");
  };
  
  const handleDeleteStylist = (stylistId: string) => {
      setStylists(prev => prev.filter(s => s.id !== stylistId));
      showNotification("Team Member Removed");
  };

  const handleResetTheme = () => {
      const defaults = darkMode ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME;
      setThemeSettings(defaults);
      showNotification("Theme Reset to Default");
  };

  const handleProfileClick = () => {
    if (ownerProfile) {
        setFocusStylistId(ownerProfile.id);
        setActiveTab('team');
        setSidebarOpen(false);
    }
  };

  return (
    <>
    {/* Dynamic Style Injection for Theme Customization */}
    <style>{`
        :root {
            --theme-text: ${themeSettings.textColor};
            --theme-bg: ${themeSettings.backgroundColor};
            --theme-card-bg: ${themeSettings.calendarColor};
            --theme-font: ${themeSettings.fontFamily};
        }
        
        body {
            font-family: var(--theme-font), ui-sans-serif, system-ui, sans-serif !important;
        }

        /* Override Main Backgrounds */
        .bg-slate-50, .dark\\:bg-slate-950, .bg-slate-950 {
            background-color: var(--theme-bg) !important;
        }

        /* Override Main Text Colors - targeting the specific classes used in the app */
        .text-slate-900, .dark\\:text-teal-50, .text-teal-50, .text-slate-800 {
            color: var(--theme-text) !important;
        }

        /* Override Container/Card/Calendar Backgrounds */
        .bg-white, .dark\\:bg-slate-800, .bg-slate-800 {
            background-color: var(--theme-card-bg) !important;
        }
    `}</style>

    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans text-slate-900 dark:text-teal-50 transition-colors duration-200">
      {/* Sidebar for Desktop */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-teal-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10">
            <img 
                src="https://i.imgur.com/CB8BL8B.png" 
                alt="Vela Logo" 
                className="w-16 h-16 rounded-full object-cover"
            />
            <div>
                <h1 className="text-4xl text-slate-100 dark:text-teal-50" style={{ fontFamily: "'Great Vibes', cursive" }}>Vela</h1>
                <p className="text-sm text-teal-400">Booking Pro</p>
            </div>
          </div>

          <nav className="flex-1 space-y-2">
            <button
                onClick={() => { setActiveTab('calendar'); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'calendar' ? 'bg-indigo-600 text-teal-50 shadow-lg shadow-indigo-900/20' : 'text-teal-400 hover:bg-slate-800 hover:text-teal-50'}`}
            >
                <Calendar size={20} />
                <span className="font-medium">Calendar</span>
            </button>
            <button
                onClick={() => { setActiveTab('clients'); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'clients' ? 'bg-indigo-600 text-teal-50 shadow-lg shadow-indigo-900/20' : 'text-teal-400 hover:bg-slate-800 hover:text-teal-50'}`}
            >
                <Users size={20} />
                <span className="font-medium">Clients</span>
            </button>
            <button
                onClick={() => { setActiveTab('team'); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'team' ? 'bg-indigo-600 text-teal-50 shadow-lg shadow-indigo-900/20' : 'text-teal-400 hover:bg-slate-800 hover:text-teal-50'}`}
            >
                <Briefcase size={20} />
                <span className="font-medium">Team</span>
            </button>
             <button
                onClick={() => { setActiveTab('settings'); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-indigo-600 text-teal-50 shadow-lg shadow-indigo-900/20' : 'text-teal-400 hover:bg-slate-800 hover:text-teal-50'}`}
            >
                <SettingsIcon size={20} />
                <span className="font-medium">Settings</span>
            </button>
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-800 space-y-4">
            <button 
                onClick={() => {
                    const newMode = !darkMode;
                    setDarkMode(newMode);
                    // Force the theme to update to the defaults of the new mode
                    // This fixes the issue where light mode keeps dark mode colors
                    setThemeSettings(newMode ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-teal-400 hover:bg-slate-800 hover:text-teal-50 transition-colors"
            >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                <span className="text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            
            <button 
                onClick={handleProfileClick}
                className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-800 transition-colors text-left group"
                title="Edit Profile"
            >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${ownerProfile?.avatarColor || 'bg-indigo-500 text-white'}`}>
                    {ownerProfile?.name.charAt(0)}
                </div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-teal-50 group-hover:text-white transition-colors">{ownerProfile?.name}</p>
                    <p className="text-xs text-teal-400">{ownerProfile?.role}</p>
                </div>
                <SettingsIcon size={14} className="text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            
            <div className="px-2 flex items-center gap-2 pb-2">
                <div className={`w-2 h-2 rounded-full ${googleSyncEnabled ? 'bg-green-500' : 'bg-slate-500'}`}></div>
                <span className="text-xs text-slate-400 dark:text-teal-400 font-medium">
                    {googleSyncEnabled ? 'Online Mode' : 'Offline Mode'}
                </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-[100dvh] overflow-hidden">
        {/* Top Header */}
        <header className="shrink-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-8 shadow-sm z-20 transition-colors">
             <div className="flex items-center gap-4">
                 <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 dark:text-teal-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                     <Menu size={24} />
                 </button>
                 <div className="flex items-center gap-2 lg:hidden">
                    <img src="https://i.imgur.com/CB8BL8B.png" alt="Vela" className="w-8 h-8 rounded-full object-cover" />
                    <h2 className="text-3xl text-slate-800 dark:text-teal-50" style={{ fontFamily: "'Great Vibes', cursive" }}>Vela</h2>
                 </div>
             </div>
             <div className="flex items-center gap-4">
                 <button
                    onClick={() => { setSmartBookingData(null); setEditingAppointment(null); setIsBookingModalOpen(true); }}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-3 py-2 md:px-4 md:py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-200 dark:shadow-none"
                 >
                     <Plus size={18} />
                     <span className="hidden sm:inline">New Booking</span>
                 </button>
             </div>
        </header>

        {/* Scrollable Content */}
        {/* We use conditional overflow handling here. For Managers, they handle their own internal scrolling. For Calendar, we scroll the page. */}
        <div className={`flex-1 flex flex-col p-2 md:p-4 lg:p-8 ${activeTab === 'calendar' ? 'overflow-y-auto' : 'overflow-hidden'}`}>
            <div className="max-w-6xl mx-auto w-full h-full flex flex-col">

                {activeTab === 'calendar' && (
                    <div className="pb-20 md:pb-0"> {/* Extra padding for mobile bottom area */}
                        {/* AI Input Section */}
                        <SmartInput onParsed={handleSmartParsed} />

                        {/* Dashboard Stats Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
                            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
                                <p className="text-sm text-slate-500 dark:text-teal-400 font-medium mb-1">Upcoming Weddings</p>
                                <h3 className="text-3xl font-bold text-slate-800 dark:text-teal-50">
                                    {appointments.filter(a => a.type === AppointmentType.WEDDING_ONSITE && a.start > now && a.start <= currentWeekEnd).length}
                                </h3>
                                <div className="mt-2 text-xs text-orange-600 font-medium bg-orange-50 dark:bg-orange-900/30 inline-block px-2 py-1 rounded-md">
                                    On-site Travels (This Week)
                                </div>
                            </div>
                            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
                                <p className="text-sm text-slate-500 dark:text-teal-400 font-medium mb-1">Today's Salon Clients</p>
                                <h3 className="text-3xl font-bold text-slate-800 dark:text-teal-50">
                                    {appointments.filter(a => a.type === AppointmentType.SALON && a.start.toDateString() === now.toDateString()).length}
                                </h3>
                                <div className="mt-2 text-xs text-indigo-500 font-medium bg-indigo-50 dark:bg-indigo-900/30 inline-block px-2 py-1 rounded-md">
                                    In-house
                                </div>
                            </div>
                            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-center transition-colors">
                                <p className="text-sm text-slate-500 dark:text-teal-400 font-medium mb-1">Today's Bridal Trials</p>
                                <h3 className="text-3xl font-bold text-slate-800 dark:text-teal-50">
                                    {appointments.filter(a => a.type === AppointmentType.BRIDAL_TRIAL && a.start.toDateString() === now.toDateString()).length}
                                </h3>
                                <div className="mt-2 text-xs text-rose-500 font-medium bg-rose-50 dark:bg-rose-900/30 inline-block px-2 py-1 rounded-md">
                                    Trial Session
                                </div>
                            </div>
                        </div>

                        {/* Calendar */}
                        <CalendarView
                            appointments={appointments}
                            currentDate={currentDate}
                            onDateChange={setCurrentDate}
                            onSlotClick={(date) => {
                                setSmartBookingData({ date: date.toISOString().split('T')[0] });
                                setEditingAppointment(null);
                                setIsBookingModalOpen(true);
                            }}
                            onEventClick={(appt) => {
                                setEditingAppointment(appt);
                                setIsBookingModalOpen(true);
                            }}
                        />
                    </div>
                )}

                {activeTab === 'clients' && (
                    <div className="h-full">
                        <ClientManager
                            clients={clients}
                            appointments={appointments}
                            onAddClient={handleAddClient}
                            onUpdateClient={handleUpdateClient}
                            onDeleteClient={handleDeleteClient}
                        />
                    </div>
                )}
                
                {activeTab === 'team' && (
                    <div className="h-full">
                        <StylistManager
                            stylists={stylists}
                            onAddStylist={handleAddStylist}
                            onUpdateStylist={handleUpdateStylist}
                            onDeleteStylist={handleDeleteStylist}
                            focusStylistId={focusStylistId}
                            onFocusConsumed={() => setFocusStylistId(null)}
                        />
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="h-full overflow-y-auto pb-20 md:pb-0">
                        <SettingsView 
                            settings={themeSettings}
                            onUpdate={setThemeSettings}
                            onReset={handleResetTheme}
                            onSave={handleManualSave}
                            googleSyncEnabled={googleSyncEnabled}
                            onToggleGoogleSync={toggleGoogleSync}
                        />
                    </div>
                )}
            </div>
        </div>
      </main>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => {
            setIsBookingModalOpen(false);
            setEditingAppointment(null);
            setSmartBookingData(null);
        }}
        onSave={handleSaveBooking}
        onDelete={handleDeleteAppointment}
        initialData={smartBookingData}
        editingAppointment={editingAppointment}
        appointments={appointments} // Passed full appointments list
        clients={clients}
      />

      {/* Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-6 py-3 rounded-lg shadow-xl shadow-black/30 text-sm font-medium animate-bounce-in z-50 border border-slate-800 dark:border-slate-700">
            {notification}
        </div>
      )}
    </div>
    </>
  );
}

export default App;