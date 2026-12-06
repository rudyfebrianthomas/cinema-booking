import { seatNumbers, seatRows } from '../data/cinemas';

const jakartaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const weekday = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short' });
const shortDate = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

export function getShowDates(now = new Date()) {
  const { year, month, day } = Object.fromEntries(
    jakartaDate.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  const start = Date.UTC(Number(year), Number(month) - 1, Number(day));

  return Array.from({ length: 5 }, (_, offset) => {
    const date = new Date(start + offset * 86_400_000);
    return {
      id: date.toISOString().slice(0, 10),
      day: offset === 0 ? 'Today' : weekday.format(date),
      label: shortDate.format(date),
    };
  });
}

export function getTakenSeats(showId: string) {
  const seed = Array.from(showId).reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
    0,
  );
  return seatRows.flatMap((row, index) =>
    seatNumbers.filter((seat) => (seed + index * 19 + seat * 7) % 23 < 5).map((seat) => `${row}${seat}`),
  );
}

export function formatPrice(price: number) {
  return `Rp ${rupiah.format(price)}`;
}

export function sortSeats(seats: readonly string[]) {
  return [...seats].sort((first, second) => first.localeCompare(second, 'en', { numeric: true }));
}
