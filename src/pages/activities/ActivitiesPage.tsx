import React, { useState, useMemo, useEffect } from 'react';
import { useActivitiesStore } from '../../stores/activitiesStore';
import { useTasksStore, type Task } from '../../stores/tasksStore';
import { ActivityTimeline } from '../../components/activities/ActivityTimeline';
import { LogActivityDrawer } from '../../components/activities/LogActivityDrawer';
import { TaskDrawer } from '../../components/activities/TaskDrawer';
import { Button } from '../../components/ui/Button';
import {
  Activity,
  CheckSquare,
  Plus,
  Calendar,
  AlertCircle,
  User,
  Building2,
  Layers,
  Target,
  Edit,
  Trash2,
  Filter,
  Search,
  CheckCircle2,
} from 'lucide-react';

export const ActivitiesPage: React.FC = () => {
  const { fetchActivities, addActivity } = useActivitiesStore();
  const { tasks, fetchTasks, addTask, updateTask, deleteTask, toggleTaskStatus } = useTasksStore();

  useEffect(() => {
    fetchActivities();
    fetchTasks();
  }, []);

  const [activeTab, setActiveTab] = useState<'timeline' | 'tasks'>('timeline');
  const [isLogDrawerOpen, setIsLogDrawerOpen] = useState(false);
  const [isTaskDrawerOpen, setIsTaskDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskSearch, setTaskSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const todayDateStr = new Date().toISOString().split('T')[0];

  const filteredTasks = useMemo(() => {
    if (!Array.isArray(tasks)) return [];
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
        (task.linkedName?.toLowerCase().includes(taskSearch.toLowerCase()) || false);
      const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'ALL' || task.assignedTo === assigneeFilter;
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'completed' && task.status === 'completed') ||
        (statusFilter === 'pending' && task.status === 'pending');
      return matchesSearch && matchesPriority && matchesAssignee && matchesStatus;
    });
  }, [tasks, taskSearch, priorityFilter, assigneeFilter, statusFilter]);

  const groupedTasks = useMemo(() => {
    const today = new Date(todayDateStr);
    const groups = {
      overdue: [] as Task[],
      today: [] as Task[],
      thisWeek: [] as Task[],
      later: [] as Task[],
    };

    filteredTasks.forEach((task) => {
      const taskDate = new Date(task.dueDate);
      const isPending = task.status === 'pending' || task.status === 'in_progress';

      if (task.dueDate < todayDateStr && isPending) {
        groups.overdue.push(task);
      } else if (task.dueDate === todayDateStr) {
        groups.today.push(task);
      } else {
        const diffTime = taskDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 0 && diffDays <= 7) {
          groups.thisWeek.push(task);
        } else {
          groups.later.push(task);
        }
      }
    });

    Object.keys(groups).forEach((key) => {
      groups[key as keyof typeof groups].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    });

    return groups;
  }, [filteredTasks, todayDateStr]);

  const handleOpenTaskCreate = () => {
    setEditingTask(null);
    setIsTaskDrawerOpen(true);
  };

  const handleOpenTaskEdit = (task: Task) => {
    setEditingTask(task);
    setIsTaskDrawerOpen(true);
  };

  const handleTaskSubmit = (
    data: Omit<Task, 'id' | 'createdAt' | 'status'> & { status?: string }
  ) => {
    const taskData = data as Omit<Task, 'id' | 'createdAt' | 'status'> & { status?: Task['status'] };
    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }
    setIsTaskDrawerOpen(false);
  };

  const handleTaskDelete = (id: string) => {
    deleteTask(id);
    setIsTaskDrawerOpen(false);
  };

  const getPriorityStyle = (priority: Task['priority']) => {
    switch (priority) {
      case 'high': return 'bg-red-50 text-red-700 border-red-100 font-bold';
      case 'medium': return 'bg-amber-50 text-amber-700 border-amber-100 font-bold';
      case 'low': return 'bg-blue-50 text-blue-700 border-blue-100 font-bold';
      default: return 'bg-stone-50 text-stone-700 border-stone-100 font-bold';
    }
  };

  const getLinkedIcon = (type: Task['linkedType']) => {
    switch (type) {
      case 'Contact': return User;
      case 'Account': return Building2;
      case 'Deal': return Layers;
      case 'Lead': return Target;
      default: return null;
    }
  };

  const formatTaskDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isCompleted = (task: Task) =>
    task.status === 'completed' || task.status === 'cancelled';

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-orange-600" />
            Activities & Tasks
          </h2>
          <p className="text-sm text-stone-500">
            Log call/email details, review interaction history, and organize upcoming follow-up to-do items.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'timeline' ? (
            <Button variant="primary" onClick={() => setIsLogDrawerOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
              Log Activity
            </Button>
          ) : (
            <Button variant="primary" onClick={handleOpenTaskCreate} leftIcon={<Plus className="w-4 h-4" />}>
              Add Task
            </Button>
          )}
        </div>
      </div>

      <div className="border-b border-stone-200 flex gap-4 select-none">
        <button
          onClick={() => setActiveTab('timeline')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer focus:outline-none flex items-center gap-2 ${
            activeTab === 'timeline' ? 'border-orange-600 text-orange-600' : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          Activity Timeline Feed
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer focus:outline-none flex items-center gap-2 ${
            activeTab === 'tasks' ? 'border-orange-600 text-orange-600' : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          Tasks Manager
        </button>
      </div>

      {activeTab === 'timeline' ? (
        <ActivityTimeline onLogClick={() => setIsLogDrawerOpen(true)} />
      ) : (
        <div className="space-y-5">
          <div className="bg-white border border-stone-200 rounded-card p-4 shadow-sm select-none">
            <div className="flex items-center gap-2 mb-3 border-b border-stone-100 pb-2">
              <Filter className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-stone-700 uppercase tracking-wide">Filter Task Items</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 items-end">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Search Tasks</span>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search task or related name..."
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 pl-9 pr-3 py-1.5 rounded-btn text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors h-8"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Task Priority</span>
                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8">
                  <option value="ALL">All Priorities</option>
                  <option value="high">🔴 High Priority</option>
                  <option value="medium">🟡 Medium Priority</option>
                  <option value="low">🔵 Low Priority</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Assigned Owner</span>
                <select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)} className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8">
                  <option value="ALL">All Owners</option>
                  <option value="Jane Doe">Jane Doe</option>
                  <option value="John Smith">John Smith</option>
                  <option value="Sarah Connor">Sarah Connor</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Task Status</span>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8">
                  <option value="ALL">All Statuses</option>
                  <option value="pending">⏳ Pending Tasks</option>
                  <option value="completed">✅ Completed Tasks</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {Object.entries(groupedTasks).map(([groupKey, taskList]) => {
              if (taskList.length === 0) return null;
              const groupTitles = {
                overdue: { label: 'Overdue Pending Tasks', color: 'text-red-600 bg-red-50 border-red-100' },
                today: { label: 'Due Today', color: 'text-orange-600 bg-orange-50 border-orange-100' },
                thisWeek: { label: 'Due This Week', color: 'text-stone-700 bg-stone-100 border-stone-200' },
                later: { label: 'Due Later / Completed', color: 'text-stone-500 bg-stone-50 border-stone-200/50' },
              };
              const groupConfig = groupTitles[groupKey as keyof typeof groupTitles];
              return (
                <div key={groupKey} className="bg-white border border-stone-200 rounded-card shadow-sm overflow-hidden select-none">
                  <div className={`px-5 py-3 border-b border-stone-200 flex items-center justify-between ${groupConfig.color}`}>
                    <span className="text-xs font-bold uppercase tracking-wider font-heading">{groupConfig.label}</span>
                    <span className="text-[10px] font-bold bg-white border px-2 py-0.5 rounded-full shadow-sm text-stone-600">{taskList.length}</span>
                  </div>
                  <div className="divide-y divide-stone-100">
                    {taskList.map((task) => {
                      const LinkedIconComponent = getLinkedIcon(task.linkedType);
                      const isOverdueAndPending = task.dueDate < todayDateStr && task.status === 'pending';
                      const completed = isCompleted(task);
                      return (
                        <div key={task.id} className={`p-4 flex items-start sm:items-center justify-between gap-4 group transition-colors ${completed ? 'bg-stone-50/30' : 'hover:bg-stone-50/50'}`}>
                          <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            <button onClick={() => toggleTaskStatus(task.id)} className="mt-0.5 sm:mt-0 flex-shrink-0 cursor-pointer focus:outline-none">
                              <CheckCircle2 className={`w-5 h-5 transition-colors ${completed ? 'text-green-600 fill-green-50' : 'text-stone-300 hover:text-stone-500'}`} />
                            </button>
                            <div className="min-w-0 text-left">
                              <p className={`text-sm font-medium leading-snug break-words ${completed ? 'line-through text-stone-400 font-normal' : 'text-stone-900 font-semibold'}`}>
                                {task.title}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[10px] text-stone-500 font-medium">
                                <span className={`px-2 py-0.5 border rounded text-[9px] ${getPriorityStyle(task.priority)}`}>
                                  {task.priority?.charAt(0).toUpperCase() + task.priority?.slice(1)} Priority
                                </span>
                                <div className={`flex items-center gap-1 font-semibold ${isOverdueAndPending ? 'text-red-600' : 'text-stone-500'}`}>
                                  {isOverdueAndPending ? <AlertCircle className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5 text-stone-400" />}
                                  <span>Due: {formatTaskDate(task.dueDate)}</span>
                                  {isOverdueAndPending && <span className="font-bold">(OVERDUE)</span>}
                                </div>
                                {task.linkedType !== 'None' && task.linkedName && LinkedIconComponent && (
                                  <div className="flex items-center gap-1 bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded border border-stone-200/50">
                                    <LinkedIconComponent className="w-3.5 h-3.5 text-stone-400" />
                                    <span>{task.linkedName}</span>
                                  </div>
                                )}
                                <span className="text-stone-400">Owner: <span className="text-stone-700 font-semibold">{task.assignedTo}</span></span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleOpenTaskEdit(task)} className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-700 transition-colors cursor-pointer">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleTaskDelete(task.id)} className="p-1 hover:bg-red-50 rounded text-stone-400 hover:text-red-600 transition-colors cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {filteredTasks.length === 0 && (
              <div className="bg-white border border-stone-200 rounded-card p-12 text-center text-stone-400 select-none shadow-sm">
                <CheckSquare className="w-12 h-12 text-stone-300 stroke-[1.5] mx-auto mb-3" />
                <h3 className="font-heading font-bold text-stone-800 text-base">No Matching Tasks</h3>
                <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">Try adjusting filters, clearing your text searches, or add a brand new task.</p>
                <Button variant="primary" size="sm" className="mt-4" onClick={handleOpenTaskCreate}>Create New Task</Button>
              </div>
            )}
          </div>
        </div>
      )}

      <LogActivityDrawer
        isOpen={isLogDrawerOpen}
        onClose={() => setIsLogDrawerOpen(false)}
        onSubmit={addActivity}
      />

      <TaskDrawer
        isOpen={isTaskDrawerOpen}
        onClose={() => setIsTaskDrawerOpen(false)}
        task={editingTask}
        onSubmit={handleTaskSubmit}
        onDelete={handleTaskDelete}
      />
    </div>
  );
};

export default ActivitiesPage;