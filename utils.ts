
import { Priority, Category } from './types';

export const isTaskFixed = (name: string): boolean => {
  const n = name.toLowerCase();
  // "Lunch Primaria" and "Mesas Lunch" are NOT fixed.
  if (n.includes('lunch prim') || n.includes('mesas lunch')) {
    return false;
  }
  return n.includes('lunch') || n.includes('salida');
};

export const getCategoryAndPriority = (name: string): { category: Category; priority: Priority } => {
  const n = name.toLowerCase();
  
  // Specific exceptions first
  if (n.includes('mesas lunch')) {
    return { category: 'Limpieza', priority: Priority.CRITICAL };
  }
  
  if (n.includes('lunch prim')) {
    return { category: 'Apoyo', priority: Priority.NORMAL };
  }

  // Requested Cleaning Tasks
  if (
    n.includes('areas lona') || 
    n.includes('recepcion') || 
    n.includes('juegos lona') || 
    n.includes('baño adulto') || 
    n.includes('tiendita') || 
    n.includes('computo') || 
    n.includes('area covid') || 
    n.includes('kiii limp')
  ) {
    return { category: 'Limpieza', priority: Priority.CRITICAL };
  }

  // Requested Support Tasks
  if (
    n.includes('ki salon') || 
    n.includes('apoyo nado') || 
    n.includes('guard ki') || 
    n.includes('guard kii')
  ) {
    return { category: 'Apoyo', priority: Priority.NORMAL };
  }

  if (n.includes('sombra') || n.includes('sebastián') || n.includes('emilio')) {
    return { category: 'Inclusión', priority: Priority.CRITICAL };
  }
  
  if (n.includes('barrer') || n.includes('regar') || n.includes('lavar') || n.includes('baños') || n.includes('vidrios') || n.includes('trapear') || n.includes('rampa') || n.includes('jardín') || n.includes('acuática') || n.includes('aseo') || n.includes('desinfectar') || n.includes('basura') || n.includes('oficinas') || n.includes('rejillas') || n.includes('mantenimient')) {
    return { category: 'Limpieza', priority: Priority.CRITICAL };
  }

  if (n.includes('entrada') || n.includes('salida') || n.includes('lunch') || n.includes('reja') || n.includes('puerta') || n.includes('celular') || n.includes('bajar alumn') || n.includes('coches')) {
    return { category: 'Logística', priority: Priority.CRITICAL };
  }

  if (n.includes('guardería') || n.includes('baby care') || n.includes('k1') || n.includes('k2') || n.includes('k3') || n.includes('pre-escolar') || n.includes('maternal') || n.includes('niños') || n.includes('alumnos') || n.includes('apoyo salón') || n.includes('miss') || n.includes('música') || n.includes('arte') || n.includes('primaria') || n.includes('dirección') || n.includes('wally')) {
    return { category: 'Apoyo', priority: Priority.NORMAL };
  }

  if (n.includes('material')) {
    return { category: 'Materiales', priority: Priority.LOW };
  }

  return { category: 'Otros', priority: Priority.LOW };
};