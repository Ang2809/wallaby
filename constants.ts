
import { Worker, Task } from './types';
import { getCategoryAndPriority, isTaskFixed } from './utils';

export const WORKERS: Worker[] = [
  { id: 'samuel', name: 'Samuel', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Samuel&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'martin', name: 'Martín', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Martin&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'juanita', name: 'Juanita', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Juanita&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'tonita', name: 'Toñita', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Tonita&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'rubi', name: 'Rubí', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Rubi&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'adriana', name: 'Adriana', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Adriana&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'abigail', name: 'Abigail', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Abigail&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'elsa', name: 'Elsa', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Elsa&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'jenny', name: 'Jenny', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Jenny&backgroundColor=f1f5f9&textColor=475569' },
  { id: 'hazel', name: 'Hazel', role: 'Personal', isPresent: true, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Hazel&backgroundColor=f1f5f9&textColor=475569' },
];

const RAW_SCHEDULE: Record<string, string[]> = {
  "07:00": ["Barrer jardín", "Celular", "Celular", "Entrada", "Baños covid", "1º Primaria", "KI Salón", "Equipo", "-", "-"],
  "07:05": ["Barrer jardín", "Reja", "Áreas lona", "Entrada", "Baños covid", "1º Primaria", "KI Salón", "Equipo", "-", "-"],
  "07:10": ["Barrer jardín", "Reja", "Áreas lona", "Entrada", "Baños covid", "1º Primaria", "KI Salón", "Equipo", "-", "-"],
  "07:15": ["Barrer jardín", "Reja", "Áreas lona", "Recepción", "Baños covid", "1º Primaria", "KI Salón", "Equipo", "-", "-"],
  "07:20": ["Barrer jardín", "Reja", "Áreas lona", "Recepción", "Baños covid", "1º Primaria", "KI Salón", "Equipo", "-", "-"],
  "07:25": ["Barrer jardín", "Reja", "Áreas lona", "Recepción", "Baños covid", "1º Primaria", "KI Salón", "Equipo", "-", "-"],
  "07:30": ["Barrer jardín", "Bajar alumn", "Áreas lona", "Recepción", "2º Primaria", "1º Primaria", "KI Salón", "Bajar alumn", "Guardería", "-"],
  "07:35": ["Barrer jardín", "Bajar alumn", "Áreas lona", "Recepción", "2º Primaria", "1º Primaria", "KI Salón", "Bajar alumn", "Guardería", "-"],
  "07:40": ["Barrer jardín", "Bajar alumn", "Áreas lona", "Recepción", "2º Primaria", "1º Primaria", "Lunch Prim", "Bajar alumn", "Guardería", "-"],
  "07:45": ["Barrer jardín", "Bajar alumn", "Áreas lona", "Recepción", "2º Primaria", "Guardería", "Lunch Prim", "Arte", "Guardería", "-"],
  "07:50": ["Barrer jardín", "Bajar alumn", "Baños Lona", "Recepción", "2º Primaria", "Guardería", "Lunch Prim", "Arte", "Guardería", "-"],
  "07:55": ["Barrer jardín", "Bajar alumn", "Baños Lona", "Recepción", "2º Primaria", "Guardería", "Lunch Prim", "Arte", "Guardería", "-"],
  "08:00": ["Acuática", "Bajar alumn", "Baños Lona", "Vidrios", "Sombra Seb", "Guardería", "Lunch Prim", "Arte", "Guardería", "Bajar alumn"],
  "08:05": ["Acuática", "Bajar alumn", "Baños Lona", "Vidrios", "Sombra Seb", "Guardería", "Lunch Prim", "Arte", "Guardería", "Bajar alumn"],
  "08:10": ["Acuática", "Bajar alumn", "Juegos lona", "Vidrios", "Sombra Seb", "Guardería", "Lunch Prim", "Arte", "Guardería", "Bajar alumn"],
  "08:15": ["Acuática", "Bajar alumn", "Juegos lona", "Baño adulto", "Sombra Seb", "Guardería", "Lunch Prim", "Wally A", "Guardería", "Bajar alumn"],
  "08:20": ["Acuática", "Bajar alumn", "Juegos lona", "Baño adulto", "Sombra Seb", "Guardería", "Lunch Prim", "Wally A", "Guardería", "Bajar alumn"],
  "08:25": ["Acuática", "Bajar alumn", "Juegos lona", "Baño adulto", "Sombra Seb", "Guardería", "Lunch Prim", "Wally A", "Guardería", "Bajar alumn"],
  "08:30": ["Acuática", "Bajar alumn", "Baños", "Baño adulto", "Sombra Seb", "Bajar alumn", "Dirección", "Wally A", "Apoyo KII", "Bajar alumn"],
  "08:35": ["Acuática", "Bajar alumn", "Baños", "Bajar alumn", "Sombra Seb", "Bajar alumn", "Dirección", "Wally A", "Apoyo KII", "Bajar alumn"],
  "08:40": ["Acuática", "Bajar alumn", "Baños", "Bajar alumn", "Sombra Seb", "Bajar alumn", "Dirección", "Wally A", "Apoyo KII", "Bajar alumn"],
  "08:45": ["Acuática", "Bajar alumn", "Baños", "Bajar alumn", "Sombra Seb", "Bajar alumn", "Dirección", "Wally A", "Apoyo KII", "Bajar alumn"],
  "08:50": ["Acuática", "Bajar alumn", "Baños", "Bajar alumn", "Sombra Seb", "Bajar alumn", "Dirección", "Wally A", "Apoyo KII", "Bajar alumn"],
  "08:55": ["Acuática", "Bajar alumn", "Baños", "Bajar alumn", "Sombra Seb", "Bajar alumn", "Dirección", "Wally A", "Apoyo KII", "Bajar alumn"],
  "09:00": ["Oficinas", "Cerrar reja", "Baños", "Tiendita", "Sombra Seb", "Mesas Lunch", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "09:05": ["Oficinas", "Cerrar reja", "Baños", "Tiendita", "Sombra Seb", "Mesas Lunch", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "09:10": ["Oficinas", "Cerrar reja", "Baños", "Tiendita", "Sombra Seb", "Mesas Lunch", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "09:15": ["Oficinas", "Apoyo Juegos", "Baños", "Tiendita", "Sombra Seb", "Mesas Lunch", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "09:30": ["Oficinas", "Apoyo Juegos", "Baños", "Tiendita", "Sombra Seb", "Apoyo Salón", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "10:00": ["Oficinas", "Apoyo Juegos", "Baños", "Tiendita", "Sombra Seb", "Apoyo Salón", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "10:30": ["Oficinas", "Apoyo Juegos", "LUNCH", "Tiendita", "Sombra Seb", "Apoyo Salón", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "10:50": ["Oficinas", "LUNCH", "LUNCH", "Tiendita", "Sombra Emil", "Apoyo Salón", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "11:00": ["LUNCH", "LUNCH", "Baños", "LUNCH", "Sombra Emil", "LUNCH", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "11:30": ["Basureros", "Bancas", "Lunch Wally A", "Baby Care", "Sombra Emil", "Sombra Seb", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "12:00": ["Basureros", "Bancas", "Apoyo nado", "Tiendita", "Sombra Emil", "Sombra Seb", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "12:30": ["Garrafones", "Garrafones", "Baños", "Tiendita", "Sombra Emil", "Sombra Seb", "Baby Care", "Apoyo Salón", "Apoyo KII", "Wally A"],
  "13:00": ["Rampa", "Abrir reja", "Baños", "Tiendita", "Sombra Emil", "Sombra Seb", "Baby Care", "Guard Wally", "Guard KI", "Desinfectar"],
  "13:30": ["Rampa", "Abrir reja", "Baños", "Tiendita", "-", "Sombra Seb", "Música", "Guard Wally", "Guard KI", "Desinfectar"],
  "13:45": ["Rampa", "Abrir reja", "Patio Fut", "Tiendita", "-", "Sombra Seb", "Música", "Guard Wally", "Guard KI", "Guard KIII"],
  "14:00": ["Basura Wall", "Reja Río", "Baños", "Tiendita", "Cómputo", "4º Primaria", "Música", "Guard KI", "-", "Guard KIII"],
  "14:15": ["Basura Wall", "Reja Río", "Suplir Mart", "Tiendita", "Cómputo", "4º Primaria", "Area Covid", "Guard KI", "-", "Guard KIII"],
  "14:30": ["MATERIAL", "Reja Río", "MATERIAL", "Guardería", "Cómputo", "MATERIAL", "Area Covid", "Wally B", "-", "Guard Gral"],
  "14:40": ["MATERIAL", "Reja Río", "MATERIAL", "MATERIAL", "MATERIAL", "MATERIAL", "MATERIAL", "MATERIAL", "-", "Guard Gral"],
  "15:00": ["5º Primaria", "Rejillas", "6º Primaria", "Baby Care", "KII Salón", "SALIDA", "Pre-Primaria", "KIII Limp", "-", "-"],
  "15:30": ["5º Primaria", "Rejillas", "MATERIAL", "Baby Care", "Ciencias", "-", "Pre-Primaria", "KIII Limp", "-", "-"],
  "16:00": ["Mantenimient", "Cerrar reja", "SALIDA", "SALIDA", "SALIDA", "-", "SALIDA", "SALIDA", "-", "-"],
};

export const INITIAL_TASKS: Task[] = Object.entries(RAW_SCHEDULE).flatMap(([time, taskNames]) => {
  return taskNames.map((name, index): Task | null => {
    if (name === '-' || name === '') return null;
    const worker = WORKERS[index];
    const { category, priority } = getCategoryAndPriority(name);
    return {
      id: `t-${worker.id}-${time}`,
      name,
      startTime: time,
      endTime: time,
      priority,
      category,
      originalWorkerId: worker.id,
      assignedWorkerId: worker.id,
      isFixed: isTaskFixed(name)
    };
  }).filter((t): t is Task => t !== null);
});