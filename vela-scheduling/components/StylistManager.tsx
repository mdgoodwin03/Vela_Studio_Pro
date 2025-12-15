import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, User, Phone, Mail, Edit2, Save, X, Instagram, Briefcase, FileText, ArrowLeft, Trash2, AlertTriangle } from 'lucide-react';
import { Stylist } from '../types';

interface StylistManagerProps {
  stylists: Stylist[];
  onAddStylist: (stylist: Stylist) => void;
  onUpdateStylist: (stylist: Stylist) => void;
  onDeleteStylist: (stylistId: string) => void;
  focusStylistId?: string | null;
  onFocusConsumed?: () => void;
}

const StylistManager: React.FC<StylistManagerProps> = ({ 
  stylists, 
  onAddStylist, 
  onUpdateStylist,
  onDeleteStylist,
  focusStylistId,
  onFocusConsumed 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  // REFACTOR: Store ID instead of object to ensure single source of truth
  const [selectedStylistId, setSelectedStylistId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showMobileDetails, setShowMobileDetails] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Derived state: Always get the latest stylist object from props
  const selectedStylist = useMemo(() => 
    stylists.find(s => s.id === selectedStylistId) || null
  , [stylists, selectedStylistId]);

  // Effect to handle external focus requests
  useEffect(() => {
    if (focusStylistId) {
      const match = stylists.find(s => s.id === focusStylistId);
      if (match) {
        setSelectedStylistId(match.id);
        setShowMobileDetails(true);
        setIsCreating(false);
        setIsEditing(false);
        
        if (onFocusConsumed) {
          onFocusConsumed();
        }
      }
    }
  }, [focusStylistId, stylists, onFocusConsumed]);

  // Form State
  const [formData, setFormData] = useState<Partial<Stylist>>({});

  const filteredStylists = stylists.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const owners = filteredStylists.filter(s => s.role.toLowerCase().includes('owner'));
  const teamMembers = filteredStylists.filter(s => !s.role.toLowerCase().includes('owner'));

  const handleCreateStart = () => {
    setSelectedStylistId(null);
    setFormData({ name: '', role: '', email: '', phone: '', instagram: '', notes: '', avatarColor: 'bg-slate-900 text-teal-50' });
    setIsCreating(true);
    setIsEditing(true);
    setShowMobileDetails(true);
  };

  const handleEditStart = (stylist: Stylist) => {
    // Populate form data with the CURRENT stylist object from props
    setFormData({ ...stylist });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!formData.name) return; // Validation

    const colors = [
      'bg-slate-800 text-teal-50',
      'bg-indigo-600 text-teal-50',
      'bg-emerald-600 text-teal-50',
      'bg-purple-600 text-teal-50',
      'bg-rose-500 text-teal-50',
      'bg-amber-500 text-teal-50'
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    if (isCreating) {
      const newStylist: Stylist = {
        id: `s-${Date.now()}`,
        name: formData.name!,
        role: formData.role || 'Stylist',
        email: formData.email || '',
        phone: formData.phone || '',
        instagram: formData.instagram || '',
        notes: formData.notes || '',
        avatarColor: randomColor
      };
      onAddStylist(newStylist);
      setSelectedStylistId(newStylist.id);
    } else if (selectedStylist) {
      const updatedStylist: Stylist = {
        ...selectedStylist,
        ...formData as Stylist,
        id: selectedStylist.id // Preserve ID
      };
      onUpdateStylist(updatedStylist);
      // No need to manually set selectedStylist, the useMemo will pick up the change from props
    }
    setIsEditing(false);
    setIsCreating(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsCreating(false);
    if (isCreating) {
      setSelectedStylistId(null);
      setShowMobileDetails(false);
    } else {
        // Form resets naturally on next edit start
    }
  };

  const handleDeleteClick = () => {
    if (selectedStylistId && !isCreating) {
        setShowDeleteConfirm(true);
    }
  };

  const handleConfirmDelete = () => {
    if (selectedStylistId) {
         onDeleteStylist(selectedStylistId);
         setSelectedStylistId(null);
         setIsEditing(false);
         setShowMobileDetails(false);
         setShowDeleteConfirm(false);
    }
  };

  const renderStylistItem = (stylist: Stylist) => (
    <div
      key={stylist.id}
      onClick={() => {
        if(isEditing) return; 
        setSelectedStylistId(stylist.id);
        setIsCreating(false);
        setShowMobileDetails(true);
      }}
      className={`p-4 flex items-center gap-3 cursor-pointer transition-colors border-b border-slate-50 dark:border-slate-800 ${
        selectedStylistId === stylist.id 
          ? 'bg-white dark:bg-slate-800 shadow-sm border-l-4 border-l-indigo-500' 
          : 'hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
      }`}
    >
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${stylist.avatarColor}`}>
        {stylist.name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className={`text-sm font-medium truncate ${selectedStylistId === stylist.id ? 'text-slate-900 dark:text-teal-50' : 'text-slate-600 dark:text-teal-400'}`}>
            {stylist.name}
        </h4>
        <p className="text-xs text-slate-400 dark:text-teal-600 truncate">{stylist.role}</p>
      </div>
    </div>
  );

  return (
    <div className="flex h-full bg-white dark:bg-slate-800 rounded-xl md:rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors relative">
      {/* Left Sidebar: List */}
      <div className={`
        flex flex-col bg-slate-50 dark:bg-slate-900/50 
        ${showMobileDetails ? 'hidden md:flex' : 'w-full'} 
        md:w-1/3 md:border-r border-slate-100 dark:border-slate-700
      `}>
        <div className="p-4 border-b border-slate-100 dark:border-slate-700">
          <button
            onClick={handleCreateStart}
            className="w-full mb-4 flex items-center justify-center gap-2 bg-slate-900 dark:bg-indigo-600 text-teal-50 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors shadow-sm"
          >
            <Plus size={16} />
            Add Team Member
          </button>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search team..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {/* Leadership Section */}
          {owners.length > 0 && (
             <div className="px-4 py-3 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                Leadership
             </div>
          )}
          {owners.map(renderStylistItem)}

          {/* Team Section */}
          {teamMembers.length > 0 && (
             <div className={`px-4 py-3 text-xs font-bold text-slate-500 dark:text-teal-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 ${owners.length > 0 ? 'border-t mt-0' : ''}`}>
                Team Members
             </div>
          )}
          {teamMembers.map(renderStylistItem)}

          {filteredStylists.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-sm">
                No stylists found.
            </div>
          )}
        </div>
      </div>

      {/* Right Content: Details */}
      <div className={`
        flex-col h-full overflow-hidden bg-white dark:bg-slate-800
        ${!showMobileDetails ? 'hidden md:flex' : 'flex w-full'}
        flex-1
      `}>
        {/* Mobile Header Back Button */}
        {showMobileDetails && (
            <div className="md:hidden p-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <button 
                    onClick={() => setShowMobileDetails(false)}
                    className="p-2 -ml-2 text-slate-600 dark:text-teal-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                >
                    <ArrowLeft size={20} />
                </button>
                <span className="font-semibold text-slate-800 dark:text-teal-50">Team Details</span>
            </div>
        )}

        {selectedStylist || isCreating ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start bg-white dark:bg-slate-800">
                <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-xl md:text-2xl font-bold ${isCreating ? 'bg-slate-200 text-slate-500' : selectedStylist?.avatarColor}`}>
                        {isCreating ? <User /> : selectedStylist?.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-[200px]">
                        {isEditing ? (
                            <div className="space-y-2">
                                <input
                                    type="text"
                                    className="text-xl md:text-2xl font-bold text-slate-800 dark:text-teal-50 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-500 outline-none w-full"
                                    placeholder="Stylist Name"
                                    value={formData.name || ''}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                    autoFocus
                                />
                                <input
                                    type="text"
                                    className="text-sm font-medium text-slate-500 dark:text-teal-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-500 outline-none w-full"
                                    placeholder="Role (e.g. Senior Stylist)"
                                    value={formData.role || ''}
                                    onChange={e => setFormData({...formData, role: e.target.value})}
                                />
                            </div>
                        ) : (
                            <>
                                <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-teal-50">{selectedStylist?.name}</h2>
                                <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium mt-1">{selectedStylist?.role}</p>
                            </>
                        )}
                    </div>
                </div>
                <div className="flex gap-2">
                    {isEditing ? (
                        <>
                             {!isCreating && (
                                <button 
                                    type="button"
                                    onClick={handleDeleteClick}
                                    className="p-2 text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 mr-2"
                                    title="Delete Team Member"
                                >
                                    <Trash2 size={20} />
                                </button>
                            )}
                            <button onClick={handleCancel} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-teal-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                                <X size={20} />
                            </button>
                            <button onClick={handleSave} className="flex items-center gap-2 bg-indigo-600 text-teal-50 px-3 py-2 md:px-4 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm">
                                <Save size={16} /> <span className="hidden md:inline">Save</span>
                            </button>
                        </>
                    ) : (
                        <button onClick={() => selectedStylist && handleEditStart(selectedStylist)} className="flex items-center gap-2 text-slate-600 dark:text-teal-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 px-3 py-2 md:px-4 rounded-lg text-sm font-medium transition-colors">
                            <Edit2 size={16} /> <span className="hidden md:inline">Edit Profile</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Contact Info */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Briefcase size={16} className="text-slate-400" />
                            Details
                        </h3>
                        <div className="space-y-4">
                             {/* Email */}
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                                    <Mail size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-slate-500 dark:text-teal-400">Email</p>
                                    {isEditing ? (
                                        <input
                                            className="w-full text-sm font-medium bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 mt-1 outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-teal-200"
                                            value={formData.email || ''}
                                            onChange={e => setFormData({...formData, email: e.target.value})}
                                            placeholder="email@example.com"
                                        />
                                    ) : (
                                        <p className="text-sm font-medium text-slate-800 dark:text-teal-200">{selectedStylist?.email || 'N/A'}</p>
                                    )}
                                </div>
                            </div>
                            {/* Phone */}
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                                    <Phone size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-slate-500 dark:text-teal-400">Phone</p>
                                     {isEditing ? (
                                        <input
                                            className="w-full text-sm font-medium bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 mt-1 outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-teal-200"
                                            value={formData.phone || ''}
                                            onChange={e => setFormData({...formData, phone: e.target.value})}
                                            placeholder="(555) 555-5555"
                                        />
                                    ) : (
                                        <p className="text-sm font-medium text-slate-800 dark:text-teal-200">{selectedStylist?.phone || 'N/A'}</p>
                                    )}
                                </div>
                            </div>
                            {/* Instagram */}
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                                    <Instagram size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-slate-500 dark:text-teal-400">Instagram</p>
                                     {isEditing ? (
                                        <input
                                            className="w-full text-sm font-medium bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 mt-1 outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-teal-200"
                                            value={formData.instagram || ''}
                                            onChange={e => setFormData({...formData, instagram: e.target.value})}
                                            placeholder="@handle"
                                        />
                                    ) : (
                                        <p className="text-sm font-medium text-slate-800 dark:text-teal-200">{selectedStylist?.instagram || 'N/A'}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Notes/Skills */}
                    <div className="flex flex-col h-full">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FileText size={16} className="text-slate-400" />
                            Notes & Specialties
                        </h3>
                        {isEditing ? (
                            <textarea
                                className="w-full flex-1 p-4 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 resize-none min-h-[200px] text-slate-800 dark:text-teal-200"
                                placeholder="Add notes about specialties, schedule availability, commissions, etc."
                                value={formData.notes || ''}
                                onChange={e => setFormData({...formData, notes: e.target.value})}
                            />
                        ) : (
                            <div className="flex-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-lg p-6 text-sm text-slate-700 dark:text-teal-200 leading-relaxed">
                                {selectedStylist?.notes || 'No notes added.'}
                            </div>
                        )}
                    </div>
                </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-teal-500 bg-slate-50 dark:bg-slate-900/20">
            <Briefcase size={48} className="mb-4 text-slate-200 dark:text-slate-700" />
            <p>Select a team member to view details</p>
          </div>
        )}
      </div>

       {/* Delete Confirmation Modal */}
       {showDeleteConfirm && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-sm w-full p-6 border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-200">
                <div className="flex items-center gap-3 text-red-600 dark:text-red-400 mb-4">
                    <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                        <AlertTriangle size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-teal-50">Delete Team Member?</h3>
                </div>
                <p className="text-slate-600 dark:text-teal-200 mb-6 text-sm leading-relaxed">
                    Are you sure you want to remove <strong>{selectedStylist?.name}</strong>? This will permanently remove them from the list and cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                    <button 
                        onClick={() => setShowDeleteConfirm(false)}
                        className="px-4 py-2 text-slate-600 dark:text-teal-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg font-medium transition-colors text-sm"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleConfirmDelete}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors shadow-sm text-sm"
                    >
                        Yes, Delete
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default StylistManager;