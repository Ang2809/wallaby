
import React, { useState, useMemo, useEffect } from 'react';
import { WORKERS, INITIAL_TASKS } from './constants';
import { Worker, Task, Category, Priority } from './types';
import { WorkerCard } from './components/WorkerCard';
import { ScheduleTimeline } from './components/ScheduleTimeline';
import { redistributeTasks } from './services/geminiService';
import { getCategoryAndPriority, isTaskFixed } from './utils';

const CATEGORY_BADGES: Record<Category, string> = {
  Limpieza: 'bg-green-500',
  Apoyo: 'bg-yellow-500',
  Inclusión: 'bg-purple-500',
  Logística: 'bg-red-500',
  Materiales: 'bg-amber-700',
  Otros: 'bg-slate-400',
};

const CATEGORIES: Category[] = ['Limpieza', 'Apoyo', 'Inclusión', 'Logística', 'Materiales', 'Otros'];

type AuthUser = {
  role: 'admin' | 'worker';
  workerId?: string;
};

// Storage keys
const STORAGE_KEYS = {
  TASKS: 'wallaby_tasks_v1',
  WORKERS: 'wallaby_workers_v1',
  STUDENTS: 'wallaby_students_v1',
};

const App: React.FC = () => {
  // Initialize state from localStorage or defaults
  const [workers, setWorkers] = useState<Worker[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.WORKERS);
    return saved ? JSON.parse(saved) : WORKERS;
  });
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : INITIAL_TASKS.map(t => ({ ...t, isCompleted: false }));
  });
  
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    return saved ? JSON.parse(saved) : [
      { id: 'seb', name: 'Sebastián', isPresent: true },
      { id: 'emi', name: 'Emilio', isPresent: true }
    ];
  });

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [loginForm, setLoginForm] = useState({ role: 'worker', workerId: WORKERS[0].id, password: '' });

  // Admin View state
  const [adminViewMode, setAdminViewMode] = useState<'admin' | 'worker'>('admin');
  const [adminSelectedWorkerId, setAdminSelectedWorkerId] = useState<string>(WORKERS[0].id);

  // Modal states
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [staffFormData, setStaffFormData] = useState({ name: '', role: 'Personal' });
  const [taskFormData, setTaskFormData] = useState({ name: '', time: '09:00', workerId: WORKERS[0].id, category: 'Otros' as Category });

  // Persistence Effect: Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    localStorage.setItem(STORAGE_KEYS.WORKERS, JSON.stringify(workers));
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }, [tasks, workers, students]);

  const processedTasks = useMemo(() => {
    const isSebAbsent = !students.find(s => s.id === 'seb')?.isPresent;
    const isEmiAbsent = !students.find(s => s.id === 'emi')?.isPresent;

    return tasks.map(t => {
      const lowerName = t.name.toLowerCase();
      // Only replace with Free Time if it's currently assigned as a Sombra task
      if (lowerName.includes('sombra seb') && isSebAbsent) {
        return { ...t, name: '☕ Tiempo Libre (Seb Ausente)', category: 'Otros' as Category, priority: Priority.LOW };
      }
      if (lowerName.includes('sombra emil') && isEmiAbsent) {
        return { ...t, name: '☕ Tiempo Libre (Emil Ausente)', category: 'Otros' as Category, priority: Priority.LOW };
      }
      return t;
    });
  }, [tasks, students]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginForm.role === 'admin') {
        if (loginForm.password === 'wallaby21') {
            setCurrentUser({ role: 'admin' });
        } else {
            alert("Contraseña de Administrador inválida");
        }
    } else if (loginForm.role === 'worker') {
      setCurrentUser({ role: 'worker', workerId: loginForm.workerId });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginForm({ ...loginForm, password: '' });
  };

  const handleTogglePresence = (workerId: string) => {
    setWorkers(prev => prev.map(w => 
      w.id === workerId ? { ...w, isPresent: !w.isPresent } : w
    ));
  };

  const handleToggleStudentPresence = (studentId: string) => {
    setStudents(prev => prev.map(s => 
      s.id === studentId ? { ...s, isPresent: !s.isPresent } : s
    ));
  };

  const handleToggleComplete = (taskId: string) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
    ));
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    setError(null);
    try {
      const updatedAssignments = await redistributeTasks(workers, processedTasks, students);
      setTasks(prev => prev.map(t => {
        const assignment = updatedAssignments.find(ua => ua.id === t.id);
        return { ...t, assignedWorkerId: assignment ? assignment.assignedWorkerId : "" };
      }));
    } catch (err) {
      setError("Error redistribuyendo tareas.");
      alert("La redistribución falló. Por favor revisa tu conexión.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const resetSchedule = () => {
    if (window.confirm("Esto borrará permanentemente tus cambios y reseteará los valores por defecto. ¿Continuar?")) {
        localStorage.removeItem(STORAGE_KEYS.TASKS);
        localStorage.removeItem(STORAGE_KEYS.WORKERS);
        localStorage.removeItem(STORAGE_KEYS.STUDENTS);
        
        setTasks(INITIAL_TASKS.map(t => ({ ...t, isCompleted: false })));
        setWorkers(WORKERS);
        setStudents([
            { id: 'seb', name: 'Sebastián', isPresent: true },
            { id: 'emi', name: 'Emilio', isPresent: true }
        ]);
    }
  };

  const handleAddOrEditStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingWorker) {
      setWorkers(prev => prev.map(w => w.id === editingWorker.id ? { ...w, name: staffFormData.name, role: staffFormData.role } : w));
    } else {
      const newId = staffFormData.name.toLowerCase().replace(/\s/g, '-');
      setWorkers(prev => [...prev, { id: newId, name: staffFormData.name, role: staffFormData.role, isPresent: true, avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${staffFormData.name}` }]);
    }
    setIsStaffModalOpen(false);
  };

  const handleOpenTaskEditor = (task: Task) => {
    if (currentUser?.role !== 'admin') return;
    setEditingTask(task);
    setTaskFormData({
      name: task.name,
      time: task.startTime,
      workerId: task.assignedWorkerId,
      category: task.category
    });
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, name: taskFormData.name, startTime: taskFormData.time, category: taskFormData.category, assignedWorkerId: taskFormData.workerId, isFixed: isTaskFixed(taskFormData.name) } : t));
    } else {
      const { priority } = getCategoryAndPriority(taskFormData.name);
      setTasks(prev => [...prev, { id: `t-man-${Date.now()}`, name: taskFormData.name, startTime: taskFormData.time, endTime: taskFormData.time, category: taskFormData.category, priority, originalWorkerId: taskFormData.workerId, assignedWorkerId: taskFormData.workerId, isCompleted: false, isFixed: isTaskFixed(taskFormData.name) }]);
    }
    setIsTaskModalOpen(false);
  };

  const activeWorkerId = currentUser?.role === 'worker' ? currentUser.workerId : adminSelectedWorkerId;
  const activeWorkerTasks = useMemo(() => {
    return processedTasks.filter(t => t.assignedWorkerId === activeWorkerId).sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [processedTasks, activeWorkerId]);

  const activeWorker = workers.find(w => w.id === activeWorkerId);
  const stats = useMemo(() => {
    const relevantTasks = processedTasks.filter(t => t.assignedWorkerId === activeWorkerId);
    return {
      total: relevantTasks.length,
      completed: relevantTasks.filter(t => t.isCompleted).length
    };
  }, [processedTasks, activeWorkerId]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-200">
          <div className="text-center mb-8">
            <div className="bg-emerald-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-200">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <h1 className="text-2xl font-black text-slate-900">Wallaby Scheduler</h1>
            <p className="text-sm text-slate-500 font-medium">Por favor inicia sesión para continuar</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tipo de Acceso</label>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setLoginForm({ ...loginForm, role: 'worker' })} className={`py-3 rounded-xl border text-sm font-bold transition-all ${loginForm.role === 'worker' ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Personal</button>
                <button type="button" onClick={() => setLoginForm({ ...loginForm, role: 'admin' })} className={`py-3 rounded-xl border text-sm font-bold transition-all ${loginForm.role === 'admin' ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Administrador</button>
              </div>
            </div>
            {loginForm.role === 'worker' ? (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Selecciona tu Nombre</label>
                <select value={loginForm.workerId} onChange={e => setLoginForm({ ...loginForm, workerId: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700">
                  {workers.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Contraseña Maestra</label>
                <input type="password" required value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Código wallaby" />
              </div>
            )}
            <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98]">Entrar al Panel</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight leading-none">Wallaby Scheduler</h1>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">{currentUser.role === 'admin' ? 'Control de Admin' : 'Portal de Personal'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {currentUser.role === 'admin' && (
              <nav className="bg-slate-100 p-1 rounded-xl flex">
                <button onClick={() => setAdminViewMode('admin')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${adminViewMode === 'admin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>MATRIZ</button>
                <button onClick={() => setAdminViewMode('worker')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${adminViewMode === 'worker' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>VER COMO...</button>
              </nav>
            )}

            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
               <div className="text-right hidden sm:block">
                 <p className="text-xs font-black text-slate-800 leading-none">{currentUser.role === 'admin' ? 'Administrador' : activeWorker?.name}</p>
                 <button onClick={handleLogout} className="text-[10px] font-black text-rose-500 uppercase hover:underline">Salir</button>
               </div>
               <img src={activeWorker?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=Admin'} className="w-8 h-8 rounded-full border border-slate-200" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-6 pt-8">
        {(currentUser.role === 'admin' && adminViewMode === 'admin') ? (
          <div className="grid lg:grid-cols-5 gap-8">
            <section className="lg:col-span-1 space-y-8">
              <div>
                <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Personal y Alumnos</h2>
                <div className="space-y-2">
                  {workers.map(w => <WorkerCard key={w.id} worker={w} onTogglePresence={handleTogglePresence} isAdmin={true} onEdit={(w) => { setEditingWorker(w); setStaffFormData({ name: w.name, role: w.role }); setIsStaffModalOpen(true); }} />)}
                  <div className="h-px bg-slate-200 my-4" />
                  {students.map(s => (
                    <div key={s.id} className={`p-3 rounded-xl border flex items-center justify-between ${s.isPresent ? 'bg-white' : 'bg-rose-50 border-rose-200'}`}>
                      <span className="text-sm font-bold text-slate-700">{s.name}</span>
                      <button onClick={() => handleToggleStudentPresence(s.id)} className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg ${s.isPresent ? 'bg-slate-100 text-slate-500' : 'bg-rose-100 text-rose-600'}`}>{s.isPresent ? 'Presente' : 'Ausente'}</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                  <button onClick={handleOptimize} disabled={isOptimizing} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-black text-xs uppercase shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95">{isOptimizing ? 'Optimizando...' : 'Re-Equilibrio IA'}</button>
                  <button onClick={resetSchedule} className="w-full py-2 text-slate-400 font-bold text-[10px] hover:text-slate-600 uppercase">Reiniciar Sistema</button>
              </div>
            </section>
            <section className="lg:col-span-4">
               <div className="flex justify-between items-center mb-4">
                 <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">Matriz de Operaciones</h2>
                 <button onClick={() => { setEditingTask(null); setTaskFormData({ name: '', time: '09:00', workerId: workers[0].id, category: 'Otros' as Category }); setIsTaskModalOpen(true); }} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-black text-slate-600 hover:text-indigo-600">AGREGAR TAREA</button>
               </div>
               <ScheduleTimeline tasks={processedTasks} workers={workers} onEditTask={handleOpenTaskEditor} />
            </section>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Mi Horario</h2>
                <p className="text-sm text-slate-500">Bienvenido de nuevo, {activeWorker?.name}</p>
              </div>
              {currentUser.role === 'admin' && (
                <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-slate-400 uppercase mb-1">Previsualizando Personal:</span>
                    <select value={adminSelectedWorkerId} onChange={e => setAdminSelectedWorkerId(e.target.value)} className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold shadow-sm outline-none focus:ring-2 focus:ring-indigo-500">
                    {workers.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                    </select>
                </div>
              )}
            </div>
            
            {activeWorkerTasks.length > 0 ? (
                <div className="space-y-4">
                {activeWorkerTasks.map(task => {
                    const isReassigned = task.originalWorkerId !== task.assignedWorkerId;
                    const isFixed = task.isFixed;
                    return (
                    <div key={task.id} className={`p-5 rounded-2xl border bg-white shadow-sm flex items-center justify-between transition-all ${task.isCompleted ? 'opacity-50 grayscale' : 'hover:border-emerald-300'}`}>
                        <div className="flex items-center gap-6">
                        <div className="text-center w-12">
                            <p className="text-[9px] font-black text-slate-400 uppercase">Hora</p>
                            <p className="text-lg font-black text-slate-700">{task.startTime}</p>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[8px] px-2 py-0.5 rounded text-white font-black uppercase ${isFixed ? 'bg-slate-600' : CATEGORY_BADGES[task.category]}`}>{task.category}</span>
                            {isReassigned && <span className="text-[8px] text-indigo-700 font-black bg-indigo-100 px-2 py-0.5 rounded">REASIGNADO</span>}
                            </div>
                            <h3 className={`text-lg font-black leading-none ${task.isCompleted ? 'line-through' : 'text-slate-800'}`}>{task.name}</h3>
                        </div>
                        </div>
                        <button onClick={() => handleToggleComplete(task.id)} className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all ${task.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-100 text-slate-300'}`}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                        </button>
                    </div>
                    );
                })}
                </div>
            ) : (
                <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl">
                    <p className="text-slate-400 font-bold uppercase text-sm tracking-widest">No tienes tareas asignadas por ahora</p>
                </div>
            )}
          </div>
        )}
      </main>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-12 z-50 border border-white/10">
        <div className="text-center">
          <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Eficiencia</p>
          <p className="text-lg font-black text-emerald-400">{Math.round((stats.completed / (stats.total || 1)) * 100)}%</p>
        </div>
        <div className="text-center border-l border-white/10 pl-12">
          <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Tareas Activas</p>
          <p className="text-lg font-black">{stats.total}</p>
        </div>
      </div>

      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h2 className="text-2xl font-black text-slate-900 mb-6">{editingTask ? 'Editar Tarea' : 'Nueva Tarea'}</h2>
            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Descripción</label>
                <input type="text" required value={taskFormData.name} onChange={e => setTaskFormData({...taskFormData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nombre de la tarea" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Categoría</label>
                <select value={taskFormData.category} onChange={e => setTaskFormData({...taskFormData, category: e.target.value as Category})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500">
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Horario</label>
                  <input type="time" required value={taskFormData.time} onChange={e => setTaskFormData({...taskFormData, time: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Personal</label>
                  <select value={taskFormData.workerId} onChange={e => setTaskFormData({...taskFormData, workerId: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500">
                    {workers.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsTaskModalOpen(false)} className="flex-1 py-3 text-slate-500 font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isStaffModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h2 className="text-2xl font-black text-slate-900 mb-6">{editingWorker ? 'Editar Personal' : 'Agregar Personal'}</h2>
            <form onSubmit={handleAddOrEditStaff} className="space-y-4">
              <input type="text" required value={staffFormData.name} onChange={e => setStaffFormData({...staffFormData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nombre Completo" />
              <input type="text" required value={staffFormData.role} onChange={e => setStaffFormData({...staffFormData, role: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Rol (ej. Staff)" />
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsStaffModalOpen(false)} className="flex-1 py-3 text-slate-500 font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors">Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;