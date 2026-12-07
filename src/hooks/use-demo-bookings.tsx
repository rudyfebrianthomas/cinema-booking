import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';

const storageKey = '@rft-cinemas/saved-selections/v1';

export type SavedTicket = {
  id: string;
  showId: string;
  movieId: string;
  title: string;
  poster?: string;
  date: string;
  cinema: string;
  time: string;
  seats: string[];
  total: number;
};

type BookingsContextValue = {
  tickets: readonly SavedTicket[];
  status: 'loading' | 'ready' | 'error';
  retry: () => void;
  getReserved: (showId: string) => readonly string[];
  reserve: (ticket: Omit<SavedTicket, 'id'>, taken: readonly string[]) => Promise<'saved' | 'taken' | 'error'>;
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

function isSavedTicket(value: unknown): value is SavedTicket {
  if (!value || typeof value !== 'object') return false;
  const ticket = value as Record<string, unknown>;
  return ['id', 'showId', 'movieId', 'title', 'date', 'cinema', 'time'].every(
    (key) => typeof ticket[key] === 'string',
  ) && typeof ticket.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ticket.date) &&
    !Number.isNaN(Date.parse(`${ticket.date}T00:00:00Z`)) &&
    new Date(`${ticket.date}T00:00:00Z`).toISOString().slice(0, 10) === ticket.date &&
    (ticket.poster === undefined || typeof ticket.poster === 'string') &&
    Array.isArray(ticket.seats) && ticket.seats.every((seat) => typeof seat === 'string') &&
    typeof ticket.total === 'number' && Number.isFinite(ticket.total);
}

export function DemoBookingsProvider({ children }: PropsWithChildren) {
  const [tickets, setTickets] = useState<SavedTicket[]>([]);
  const [status, setStatus] = useState<BookingsContextValue['status']>('loading');
  const ticketsRef = useRef<SavedTicket[]>([]);
  const statusRef = useRef<BookingsContextValue['status']>('loading');
  const savingRef = useRef(false);

  const load = useCallback(async () => {
    statusRef.current = 'loading';
    setStatus('loading');
    try {
      const stored = await AsyncStorage.getItem(storageKey);
      const parsed: unknown = stored === null ? [] : JSON.parse(stored);
      if (!Array.isArray(parsed) || !parsed.every(isSavedTicket)) throw new Error('Invalid saved selections');
      ticketsRef.current = parsed;
      setTickets(parsed);
      statusRef.current = 'ready';
      setStatus('ready');
    } catch {
      statusRef.current = 'error';
      setStatus('error');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const getReserved = (showId: string) =>
    ticketsRef.current.filter((ticket) => ticket.showId === showId).flatMap((ticket) => ticket.seats);

  async function reserve(ticket: Omit<SavedTicket, 'id'>, taken: readonly string[]) {
    if (statusRef.current !== 'ready' || savingRef.current) return 'error' as const;
    const reserved = getReserved(ticket.showId);
    if (!ticket.seats.length || ticket.seats.some((seat) => taken.includes(seat) || reserved.includes(seat))) {
      return 'taken' as const;
    }
    savingRef.current = true;
    const saved = { ...ticket, seats: [...ticket.seats], id: `${Date.now()}-${Math.random().toString(36).slice(2)}` };
    const next = [...ticketsRef.current, saved];
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      ticketsRef.current = next;
      setTickets(next);
      return 'saved' as const;
    } catch {
      return 'error' as const;
    } finally {
      savingRef.current = false;
    }
  }

  return (
    <BookingsContext.Provider value={{ tickets, status, retry: () => { void load(); }, getReserved, reserve }}>
      {children}
    </BookingsContext.Provider>
  );
}

export function useDemoBookings() {
  const bookings = useContext(BookingsContext);
  if (!bookings) throw new Error('Demo bookings require a provider.');
  return bookings;
}
