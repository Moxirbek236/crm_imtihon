export interface Slide {
  title: string;
  text: string;
}

export interface GroupsResponse {
  success: boolean;
  data: Group[];
}

export interface Group {
  id: number;
  name: string;
  days: number[];
  startTime: string;   // ISO string
  startDate: string;   // ISO string
  endDate: string;     // ISO string
  course: Course;
  room: Room;
  teacherGroup: TeacherGroup[];
  studentGroup: StudentGroup[];
}

export interface Course {
  durationHours: number;
}

export interface Room {
  name: string;
}

export interface TeacherGroup {
  teacher: Teacher;
}

export interface Teacher {
  id: number;
  photo: string;
  fullname: string;
}

export interface StudentGroup {
  student: Student;
}

export interface Student {
  _count: StudentCount;
}

export interface StudentCount {
  studentGroup: number;
}
