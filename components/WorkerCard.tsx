
import React from 'react';
import { Worker } from '../types';

interface WorkerCardProps {
  worker: Worker;
  onTogglePresence: (id: string) => void;
  onEdit?: (worker: Worker) => void;
  isAdmin?: boolean;
}

export const WorkerCard: React.FC<WorkerCardProps> = ({ worker, onTogglePresence, onEdit, isAdmin }) => {
  return (
    <div className={`p-4 rounded-xl border transition-all duration-300 group ${
      worker.isPresent 
        ? 'bg-white border-slate-200 shadow-sm hover:border-emerald-300' 
        : 'bg-slate-100 border-slate-300 opacity-60'
    }`}>
      <div className="flex items-center gap-4">
        <div className="relative">
          <img 
            src={worker.avatar} 
            alt={worker.name} 
            className="w-10 h-10 rounded-full border border-slate-200 bg-white"
          />
          <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${worker.isPresent ? 'bg-green-500' : 'bg-rose-500'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-800 text-sm truncate">{worker.name}</h3>
            {isAdmin && onEdit && (
              <button 
                onClick={(e) => { e.stopPropagation(); onEdit(worker); }}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-600 transition-all"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
              </button>
            )}
          </div>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">{worker.role === 'Staff' ? 'Personal' : worker.role}</p>
        </div>
        <button
          onClick={() => onTogglePresence(worker.id)}
          className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
            worker.isPresent
              ? 'bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600'
              : 'bg-rose-100 text-rose-700 hover:bg-green-100 hover:text-green-700'
          }`}
        >
          {worker.isPresent ? 'Presente' : 'Ausente'}
        </button>
      </div>
    </div>
  );
};