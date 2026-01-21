
export enum Priority {
  CRITICAL = 'Crítica',
  NORMAL = 'Normal',
  LOW = 'Baja'
}

export type Category = 'Limpieza' | 'Apoyo' | 'Inclusión' | 'Logística' | 'Materiales' | 'Otros';

export interface Task {
  id: string;
  name: string;
  startTime: string; // HH:mm format
  endTime: string;
  priority: Priority;
  category: Category;
  originalWorkerId: string;
  assignedWorkerId: string;
  isCompleted?: boolean;
  isFixed?: boolean;
}

export interface Worker {
  id: string;
  name: string;
  role: string;
  isPresent: boolean;
  avatar: string;
}