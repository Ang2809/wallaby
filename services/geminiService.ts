
import { GoogleGenAI, Type } from "@google/genai";
import { Worker, Task, Priority } from "../types";

// Siempre usar process.env.API_KEY directamente para la inicialización
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const redistributeTasks = async (workers: Worker[], tasks: Task[], studentStatus?: { name: string, isPresent: boolean }[]): Promise<Task[]> => {
  const absentWorkers = workers.filter(w => !w.isPresent);
  const presentWorkers = workers.filter(w => w.isPresent);

  const studentContext = studentStatus 
    ? `ASISTENCIA DE ESTUDIANTES: ${studentStatus.map(s => `${s.name} está ${s.isPresent ? 'PRESENTE' : 'AUSENTE'}`).join(', ')}. 
       IMPORTANTE: Si un estudiante está AUSENTE, su tarea de "Sombra" asignada se convierte en "Tiempo Libre". 
       Un trabajador con "Tiempo Libre" es el CANDIDATO PRINCIPAL para encargarse de las tareas de los trabajadores que están ausentes. 
       Úsalos a ellos primero antes de pedir a otros trabajadores ocupados que dejen sus tareas.`
    : "";

  const prompt = `
    Agente de Gestión de Personal: Operaciones Escolares.
    
    ESCENARIO:
    Trabajadores Presentes: ${presentWorkers.map(w => w.name).join(', ')}
    Trabajadores Ausentes: ${absentWorkers.map(w => w.name).join(', ')}
    
    ${studentContext}
    
    OBJETIVO: Reasignar tareas de trabajadores AUSENTES a trabajadores PRESENTES.
    
    REGLA ESTRICTA DE NO REASIGNACIÓN (TAREAS FIJAS):
    - Cualquier tarea que contenga "LUNCH" (genérico) o "SALIDA" DEBE permanecer con su trabajador original.
    - EXCEPCIÓN: "Lunch Primaria" y "Mesas Lunch" NO son fijas. PUEDEN y DEBEN ser reasignadas si el trabajador original está ausente o para equilibrar la carga.
    - "Lunch Primaria" es una tarea de Apoyo (Prioridad Normal).
    - "Mesas Lunch" es una tarea de Limpieza (Prioridad Crítica).
    - Para otras tareas generales de Lunch/Salida: Si un trabajador está AUSENTE, esa tarea se queda sin asignar. Si está PRESENTE, la mantiene y no puede cubrir a otros durante ese tiempo.

    JERARQUÍA DE ASIGNACIÓN:
    1. Los trabajadores con "Tiempo Libre" (debido a la ausencia de un estudiante) DEBEN ser los primeros reasignados para cubrir a colegas ausentes (excluyendo espacios de Lunch/Salida).
    2. Si no hay trabajadores con "Tiempo Libre" disponibles, otros trabajadores pueden dejar tareas de prioridad "Baja" para cubrir tareas "Críticas" (excluyendo espacios de Lunch/Salida).
    3. Si nadie puede cubrirla, la tarea se queda sin asignar (assignedWorkerId = "").
    
    REGLAS DE PRIORIDAD:
    1. CRÍTICA (Limpieza, Sombra, Logística, Mesas Lunch): DEBE ser cubierta si es posible.
    2. NORMAL (Apoyo, Lunch Primaria): Se cubre si hay personal disponible.
    3. BAJA (Material): Puede ser descartada para cubrir prioridades más altas.
    
    Datos de entrada:
    Trabajadores: ${JSON.stringify(workers.map(w => ({ id: w.id, name: w.name, present: w.isPresent })))}
    Tareas: ${JSON.stringify(tasks.map(t => ({ 
      id: t.id, 
      name: t.name, 
      start: t.startTime, 
      orig: t.originalWorkerId, 
      priority: t.priority,
      category: t.category,
      isFreeTime: t.name.includes('Tiempo Libre'),
      isFixed: t.isFixed
    })))}

    Devuelve un array JSON de objetos { "id": string, "assignedWorkerId": string }.
    Para todas las tareas donde isFixed=true, el assignedWorkerId DEBE coincidir con originalWorkerId (o estar vacío si el trabajador está ausente).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              assignedWorkerId: { type: Type.STRING }
            },
            required: ["id", "assignedWorkerId"]
          }
        }
      }
    });

    const result = JSON.parse(response.text);
    return tasks.map(originalTask => {
      const updated = result.find((r: any) => r.id === originalTask.id);
      return {
        ...originalTask,
        assignedWorkerId: updated ? updated.assignedWorkerId : ""
      };
    });
  } catch (error) {
    console.error("La redistribución falló:", error);
    throw error;
  }
};