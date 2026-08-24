export type Role = 'Admin' | 'PM' | 'Coordinator';

export interface User {
  id: string;
  name: string;
  role: Role;
  avatarColor: string;
}

export type Priority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Project {
  id: string;
  name: string;
  description: string;
  coordinator: string;
  startDate: string;
  endDate: string;
  budget: number;
  location: string;
  status: 'planning' | 'active' | 'completed' | 'on-hold';
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  assignee: string;
  dueDate: string;
}

export type ViewKey =
  | 'auth'
  | 'projects'
  | 'tasks'
  | 'progress'
  | 'dashboard'
  | 'reports';
