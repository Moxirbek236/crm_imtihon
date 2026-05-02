/**
 * Utility functions for attendance date validation
 */

/**
 * Check if a given date is in the future (after today)
 * @param date - Date string or Date object to check
 * @returns boolean - true if date is in the future
 */
export const isFutureDate = (date: string | Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time to start of day

  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0); // Reset time to start of day

  return checkDate > today;
};

/**
 * Check if a given date is today
 * @param date - Date string or Date object to check
 * @returns boolean - true if date is today
 */
export const isToday = (date: string | Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  return checkDate.getTime() === today.getTime();
};

/**
 * Check if a given date is in the past (before today)
 * @param date - Date string or Date object to check
 * @returns boolean - true if date is in the past
 */
export const isPastDate = (date: string | Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  return checkDate < today;
};

/**
 * Check if attendance can be marked for a given date
 * Attendance can only be marked for today or past dates
 * @param date - Date string or Date object to check
 * @returns boolean - true if attendance can be marked
 */
export const canMarkAttendance = (date: string | Date): boolean => {
  return !isFutureDate(date);
};
