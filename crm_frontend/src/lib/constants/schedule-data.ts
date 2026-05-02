import type { Lesson, Room } from "../interfaces/schedule.types";

 export const rooms: Room[] = [
    { id: '1', name: 'Xona 1' },
    { id: '2', name: 'Xona 2' },
    { id: '3', name: 'Xona 3' },
    { id: '4', name: 'Xona 4' },
    { id: '5', name: 'Xona 5' },
    { id: '6', name: 'Xona 6' },
    { id: '7', name: 'Xona 7' },
    { id: '8', name: 'Xona 8' },
    { id: '9', name: 'Xona 9' },
  ];

 export const timeSlots = [
    '9:00', '9:30', '10:00', '10:30', '11:00', '11:30', '12:00', 
    '12:30', '13:00', '13:30', '14:00', '14:30'
  ];

export const lessons: Record<string, Lesson[]> = {
    '1': [
      { id: '1-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '10:00', duration: 2, color: 'bg-emerald-100' },
      { id: '1-2', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '11:00', duration: 2, color: 'bg-blue-100' },
      { id: '1-3', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '12:30', duration: 2, color: 'bg-purple-100' },
    ],
    '2': [
      { id: '2-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '9:00', duration: 1, color: 'bg-gray-100' },
      { id: '2-2', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '14:00', duration: 2, color: 'bg-purple-100' },
    ],
    '3': [
      { id: '3-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '10:00', duration: 2, color: 'bg-purple-100' },
      { id: '3-2', lessonName: 'Monday standup', groupName: 'Guruh nomi', startTime: '12:30', duration: 2, color: 'bg-blue-100' },
    ],
    '4': [
      { id: '4-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '9:00', duration: 1, color: 'bg-gray-100' },
      { id: '4-2', lessonName: 'Algebra', groupName: 'Guruh nomi', startTime: '10:30', duration: 1, color: 'bg-orange-100' },
      { id: '4-3', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '11:00', duration: 1, color: 'bg-purple-100' },
      { id: '4-4', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '14:00', duration: 2, color: 'bg-purple-100' },
    ],
    '5': [
      { id: '5-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '9:00', duration: 1, color: 'bg-gray-100' },
      { id: '5-2', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '10:30', duration: 2, color: 'bg-blue-100' },
      { id: '5-3', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '14:00', duration: 2, color: 'bg-purple-100' },
    ],
    '6': [
      { id: '6-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '9:00', duration: 1, color: 'bg-gray-100' },
      { id: '6-2', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '10:30', duration: 2, color: 'bg-blue-100' },
      { id: '6-3', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '12:00', duration: 2, color: 'bg-emerald-100' },
    ],
    '7': [
      { id: '7-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '10:00', duration: 2, color: 'bg-blue-100' },
      { id: '7-2', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '11:00', duration: 1, color: 'bg-purple-100' },
      { id: '7-3', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '13:00', duration: 2, color: 'bg-purple-100' },
    ],
    '8': [
      { id: '8-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '9:00', duration: 1, color: 'bg-blue-100' },
    ],
    '9': [
      { id: '9-1', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '9:00', duration: 1, color: 'bg-gray-100' },
      { id: '9-2', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '10:30', duration: 1, color: 'bg-orange-100' },
      { id: '9-3', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '12:00', duration: 2, color: 'bg-purple-100' },
      { id: '9-4', lessonName: 'Dars nomi', groupName: 'Guruh nomi', startTime: '13:00', duration: 2, color: 'bg-purple-100' },
    ],
  };
