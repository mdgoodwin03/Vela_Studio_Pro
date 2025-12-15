
export enum AppointmentType {
  SALON = 'SALON',
  BRIDAL_TRIAL = 'BRIDAL_TRIAL',
  WEDDING_ONSITE = 'WEDDING_ONSITE',
  EXTERNAL_GOOGLE = 'EXTERNAL_GOOGLE', // To simulate Google Calendar sync
  BLOCKED = 'BLOCKED' // Blocks the entire day
}

export interface StylistAssignment {
  name: string;
  clientCount: number;
}

export interface WeddingDetails {
  brideCount: number;
  bridesmaidCount: number;
  flowerGirlCount: number;
  depositPaid?: boolean;
  depositAmount?: number;
  venueAddress?: string;
  additionalStylists?: StylistAssignment[];
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  notes?: string;
  avatarColor?: string; // For UI visuals
}

export interface Stylist {
  id: string;
  name: string;
  role: string; // e.g. Senior Stylist
  email: string;
  phone: string;
  instagram?: string;
  notes?: string;
  avatarColor?: string;
}

export interface Appointment {
  id: string;
  title: string;
  clientName: string;
  clientId?: string; // Optional link to a client record
  start: Date;
  end: Date;
  type: AppointmentType;
  location?: string;
  locationUrl?: string; // Link to Google Maps
  notes?: string;
  email?: string;
  weddingDetails?: WeddingDetails;
}

export interface SmartBookingResult {
  title?: string;
  clientName?: string;
  date?: string; // YYYY-MM-DD
  time?: string; // HH:mm
  durationMinutes?: number;
  type?: AppointmentType;
  location?: string;
  locationUrl?: string;
  notes?: string;
  weddingDetails?: WeddingDetails;
  // Temporary field for AI parsing before restructuring
  extractedStylists?: string[]; 
}

export type ViewMode = 'MONTH' | 'WEEK' | 'DAY';

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: Appointment[];
}

export interface ThemeSettings {
  textColor: string;
  backgroundColor: string;
  calendarColor: string;
  fontFamily: string;
}
