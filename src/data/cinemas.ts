export const city = 'Jakarta';

export const cinemas = [
  {
    id: 'central',
    name: 'Framehouse Central',
    area: 'Menteng',
    price: 55000,
    times: ['12:30', '15:45', '19:00'],
  },
  {
    id: 'south',
    name: 'Framehouse South',
    area: 'Kemang',
    price: 65000,
    times: ['13:15', '16:30', '20:15'],
  },
] as const;

export const seatRows = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
export const seatNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export const seatLegend = [
  { state: 'available', label: 'Available' },
  { state: 'selected', label: 'Selected' },
  { state: 'taken', label: 'Taken' },
] as const;
