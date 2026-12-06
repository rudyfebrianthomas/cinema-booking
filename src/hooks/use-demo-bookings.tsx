import { createContext, useContext, useRef, type PropsWithChildren } from 'react';

const BookingsContext = createContext<{
  getReserved: (showId: string) => readonly string[];
  reserve: (showId: string, seats: readonly string[], taken: readonly string[]) => boolean;
} | null>(null);

export function DemoBookingsProvider({ children }: PropsWithChildren) {
  const reservations = useRef(new Map<string, readonly string[]>());
  const getReserved = (showId: string) => reservations.current.get(showId) ?? [];

  function reserve(showId: string, seats: readonly string[], taken: readonly string[]) {
    const reserved = getReserved(showId);
    if (!seats.length || seats.some((seat) => taken.includes(seat) || reserved.includes(seat)))
      return false;
    reservations.current.set(showId, [...reserved, ...seats]);
    return true;
  }

  return (
    <BookingsContext.Provider value={{ getReserved, reserve }}>{children}</BookingsContext.Provider>
  );
}

export function useDemoBookings() {
  const bookings = useContext(BookingsContext);
  if (!bookings) throw new Error('Demo bookings require a provider.');
  return bookings;
}
