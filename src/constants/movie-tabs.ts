export const movieTabs = [
  { id: 'synopsis', label: 'Synopsis', icon: 'document-text-outline' },
  { id: 'schedule', label: 'Schedule', icon: 'calendar-outline' },
] as const;

export type MovieTab = (typeof movieTabs)[number]['id'];
