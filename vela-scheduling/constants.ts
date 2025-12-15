import { Appointment, AppointmentType, Client, Stylist } from './types';

// Helper to create dates relative to today for demo purposes
const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const nextSat = new Date(today);
nextSat.setDate(today.getDate() + (6 - today.getDay() + 7) % 7);

export const MOCK_CLIENTS: Client[] = [
  {
    id: 'c-1',
    name: 'Sarah Jenkins',
    email: 'sarah.j@example.com',
    phone: '(555) 123-4567',
    notes: 'Prefers ash tones. Allergic to latex.',
    avatarColor: 'bg-rose-200 text-rose-700'
  },
  {
    id: 'c-2',
    name: 'Emily Chen',
    email: 'emily.c@example.com',
    phone: '(555) 987-6543',
    notes: 'Thick hair, requires extra time for blowouts.',
    avatarColor: 'bg-indigo-200 text-indigo-700'
  },
  {
    id: 'c-3',
    name: 'Jessica V.',
    email: 'jess.v@example.com',
    phone: '(555) 555-0199',
    notes: 'Wedding booked for next year.',
    avatarColor: 'bg-amber-200 text-amber-700'
  }
];

export const MOCK_STYLISTS: Stylist[] = [
  {
    id: 's-1',
    name: 'Jane Doe',
    role: 'Owner / Master Stylist',
    email: 'jane@vela.com',
    phone: '(555) 000-1111',
    instagram: '@janedoohair',
    notes: 'Available Mon-Fri. Expert in extensions.',
    avatarColor: 'bg-slate-800 text-teal-50'
  },
  {
    id: 's-2',
    name: 'Michael Ross',
    role: 'Senior Stylist',
    email: 'michael@vela.com',
    phone: '(555) 000-2222',
    instagram: '@michaelcuts',
    notes: 'Specializes in precision cutting and men\'s grooming.',
    avatarColor: 'bg-emerald-600 text-teal-50'
  },
  {
    id: 's-3',
    name: 'Chloe Kim',
    role: 'Color Specialist',
    email: 'chloe@vela.com',
    phone: '(555) 000-3333',
    instagram: '@colorbychloe',
    notes: 'Preferred for blonding services.',
    avatarColor: 'bg-purple-600 text-teal-50'
  }
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: '1',
    title: 'Bridal Trial - Sarah J.',
    clientName: 'Sarah Jenkins',
    clientId: 'c-1',
    start: new Date(today.setHours(10, 0, 0, 0)),
    end: new Date(today.setHours(12, 0, 0, 0)),
    type: AppointmentType.BRIDAL_TRIAL,
    location: 'Vela Salon',
    notes: 'Trial for updo and veil placement.'
  },
  {
    id: '2',
    title: 'Balayage Refresh',
    clientName: 'Emily Chen',
    clientId: 'c-2',
    start: new Date(tomorrow.setHours(14, 0, 0, 0)),
    end: new Date(tomorrow.setHours(16, 30, 0, 0)),
    type: AppointmentType.SALON,
    location: 'Vela Salon',
    email: 'emily.c@example.com'
  },
  {
    id: '3',
    title: 'Wedding - The Plaza',
    clientName: 'Jessica V.',
    clientId: 'c-3',
    start: new Date(nextSat.setHours(9, 0, 0, 0)),
    end: new Date(nextSat.setHours(15, 0, 0, 0)),
    type: AppointmentType.WEDDING_ONSITE,
    location: 'The Plaza Hotel',
    notes: 'Bride + 4 Bridesmaids. Travel time included.'
  }
];

export const MOCK_GOOGLE_EVENTS: Appointment[] = [
  {
    id: 'g-1',
    title: 'Dentist Appointment',
    clientName: 'Self',
    start: new Date(today.setHours(13, 0, 0, 0)),
    end: new Date(today.setHours(14, 0, 0, 0)),
    type: AppointmentType.EXTERNAL_GOOGLE,
    location: 'Downtown Dental',
    notes: 'Synced from Google Calendar'
  }
];