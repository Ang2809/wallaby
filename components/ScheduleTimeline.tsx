
import React from 'react';
import { Task, Worker, Priority, Category } from '../types';

interface ScheduleTimelineProps {
  tasks: Task[];
  workers: Worker[];
  onEditTask?: (task: Task) => void;
}

const CATEGORY_STYLES: Record<Category, string> = {
  Limpieza: 'bg-green-50 border-green-200 text-green-700',
  Apoyo: 'bg-yellow-50 border-yellow-200 text-yellow-700',
  Inclusión: 'bg-purple-50 border-purple-200 text-purple-700',
  Logística: 'bg-red-50 border-red-200 text-red-700',
  Materiales: 'bg-amber-100 border-amber-300 text-amber-800',
  Otros: 'bg-slate-50 border-slate-200 text-slate-600',
};

const CATEGORY_BADGES: Record<Category, string> = {
  Limpieza: 'bg-green-500',
  Apoyo: 'bg-yellow-500',
  Inclusión: 'bg-purple-500',
  Logística: 'bg-red-500',
  Materiales: 'bg-amber-700',
  Otros: 'bg-slate-400',
};

export const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({ tasks, workers, onEditTask }) => {
  const timeSlots = Array.from(new Set(tasks.map(t => t.startTime))).sort();

  return (
    <div className="overflow-auto max-h-[70vh] bg-white rounded-2xl border border-slate-200 shadow-sm relative custom-scrollbar">
      <table className="w-full border-separate border-spacing-0">
        <thead className="sticky top-0 z-20">
          <tr className="bg-slate-50">
            <th className="p-4 text-left text-xs font-bold text-slate-500 sticky left-0 bg-slate-50 z-30 w-40 border-b border-r border-slate-200">
              Personal
            </th>
            {timeSlots.map(time => (
              <th key={time} className="p-3 text-center text-[10px] font-bold text-slate-500 min-w-[140px] border-b border-slate-200 bg-slate-50">
                {time}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {workers.map(worker => (
            <tr key={worker.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="p-3 sticky left-0 bg-white z-10 border-r border-b border-slate-100 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 shrink-0 rounded-full ${worker.isPresent ? 'bg-green-500' : 'bg-red-500'}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 leading-tight truncate">{worker.name}</p>
                    {!worker.isPresent && (
                      <span className="text-[9px] text-red-500 font-black uppercase tracking-tighter">Ausente</span>
                    )}
                  </div>
                </div>
              </td>
              {timeSlots.map(time => {
                const task = tasks.find(t => t.assignedWorkerId === worker.id && t.startTime === time);
                const isReassigned = task && task.originalWorkerId !== task.assignedWorkerId;
                const isFreeTime = task && task.name.includes('Tiempo Libre');
                const isFixed = task && task.isFixed;

                return (
                  <td key={time} className="p-1 border-b border-r border-slate-50 align-top">
                    {task ? (
                      <div 
                        onClick={() => onEditTask?.(task)}
                        className={`p-2 rounded-lg border-l-4 h-full flex flex-col justify-between transition-all cursor-pointer group hover:scale-[1.02] active:scale-95 ${
                        task.isCompleted ? 'bg-slate-100 border-slate-300 opacity-60' : 
                        isFreeTime ? 'bg-sky-50 border-sky-300 text-sky-700' :
                        isFixed ? 'bg-slate-50 border-slate-400' :
                        CATEGORY_STYLES[task.category]
                      } ${isReassigned ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}`}>
                        <div className="flex items-center justify-between mb-1 gap-1">
                          <div className="flex items-center gap-1">
                            <span className={`text-[8px] px-1 py-0.5 rounded text-white font-black uppercase shrink-0 ${
                              task.isCompleted ? 'bg-slate-400' : 
                              isFreeTime ? 'bg-sky-500' :
                              isFixed ? 'bg-slate-600' :
                              CATEGORY_BADGES[task.category]
                            }`}>
                              {task.isCompleted ? 'LISTO' : isFreeTime ? 'LIBRE' : isFixed ? 'FIJO' : task.category}
                            </span>
                            {isFixed && (
                              <svg className="w-2.5 h-2.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                            )}
                          </div>
                          {isReassigned && !task.isCompleted && (
                            <span className="text-[8px] text-indigo-700 font-black bg-indigo-100 px-1 rounded">REASIG</span>
                          )}
                          {task.isCompleted && (
                            <svg className="w-3 h-3 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                               <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                            </svg>
                          )}
                        </div>
                        <p className={`text-[11px] font-bold leading-tight break-words ${task.isCompleted ? 'line-through text-slate-400' : ''} ${isFreeTime ? 'italic' : ''}`} title={task.name}>{task.name}</p>
                      </div>
                    ) : (
                      <div className="h-full min-h-[50px] flex items-center justify-center opacity-20">
                        <span className="text-[9px] text-slate-300">-</span>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};