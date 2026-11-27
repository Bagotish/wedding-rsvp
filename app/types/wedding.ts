export type TabId = 'info' | 'calendar' | 'rsvp' | 'contact' | 'wishes';

export interface GuestEntry {
  id: number | string;
  created_at?: string;
  name: string;
  attendance?: string;
  pax?: number;
  message?: string;
  image_url?: string;
  type?: 'rsvp' | 'live';
  is_visible?: boolean;
}

export interface SnackbarState {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}
