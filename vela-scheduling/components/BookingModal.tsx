import React, { useState, useEffect, useMemo } from 'react';
import { X, Calendar, Clock, MapPin, User, AlertTriangle, ExternalLink, Minus, Plus as PlusIcon, Heart, DollarSign, Search, Loader2, Users, Ban, Trash2 } from 'lucide-react';
import { Appointment, AppointmentType, SmartBookingResult, Client, WeddingDetails, StylistAssignment } from '../types';
import { findPlaceFromQuery } from '../services/geminiService';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (appt: Partial<Appointment>) => void;
  onDelete?: (id: string) => void;
  initialData?: SmartBookingResult | null;
  editingAppointment?: Appointment | null;
  appointments: Appointment[]; // List of existing appointments to check against
  clients?: Client[];
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, onSave, onDelete, initialData, editingAppointment, appointments = [], clients = [] }) => {
  const [formData, setFormData] = useState<Partial<Appointment>>({
    title: '',
    clientName: '',
    start: new Date(),
    end: new Date(new Date().setHours(new Date().getHours() + 1)),
    type: AppointmentType.SALON,
    location: '',
    locationUrl: '',
    notes: ''
  });
  
  const [weddingDetails, setWeddingDetails] = useState<WeddingDetails>({
    brideCount: 1,
    bridesmaidCount: 0,
    flowerGirlCount: 0,
    depositPaid: false,
    depositAmount: 0,
    venueAddress: '',
    additionalStylists: []
  });

  const [dateStr, setDateStr] = useState(new Date().toISOString().split('T')[0]);
  const [timeStr, setTimeStr] = useState('10:00');
  const [duration, setDuration] = useState(60);
  const [showClientSuggestions, setShowClientSuggestions] = useState(false);
  const [stylistInput, setStylistInput] = useState('');
  
  const [isMapSearching, setIsMapSearching] = useState(false);
  const [isBlockedDay, setIsBlockedDay] = useState(false);

  useEffect(() => {
    if (editingAppointment) {
        setFormData({
            title: editingAppointment.title,
            clientName: editingAppointment.clientName,
            clientId: editingAppointment.clientId,
            type: editingAppointment.type,
            location: editingAppointment.location,
            locationUrl: editingAppointment.locationUrl,
            notes: editingAppointment.notes,
            email: editingAppointment.email
        });
        
        // Block Logic
        const isBlocked = editingAppointment.type === AppointmentType.BLOCKED;
        setIsBlockedDay(isBlocked);

        const start = new Date(editingAppointment.start);
        const end = new Date(editingAppointment.end);

        const yyyy = start.getFullYear();
        const mm = String(start.getMonth() + 1).padStart(2, '0');
        const dd = String(start.getDate()).padStart(2, '0');
        setDateStr(`${yyyy}-${mm}-${dd}`);

        const hh = String(start.getHours()).padStart(2, '0');
        const min = String(start.getMinutes()).padStart(2, '0');
        setTimeStr(`${hh}:${min}`);

        const durationMinutes = (end.getTime() - start.getTime()) / 60000;
        setDuration(durationMinutes);

        if (editingAppointment.weddingDetails) {
            setWeddingDetails(editingAppointment.weddingDetails);
        } else {
             setWeddingDetails({
                brideCount: 1,
                bridesmaidCount: 0,
                flowerGirlCount: 0,
                depositPaid: false,
                depositAmount: 0,
                venueAddress: '',
                additionalStylists: []
             });
        }
    } else if (initialData) {
      const isBlocked = initialData.type === AppointmentType.BLOCKED;
      setIsBlockedDay(isBlocked);

      setFormData(prev => ({
        ...prev,
        title: initialData.title || prev.title,
        clientName: initialData.clientName || prev.clientName,
        type: initialData.type || prev.type,
        location: initialData.location || prev.location,
        locationUrl: initialData.locationUrl || prev.locationUrl,
        notes: initialData.notes || prev.notes,
      }));

      if (initialData.date) setDateStr(initialData.date);
      if (initialData.time) setTimeStr(initialData.time);
      if (initialData.durationMinutes) setDuration(initialData.durationMinutes);
      
      // Merge initial data with default state
      if (initialData.weddingDetails) {
          setWeddingDetails(prev => ({
              ...prev,
              ...initialData.weddingDetails
          }));
      }

      // Handle AI extracted stylists that might come in flat
      if (initialData.extractedStylists && initialData.extractedStylists.length > 0) {
        const newStylists: StylistAssignment[] = initialData.extractedStylists.map(name => ({
            name,
            clientCount: 0
        }));
        
        setWeddingDetails(prev => ({
          ...prev,
          additionalStylists: [...(prev.additionalStylists || []), ...newStylists]
        }));
      }
    } else {
        // Reset if no data is passed (create new)
        setFormData({
            title: '',
            clientName: '',
            start: new Date(),
            end: new Date(new Date().setHours(new Date().getHours() + 1)),
            type: AppointmentType.SALON,
            location: '',
            locationUrl: '',
            notes: ''
        });
        setWeddingDetails({
            brideCount: 1,
            bridesmaidCount: 0,
            flowerGirlCount: 0,
            depositPaid: false,
            depositAmount: 0,
            venueAddress: '',
            additionalStylists: []
        });
        setDateStr(new Date().toISOString().split('T')[0]);
        setTimeStr('10:00');
        setDuration(60);
        setIsBlockedDay(false);
    }
  }, [initialData, editingAppointment, isOpen]);

  // Handle toggling of Block status when editing
  const handleBlockToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
      const isNowBlocked = e.target.checked;
      setIsBlockedDay(isNowBlocked);
      
      // If we are unblocking an existing Blocked event, clear the "Block Title" so it doesn't carry over as the service title
      if (!isNowBlocked && editingAppointment?.type === AppointmentType.BLOCKED) {
          setFormData(prev => ({ ...prev, title: '', clientName: '' }));
      }
  };

  // Real-time conflict calculation
  const conflicts = useMemo(() => {
    if (!dateStr || !timeStr || isBlockedDay) return [];
    
    const currentStart = new Date(`${dateStr}T${timeStr}`);
    const currentEnd = new Date(currentStart.getTime() + duration * 60000);

    return appointments.filter(appt => {
      // Exclude self if editing
      if (editingAppointment && appt.id === editingAppointment.id) return false;
      // Exclude blocked days from this specific visual check (handled elsewhere for blocking)
      if (appt.type === AppointmentType.BLOCKED) return false;
      
      return (appt.start < currentEnd && appt.end > currentStart);
    });
  }, [dateStr, timeStr, duration, appointments, editingAppointment, isBlockedDay]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let start, end, type, title, clientName;

    if (isBlockedDay) {
        // If blocking the day, set time to full day (00:00 - 23:59)
        start = new Date(`${dateStr}T00:00:00`);
        end = new Date(`${dateStr}T23:59:59`);
        type = AppointmentType.BLOCKED;
        title = formData.title || 'Day Blocked';
        clientName = 'N/A';
    } else {
        start = new Date(`${dateStr}T${timeStr}`);
        end = new Date(start.getTime() + duration * 60000);
        type = formData.type || AppointmentType.SALON;
        title = formData.title;
        clientName = formData.clientName;
    }

    const matchedClient = !isBlockedDay ? clients.find(c => c.name.toLowerCase() === clientName?.toLowerCase()) : undefined;
    
    // Include wedding details for Wedding On-site OR Bridal Trial
    const shouldIncludeWeddingDetails = !isBlockedDay && (type === AppointmentType.WEDDING_ONSITE || type === AppointmentType.BRIDAL_TRIAL);

    onSave({
      ...formData,
      title,
      clientName,
      type,
      clientId: matchedClient?.id,
      start,
      end,
      weddingDetails: shouldIncludeWeddingDetails ? weddingDetails : undefined
    });
    onClose();
  };
  
  const handleMapSearch = async () => {
    if (!formData.location) return;
    setIsMapSearching(true);
    const result = await findPlaceFromQuery(formData.location);
    setIsMapSearching(false);
    
    if (result) {
        setFormData(prev => ({
            ...prev,
            location: result.name, // Update text to formal name/address
            locationUrl: result.mapLink
        }));
        // Auto-fill address if available from map result
        if (result.address && result.address !== result.name) {
             setWeddingDetails(prev => ({ ...prev, venueAddress: result.address }));
        }
    }
  };

  const handleAddStylist = () => {
    if (stylistInput.trim()) {
      const newStylist: StylistAssignment = {
          name: stylistInput.trim(),
          clientCount: 0
      };
      setWeddingDetails(prev => ({
        ...prev,
        additionalStylists: [...(prev.additionalStylists || []), newStylist]
      }));
      setStylistInput('');
    }
  };

  const handleRemoveStylist = (index: number) => {
    setWeddingDetails(prev => ({
      ...prev,
      additionalStylists: (prev.additionalStylists || []).filter((_, i) => i !== index)
    }));
  };
  
  const updateStylistCount = (index: number, newCount: number) => {
      setWeddingDetails(prev => {
          const updated = [...(prev.additionalStylists || [])];
          updated[index] = { ...updated[index], clientCount: Math.max(0, newCount) };
          return { ...prev, additionalStylists: updated };
      });
  };

  const filteredClients = formData.clientName
    ? clients.filter(c => c.name.toLowerCase().includes(formData.clientName!.toLowerCase()))
    : [];

  const totalServices = weddingDetails.brideCount + weddingDetails.bridesmaidCount + weddingDetails.flowerGirlCount;

  // Helper component for number wheel
  const Counter = ({ label, value, onChange }: { label: string, value: number, onChange: (val: number) => void }) => (
    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
        <span className="text-sm font-medium text-slate-700 dark:text-teal-200">{label}</span>
        <div className="flex items-center gap-3">
            <button
                type="button"
                onClick={() => onChange(Math.max(0, value - 1))}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-indigo-600 transition-colors shadow-sm"
            >
                <Minus size={14} />
            </button>
            <span className="w-4 text-center text-sm font-semibold text-slate-900 dark:text-teal-50">{value}</span>
            <button
                type="button"
                onClick={() => onChange(value + 1)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-indigo-600 transition-colors shadow-sm"
            >
                <PlusIcon size={14} />
            </button>
        </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-800 rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90dvh] transition-colors scale-100 animate-in slide-in-from-bottom-5 sm:zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
          <h3 className="font-semibold text-slate-800 dark:text-teal-50">
            {editingAppointment ? 'Edit Appointment' : 'New Booking'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-teal-200 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-4">
          
          {/* Conflict Alert Pop-up */}
          {!isBlockedDay && conflicts.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl p-4 flex gap-3 text-amber-800 dark:text-amber-200 animate-in slide-in-from-top-2 duration-300">
              <div className="bg-amber-100 dark:bg-amber-900/50 p-2 rounded-lg h-fit">
                 <AlertTriangle className="shrink-0 text-amber-600 dark:text-amber-400" size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm">Scheduling Conflict Detected</p>
                <p className="text-xs opacity-90 mt-1 mb-2">The selected time overlaps with existing events:</p>
                <ul className="space-y-1">
                    {conflicts.map(c => (
                        <li key={c.id} className="text-xs bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800 rounded px-2 py-1.5 flex items-center gap-2 font-medium shadow-sm">
                            {c.type === AppointmentType.EXTERNAL_GOOGLE ? <ExternalLink size={12}/> : <Clock size={12}/>}
                            <span className="truncate flex-1">{c.title}</span>
                            <span className="opacity-75 font-mono">{c.start.getHours()}:{c.start.getMinutes().toString().padStart(2,'0')} - {c.end.getHours()}:{c.end.getMinutes().toString().padStart(2,'0')}</span>
                        </li>
                    ))}
                </ul>
              </div>
            </div>
          )}

          {/* Block Day Toggle */}
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${isBlockedDay ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-500'}`}>
                      <Ban size={16} />
                  </div>
                  <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-teal-50">Block Entire Day</p>
                      <p className="text-xs text-slate-500 dark:text-teal-400">Mark as unavailable</p>
                  </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={isBlockedDay} onChange={handleBlockToggle} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 dark:peer-focus:ring-red-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-red-600"></div>
              </label>
          </div>

          {!isBlockedDay && (
          <>
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Appointment Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: AppointmentType.SALON })}
                className={`py-2 px-3 rounded-lg text-xs md:text-sm font-medium border transition-all truncate ${
                  formData.type === AppointmentType.SALON
                    ? 'bg-indigo-600 text-teal-50 border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-teal-200 border-slate-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-500'
                }`}
              >
                Salon Service
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: AppointmentType.BRIDAL_TRIAL })}
                className={`py-2 px-3 rounded-lg text-xs md:text-sm font-medium border transition-all truncate ${
                  formData.type === AppointmentType.BRIDAL_TRIAL
                    ? 'bg-rose-500 text-teal-50 border-rose-500'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-teal-200 border-slate-200 dark:border-slate-600 hover:border-rose-300 dark:hover:border-rose-500'
                }`}
              >
                Bridal Trial
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: AppointmentType.WEDDING_ONSITE })}
                className={`py-2 px-3 rounded-lg text-xs md:text-sm font-medium border transition-all truncate ${
                  formData.type === AppointmentType.WEDDING_ONSITE
                    ? 'bg-orange-500 text-teal-50 border-orange-500'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-teal-200 border-slate-200 dark:border-slate-600 hover:border-orange-300 dark:hover:border-orange-500'
                }`}
              >
                Wedding
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Details</label>
            <div className="space-y-3">
              <div className="relative">
                <User size={16} className="absolute left-3 top-3 text-slate-400 z-10" />
                <input
                  type="text"
                  placeholder="Client Name"
                  required
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                  value={formData.clientName}
                  onChange={e => {
                    setFormData({ ...formData, clientName: e.target.value });
                    setShowClientSuggestions(true);
                  }}
                  onBlur={() => setTimeout(() => setShowClientSuggestions(false), 200)}
                />
                {/* Autocomplete Dropdown */}
                {showClientSuggestions && filteredClients.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-20 max-h-40 overflow-y-auto">
                        {filteredClients.map(client => (
                            <button
                                key={client.id}
                                type="button"
                                onClick={() => {
                                    setFormData({ ...formData, clientName: client.name });
                                    setShowClientSuggestions(false);
                                }}
                                className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-teal-200"
                            >
                                {client.name} <span className="text-xs text-slate-400 ml-1">({client.phone})</span>
                            </button>
                        ))}
                    </div>
                )}
              </div>
               <div className="relative">
                <input
                  type="text"
                  placeholder="Service Title (e.g. Balayage)"
                  required
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
            </div>
          </div>
          </>
          )}

          {isBlockedDay && (
              <div className="space-y-2">
                 <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Block Title</label>
                 <input
                  type="text"
                  placeholder="Reason (e.g. Personal Day, Holiday)"
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 focus:ring-2 focus:ring-red-500 outline-none transition-shadow"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                 />
              </div>
          )}

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Date</label>
                <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                    type="date"
                    required
                    className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-lg text-sm text-slate-900 dark:text-teal-50 outline-none focus:ring-2 transition-shadow ${conflicts.length > 0 ? 'border-amber-300 focus:ring-amber-500' : 'border-slate-200 dark:border-slate-700 focus:ring-indigo-500'}`}
                    value={dateStr}
                    onChange={e => setDateStr(e.target.value)}
                    />
                </div>
             </div>
             {!isBlockedDay && (
             <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Start Time</label>
                <div className="relative">
                    <Clock size={16} className={`absolute left-3 top-3 ${conflicts.length > 0 ? 'text-amber-500' : 'text-slate-400'}`} />
                    <input
                    type="time"
                    required
                    className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-lg text-sm text-slate-900 dark:text-teal-50 outline-none focus:ring-2 transition-shadow ${conflicts.length > 0 ? 'border-amber-300 focus:ring-amber-500' : 'border-slate-200 dark:border-slate-700 focus:ring-indigo-500'}`}
                    value={timeStr}
                    onChange={e => setTimeStr(e.target.value)}
                    />
                </div>
             </div>
             )}
          </div>

          {!isBlockedDay && (
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Duration (Minutes)</label>
            <input
              type="number"
              min="15"
              step="15"
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
              value={duration}
              onChange={e => setDuration(parseInt(e.target.value) || 0)}
            />
          </div>
          )}

          {/* Extended Wedding Details (Venue/Team) - ONLY for Wedding On-site */}
          {!isBlockedDay && formData.type === AppointmentType.WEDDING_ONSITE && (
            <div className="animate-in fade-in zoom-in-95 duration-200 space-y-4">
                <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Wedding Venue</label>
                    <div className="relative mb-2">
                        <MapPin size={16} className="absolute left-3 top-3 text-slate-400 z-10" />
                        <input
                        type="text"
                        placeholder="Search Venue Name..."
                        className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 outline-none focus:ring-2 focus:ring-orange-500 transition-shadow"
                        value={formData.location || ''}
                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleMapSearch();
                            }
                        }}
                        />
                        <button 
                            type="button"
                            onClick={handleMapSearch}
                            disabled={isMapSearching || !formData.location}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors disabled:opacity-50"
                            title="Sync with Google Maps"
                        >
                            {isMapSearching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                        </button>
                    </div>

                    <div className="relative">
                         <input
                            type="text"
                            placeholder="Venue Address (Street, City, Zip)"
                            className="w-full pl-3 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 outline-none focus:ring-2 focus:ring-orange-500 transition-shadow"
                            value={weddingDetails.venueAddress || ''}
                            onChange={e => setWeddingDetails(prev => ({ ...prev, venueAddress: e.target.value }))}
                        />
                    </div>

                    {formData.locationUrl && (
                        <a 
                            href={formData.locationUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-orange-500 dark:text-orange-400 hover:underline mt-1.5 flex items-center gap-1 inline-flex"
                        >
                            <ExternalLink size={10} /> View on Google Maps
                        </a>
                    )}
                </div>
                
                <div className="bg-orange-50 dark:bg-orange-900/10 p-4 rounded-xl border border-orange-100 dark:border-orange-900/30">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-orange-800 dark:text-orange-200 flex items-center gap-2">
                            <Heart size={14} className="fill-orange-400 text-orange-400" /> Wedding Party
                        </h4>
                        <span className="text-xs font-medium bg-white dark:bg-slate-800 text-slate-600 dark:text-teal-200 px-2 py-1 rounded-full border border-slate-100 dark:border-slate-700 shadow-sm">
                            Total Services: {totalServices}
                        </span>
                    </div>
                    
                    <div className="space-y-2">
                        <Counter 
                            label="Bride" 
                            value={weddingDetails.brideCount} 
                            onChange={(val) => setWeddingDetails(prev => ({...prev, brideCount: val}))} 
                        />
                        <Counter 
                            label="Bridesmaids" 
                            value={weddingDetails.bridesmaidCount} 
                            onChange={(val) => setWeddingDetails(prev => ({...prev, bridesmaidCount: val}))} 
                        />
                        <Counter 
                            label="Flower Girls" 
                            value={weddingDetails.flowerGirlCount} 
                            onChange={(val) => setWeddingDetails(prev => ({...prev, flowerGirlCount: val}))} 
                        />
                    </div>
                </div>

                {/* Stylist Team Section */}
                <div className="bg-indigo-50 dark:bg-indigo-900/10 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                     <div className="flex items-center gap-2 mb-3">
                       <Users size={14} className="text-indigo-600 dark:text-indigo-400" />
                       <h4 className="text-sm font-semibold text-indigo-800 dark:text-indigo-200">Styling Team</h4>
                    </div>
                    
                    <div className="flex gap-2 mb-3">
                        <input
                            type="text"
                            placeholder="Add stylist name..."
                            className="flex-1 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 outline-none focus:ring-2 focus:ring-indigo-500"
                            value={stylistInput}
                            onChange={(e) => setStylistInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddStylist();
                                }
                            }}
                        />
                        <button
                            type="button"
                            onClick={handleAddStylist}
                            disabled={!stylistInput.trim()}
                            className="bg-indigo-600 dark:bg-indigo-500 text-teal-50 p-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
                        >
                            <PlusIcon size={16} />
                        </button>
                    </div>

                    <div className="space-y-2">
                         {weddingDetails.additionalStylists && weddingDetails.additionalStylists.length > 0 ? (
                             weddingDetails.additionalStylists.map((stylist, index) => (
                                 <div key={index} className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                                     <div className="flex items-center gap-2">
                                         <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-xs font-bold text-indigo-700 dark:text-indigo-300">
                                            {stylist.name.charAt(0)}
                                         </div>
                                         <span className="text-sm font-medium text-slate-800 dark:text-teal-200">{stylist.name}</span>
                                     </div>
                                     <div className="flex items-center gap-3">
                                         <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 rounded-md px-2 py-1 border border-slate-100 dark:border-slate-700">
                                            <span className="text-[10px] uppercase font-bold text-slate-400">Clients</span>
                                            <input 
                                                type="number"
                                                min="0"
                                                className="w-8 text-center bg-transparent text-sm font-medium text-slate-700 dark:text-teal-200 outline-none"
                                                value={stylist.clientCount}
                                                onChange={(e) => updateStylistCount(index, parseInt(e.target.value) || 0)}
                                            />
                                         </div>
                                         <button type="button" onClick={() => handleRemoveStylist(index)} className="text-slate-400 hover:text-orange-500 transition-colors p-1">
                                             <X size={14} />
                                         </button>
                                     </div>
                                 </div>
                             ))
                         ) : (
                             <p className="text-xs text-slate-400 italic text-center py-2">You are the only stylist assigned so far.</p>
                         )}
                    </div>
                </div>
            </div>
          )}

          {/* Deposit Section - Shared for Wedding On-site AND Bridal Trial */}
          {!isBlockedDay && (formData.type === AppointmentType.WEDDING_ONSITE || formData.type === AppointmentType.BRIDAL_TRIAL) && (
            <div className="animate-in fade-in zoom-in-95 duration-200 bg-emerald-50 dark:bg-emerald-900/10 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                <div className="flex items-center gap-2 mb-3">
                    <DollarSign size={14} className="text-emerald-600 dark:text-emerald-400" />
                    <h4 className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">Deposit & Payment</h4>
                </div>
                <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={weddingDetails.depositPaid}
                            onChange={(e) => setWeddingDetails(prev => ({...prev, depositPaid: e.target.checked}))}
                            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 dark:border-gray-600"
                        />
                        <span className="text-sm font-medium text-slate-700 dark:text-teal-200">Deposit Paid</span>
                    </label>
                    
                    <div className={`relative flex-1 transition-all duration-200 ${weddingDetails.depositPaid ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                        <input
                            type="number"
                            placeholder="0.00"
                            className="w-full pl-6 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                            value={weddingDetails.depositAmount || ''}
                            onChange={(e) => setWeddingDetails(prev => ({...prev, depositAmount: parseFloat(e.target.value) || 0}))}
                        />
                    </div>
                </div>
            </div>
          )}

          <div>
             <label className="block text-xs font-medium text-slate-500 dark:text-teal-400 uppercase mb-1">Notes</label>
             <textarea
               className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 outline-none focus:ring-2 focus:ring-indigo-500 min-h-[80px]"
               placeholder="Allergies, formulas, bridal party count..."
               value={formData.notes || ''}
               onChange={e => setFormData({ ...formData, notes: e.target.value })}
             />
          </div>

        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-between gap-3 pb-6 sm:pb-4">
            {editingAppointment && onDelete ? (
                <button
                    type="button"
                    onClick={() => onDelete(editingAppointment.id)}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-teal-200 text-sm font-medium hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 rounded-lg transition-colors flex items-center gap-2"
                >
                    <Trash2 size={16} />
                    {editingAppointment.type === AppointmentType.BLOCKED ? 'Unblock Day' : 'Delete'}
                </button>
            ) : (
                <div></div> // Spacer
            )}
            
            <div className="flex gap-3">
                <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-teal-100 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={handleSubmit}
                    className={`px-6 py-2 text-teal-50 text-sm font-medium rounded-lg shadow-sm shadow-indigo-200 dark:shadow-none transition-colors flex items-center gap-2 ${
                        isBlockedDay ? 'bg-red-600 hover:bg-red-700' :
                        formData.type === AppointmentType.WEDDING_ONSITE ? 'bg-orange-500 hover:bg-orange-600' : 
                        formData.type === AppointmentType.BRIDAL_TRIAL ? 'bg-rose-500 hover:bg-rose-600' :
                        'bg-indigo-600 hover:bg-indigo-700'
                    } ${!isBlockedDay && conflicts.length > 0 ? 'ring-2 ring-offset-2 ring-amber-500 dark:ring-offset-slate-800' : ''}`}
                >
                    {!isBlockedDay && conflicts.length > 0 && <AlertTriangle size={16} />}
                    {isBlockedDay ? 'Confirm Block' : (conflicts.length > 0 ? 'Save Anyway' : 'Save Booking')}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;