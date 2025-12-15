import React, { useState } from 'react';
import { Search, Plus, User, Phone, Mail, Edit2, MapPin, Calendar, Clock, Save, X, ArrowLeft, Sparkles, Trash2, AlertTriangle } from 'lucide-react';
import { Client, Appointment } from '../types';

interface ClientManagerProps {
  clients: Client[];
  appointments: Appointment[];
  onAddClient: (client: Client) => void;
  onUpdateClient: (client: Client) => void;
  onDeleteClient: (clientId: string) => void;
}

const AVATAR_PALETTE = [
  'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-200 ring-rose-200 dark:ring-rose-900',
  'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-200 ring-orange-200 dark:ring-orange-900',
  'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-200 ring-amber-200 dark:ring-amber-900',
  'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-200 ring-emerald-200 dark:ring-emerald-900',
  'bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-200 ring-teal-200 dark:ring-teal-900',
  'bg-cyan-100 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-200 ring-cyan-200 dark:ring-cyan-900',
  'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-200 ring-sky-200 dark:ring-sky-900',
  'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-200 ring-indigo-200 dark:ring-indigo-900',
  'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-200 ring-violet-200 dark:ring-violet-900',
  'bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-500/20 dark:text-fuchsia-200 ring-fuchsia-200 dark:ring-fuchsia-900',
  'bg-pink-100 text-pink-600 dark:bg-pink-500/20 dark:text-pink-200 ring-pink-200 dark:ring-pink-900',
];

const ClientManager: React.FC<ClientManagerProps> = ({ clients, appointments, onAddClient, onUpdateClient, onDeleteClient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showMobileDetails, setShowMobileDetails] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<Client>>({});

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const clientHistory = selectedClient
    ? appointments.filter(a => a.clientName.toLowerCase() === selectedClient.name.toLowerCase() || a.clientId === selectedClient.id)
        .sort((a, b) => b.start.getTime() - a.start.getTime())
    : [];

  const handleCreateStart = () => {
    setSelectedClient(null);
    setFormData({ name: '', email: '', phone: '', notes: '', avatarColor: '' });
    setIsCreating(true);
    setIsEditing(true);
    setShowMobileDetails(true);
  };

  const handleEditStart = (client: Client) => {
    setFormData({ ...client });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!formData.name) return; // Validation

    // Generate a consistent color based on name chars if creating, or pick random
    let assignedColor = formData.avatarColor;
    if (!assignedColor) {
         const sum = formData.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
         assignedColor = AVATAR_PALETTE[sum % AVATAR_PALETTE.length];
    }

    if (isCreating) {
      const newClient: Client = {
        id: `c-${Date.now()}`,
        name: formData.name!,
        email: formData.email || '',
        phone: formData.phone || '',
        notes: formData.notes || '',
        avatarColor: assignedColor
      };
      onAddClient(newClient);
      setSelectedClient(newClient);
    } else if (selectedClient) {
      onUpdateClient({
        ...selectedClient,
        ...formData as Client
      });
    }
    setIsEditing(false);
    setIsCreating(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsCreating(false);
    if (isCreating) {
      setSelectedClient(null);
      setShowMobileDetails(false); // Go back to list on cancel creation
    } else {
        // Reset form data to selected client
        if (selectedClient) setFormData({ ...selectedClient });
    }
  };

  const handleDeleteClick = () => {
    if (selectedClient && !isCreating) {
       setShowDeleteConfirm(true);
    }
  };

  const handleConfirmDelete = () => {
    if (selectedClient) {
        onDeleteClient(selectedClient.id);
        setSelectedClient(null);
        setIsEditing(false);
        setShowMobileDetails(false);
        setShowDeleteConfirm(false);
    }
  };

  // Helper to render avatar with consistent styling
  const renderAvatar = (name: string, colorClass?: string, size: 'sm' | 'lg' = 'sm') => {
      const initial = name.charAt(0).toUpperCase();
      const style = colorClass || 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 ring-slate-200 dark:ring-slate-700';
      const sizeClasses = size === 'lg' ? 'w-16 h-16 text-2xl shadow-md' : 'w-10 h-10 text-sm';
      
      return (
        <div className={`${sizeClasses} rounded-full flex items-center justify-center font-bold ring-1 ${style} transition-all`}>
           {initial}
        </div>
      );
  };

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
            Add New Client
          </button>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search clients..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-teal-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredClients.map(client => (
            <div
              key={client.id}
              onClick={() => {
                if(isEditing) return; // Prevent switching while editing
                setSelectedClient(client);
                setIsCreating(false);
                setShowMobileDetails(true);
              }}
              className={`p-4 flex items-center gap-3 cursor-pointer transition-colors border-b border-slate-50 dark:border-slate-800 ${
                selectedClient?.id === client.id 
                  ? 'bg-white dark:bg-slate-800 shadow-sm border-l-4 border-l-indigo-500' 
                  : 'hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
              }`}
            >
              {renderAvatar(client.name, client.avatarColor)}
              <div className="flex-1 min-w-0">
                <h4 className={`text-sm font-medium truncate ${selectedClient?.id === client.id ? 'text-slate-900 dark:text-teal-50' : 'text-slate-600 dark:text-teal-400'}`}>
                    {client.name}
                </h4>
                <p className="text-xs text-slate-400 dark:text-teal-600 truncate">{client.email || 'No email'}</p>
              </div>
            </div>
          ))}
          {filteredClients.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-sm">
                No clients found.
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
                <span className="font-semibold text-slate-800 dark:text-teal-50">Client Details</span>
            </div>
        )}

        {selectedClient || isCreating ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start bg-white dark:bg-slate-800">
                <div className="flex items-center gap-4">
                    {isCreating ? (
                         <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                             <User size={32} />
                         </div>
                    ) : (
                        renderAvatar(selectedClient!.name, selectedClient!.avatarColor, 'lg')
                    )}
                    <div>
                        {isEditing ? (
                            <input
                                type="text"
                                className="text-xl md:text-2xl font-bold text-slate-800 dark:text-teal-50 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-500 outline-none w-full"
                                placeholder="Client Name"
                                value={formData.name || ''}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                autoFocus
                            />
                        ) : (
                            <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-teal-50">{selectedClient?.name}</h2>
                        )}
                        {!isCreating && <p className="text-xs md:text-sm text-slate-500 dark:text-teal-400 mt-1">ID: {selectedClient?.id}</p>}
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
                                    title="Delete Client"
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
                        <button onClick={() => selectedClient && handleEditStart(selectedClient)} className="flex items-center gap-2 text-slate-600 dark:text-teal-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 px-3 py-2 md:px-4 rounded-lg text-sm font-medium transition-colors">
                            <Edit2 size={16} /> <span className="hidden md:inline">Edit</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Contact Info */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-4">Contact Details</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                                    <Mail size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-slate-500 dark:text-teal-400">Email</p>
                                    {isEditing ? (
                                        <input
                                            className="w-full text-sm font-medium text-slate-800 dark:text-teal-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 mt-1 outline-none focus:ring-2 focus:ring-indigo-500"
                                            value={formData.email || ''}
                                            onChange={e => setFormData({...formData, email: e.target.value})}
                                        />
                                    ) : (
                                        <p className="text-sm font-medium text-slate-800 dark:text-teal-200">{selectedClient?.email || 'N/A'}</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                                    <Phone size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-slate-500 dark:text-teal-400">Phone</p>
                                     {isEditing ? (
                                        <input
                                            className="w-full text-sm font-medium text-slate-800 dark:text-teal-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 mt-1 outline-none focus:ring-2 focus:ring-indigo-500"
                                            value={formData.phone || ''}
                                            onChange={e => setFormData({...formData, phone: e.target.value})}
                                        />
                                    ) : (
                                        <p className="text-sm font-medium text-slate-800 dark:text-teal-200">{selectedClient?.phone || 'N/A'}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-8">
                             <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-3">Notes & Formulas</h3>
                             {isEditing ? (
                                <textarea
                                    className="w-full h-32 p-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-teal-200"
                                    placeholder="Add notes about allergies, hair formulas, etc."
                                    value={formData.notes || ''}
                                    onChange={e => setFormData({...formData, notes: e.target.value})}
                                />
                             ) : (
                                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-lg p-4 text-sm text-slate-700 dark:text-teal-200 leading-relaxed min-h-[100px]">
                                    {selectedClient?.notes || 'No notes added.'}
                                </div>
                             )}
                        </div>
                    </div>

                    {/* Appointment History */}
                    {!isCreating && (
                        <div>
                             <h3 className="text-sm font-semibold text-slate-900 dark:text-teal-200 uppercase tracking-wider mb-4 flex items-center justify-between">
                                Appointment History
                                <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-teal-200 py-0.5 px-2 rounded-full text-xs normal-case font-normal">
                                    {clientHistory.length} total
                                </span>
                             </h3>
                             <div className="space-y-3">
                                {clientHistory.length > 0 ? clientHistory.map(appt => {
                                    const isPast = appt.end < new Date();
                                    return (
                                        <div key={appt.id} className={`p-4 rounded-xl border flex gap-4 transition-all hover:shadow-md ${isPast ? 'bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-700 opacity-75' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                                            <div className="flex flex-col items-center justify-center w-12 h-12 bg-white dark:bg-slate-700 rounded-lg border border-slate-100 dark:border-slate-600 shadow-sm shrink-0">
                                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">{appt.start.toLocaleString('default', { month: 'short' })}</span>
                                                <span className="text-lg font-bold text-slate-800 dark:text-teal-50">{appt.start.getDate()}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-semibold text-slate-800 dark:text-teal-50 truncate">{appt.title}</h4>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-teal-400">
                                                    <span className="flex items-center gap-1"><Clock size={12}/> {appt.start.getHours()}:{appt.start.getMinutes().toString().padStart(2, '0')}</span>
                                                    {appt.location && <span className="flex items-center gap-1 truncate"><MapPin size={12}/> {appt.location}</span>}
                                                </div>
                                            </div>
                                            <div className="shrink-0 flex items-center">
                                                {isPast ? (
                                                    <span className="text-xs font-medium text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">Completed</span>
                                                ) : (
                                                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded">Upcoming</span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                }) : (
                                    <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                                        <Calendar size={24} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                                        <p className="text-sm text-slate-500 dark:text-teal-400">No appointments found for this client.</p>
                                    </div>
                                )}
                             </div>
                        </div>
                    )}
                </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-teal-500 bg-slate-50 dark:bg-slate-900/20">
            <User size={48} className="mb-4 text-slate-200 dark:text-slate-700" />
            <p>Select a client to view details</p>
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
                    <h3 className="text-lg font-bold text-slate-900 dark:text-teal-50">Delete Client?</h3>
                </div>
                <p className="text-slate-600 dark:text-teal-200 mb-6 text-sm leading-relaxed">
                    Are you sure you want to delete <strong>{selectedClient?.name}</strong>? This will permanently remove them and cannot be undone.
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

export default ClientManager;