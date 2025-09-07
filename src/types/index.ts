export interface Student {
  id: number;
  name: string;
  email: string;
  mobile?: string;
}

export interface Faculty {
  id: number;
  name: string;
  email: string;
}

export interface Department {
  id: number;
  name: string;
}

export interface Course {
  id: number;
  name: string;
  department_id: number;
}

export interface Exam {
  id: number;
  name: string;
  course_id: number;
  date: string;
}

export interface Result {
  id: number;
  student_id: number;
  exam_id: number;
  marks: number;
}
