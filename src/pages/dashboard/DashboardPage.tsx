import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { 
  ResponsiveContainer, 
  BarChart, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Bar, 
  CartesianGrid 
} from 'recharts';
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  Ticket, 
  Calendar, 
  CheckSquare, 
  Clock, 
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Phone,
  Mail,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';

export const DashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // --- API Queries with auto-refresh ---
  const { data: statsResponse, isLoading: isLoadingStats, isError: isStatsError, refetch: refetchStats } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/stats');
      return res.data;
    },
    refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
    refetchOnWindowFocus: true,
  });

  const { data: activitiesResponse, refetch: refetchActivities } = useQuery({
    queryKey: ['dashboardActivities'],
    queryFn: async () => {
      const res = await api.get('/api/activities', { params: { limit: 5 } });
      return res.data;
    },
    refetchInterval: 5 * 60 * 1000,
  });

  const { data: tasksResponse, refetch: refetchTasks } = useQuery({
    queryKey: ['dashboardTasks'],
    queryFn: async () => {
      const res = await api.get('/api/tasks', { params: { limit: 5 } });
      return res.data;
    },
    refetchInterval: 5 * 60 * 1000,
  });

  const { data: ticketsResponse } = useQuery({
    queryKey: ['dashboardTickets'],
    queryFn: async () => {
      const res = await api.get('/api/tickets', { params: { status: 'open', limit: 1 } });
      return res.data;
    },
    refetchInterval: 5 * 60 * 1000,
  });

  // Update last updated timestamp when data changes
  useEffect(() => {
    if (statsResponse) {
      setLastUpdated(new Date());
    }
  }, [statsResponse]);

  // Manual refresh handler
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchStats(),
        refetchActivities(),
        refetchTasks(),
      ]);
      // Show success feedback
      console.log('✅ Dashboard refreshed successfully at', new Date().toLocaleTimeString());
    } catch (error) {
      console.error('❌ Failed to refresh dashboard:', error);
      alert('Failed to refresh dashboard. Please try again.');
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
      }, 800);
    }
  };

  // --- API Mutations ---
  const toggleTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      const tasksList = tasksResponse?.data?.tasks || [];
      const currentTask = tasksList.find((t: any) => t.id === id || t._id === id);
      if (!currentTask) return;
      const isCurrentlyCompleted = currentTask.status === 'completed' || currentTask.status === 'Completed';
      const nextStatus = isCurrentlyCompleted ? 'pending' : 'completed';
      await api.put(`/api/tasks/${id}`, { status: nextStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboardTasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    }
  });

  const toggleTask = (id: string) => {
    toggleTaskMutation.mutate(id);
  };

  if (isLoadingStats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4 select-none">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-4 border-orange-100/80 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-orange-600 border-t-transparent animate-spin" />
        </div>
        <p className="text-xs font-bold text-stone-500 uppercase tracking-widest animate-pulse">
          Loading Dashboard Intelligence...
        </p>
      </div>
    );
  }

  // Error State
  if (isStatsError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4 select-none">
        <div className="w-14 h-14 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center">
          <AlertCircle className="w-7 h-7 text-red-600" />
        </div>
        <div className="text-center space-y-2">
          <p className="text-sm font-bold text-stone-900">
            Failed to Load Dashboard
          </p>
          <p className="text-xs text-stone-500 max-w-md">
            Unable to fetch dashboard data. Please check your connection and try again.
          </p>
        </div>
        <Button 
          onClick={() => refetchStats()}
          className="px-4 py-2 text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Retry
        </Button>
      </div>
    );
  }

  const stats = statsResponse?.data;
  const activitiesList = activitiesResponse?.data?.activities || [];
  const tasksList = tasksResponse?.data?.tasks || [];

  const formatCurrency = (val: number) => {
    return `$${val.toLocaleString()}`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-stone-200 p-3 rounded-card shadow-sm text-left select-none">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-extrabold text-stone-900 mt-0.5">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  // --- Dynamic calculations and mapping ---
  const stageLabels: Record<string, string> = {
    prospecting: 'Prospecting',
    qualification: 'Qualification',
    proposal: 'Proposal',
    negotiation: 'Negotiation',
    closed_won: 'Closed Won',
    closed_lost: 'Closed Lost',
  };

  const pipelineData = stats?.pipelineByStage
    ?.filter((p: any) => p.stage !== 'closed_lost')
    ?.map((p: any) => ({
      stage: stageLabels[p.stage] || p.stage,
      value: p.value || 0,
    })) || [];  // ✅ FIXED: Empty array instead of hardcoded fallback data

  const kpis = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.revenueClosedMTD || 0),  // ✅ FIXED: 0 instead of 124500
      change: '+12.0%',
      isPositive: true,
      timeframe: 'vs last month',
      icon: DollarSign,
      color: 'bg-orange-50 text-orange-600 border-orange-100/50',
    },
    {
      title: 'Active Leads',
      value: (stats?.activeLeads !== undefined ? stats.activeLeads : 0).toLocaleString(),  // ✅ FIXED: 0 instead of 1240
      change: '+4.2%',
      isPositive: true,
      timeframe: 'vs last week',
      icon: Users,
      color: 'bg-amber-50 text-amber-600 border-amber-100/50',
    },
    {
      title: 'Win Rate',
      value: (() => {
        const closedWon = stats?.pipelineByStage?.find((p: any) => p.stage === 'closed_won')?.count || 0;
        const closedLost = stats?.pipelineByStage?.find((p: any) => p.stage === 'closed_lost')?.count || 0;
        const totalClosed = closedWon + closedLost;
        return totalClosed > 0 ? `${((closedWon / totalClosed) * 100).toFixed(1)}%` : '0.0%';  // ✅ FIXED: 0.0% instead of 64.2%
      })(),
      change: '-1.5%',
      isPositive: false,
      timeframe: 'vs last month',
      icon: TrendingUp,
      color: 'bg-stone-50 text-stone-600 border-stone-200/50',
    },
    {
      title: 'Open Tickets',
      value: (ticketsResponse?.data?.total !== undefined ? ticketsResponse.data.total : 0).toString(),  // ✅ FIXED: 0 instead of 42
      change: '+8.0%',
      isPositive: false,
      timeframe: 'vs yesterday',
      icon: Ticket,
      color: 'bg-red-50 text-red-600 border-red-100/50',
    },
  ];

  const getActivityMetadata = (type: string) => {
    switch (type.toLowerCase()) {
      case 'call':
        return {
          icon: Phone,
          color: 'text-blue-600 bg-blue-50 border-blue-100',
          label: 'Logged a call',
        };
      case 'email':
        return {
          icon: Mail,
          color: 'text-green-600 bg-green-50 border-green-100',
          label: 'Sent an email',
        };
      case 'meeting':
        return {
          icon: Calendar,
          color: 'text-purple-600 bg-purple-50 border-purple-100',
          label: 'Scheduled a meeting',
        };
      case 'note':
      default:
        return {
          icon: FileText,
          color: 'text-amber-600 bg-amber-50 border-amber-100',
          label: 'Added a note',
        };
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 text-left px-2 sm:px-0">
      {/* Welcome Heading Banner */}
      <div className="flex flex-col gap-3 sm:gap-4 select-none">
        <div>
          <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-stone-950 tracking-tight">
            Sales Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Real-time insights across pipeline metrics, support tickets, and sales activities.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Link 
            to="/showcase" 
            className="px-3.5 py-2 sm:py-1.5 border border-stone-200 rounded-btn text-xs font-semibold text-stone-700 bg-white hover:bg-stone-50 transition-colors shadow-sm text-center"
          >
            Component Showcase
          </Link>
          <button 
            onClick={() => {
              alert('Share Report functionality will be implemented soon!\n\nThis will allow you to:\n• Share dashboard via email\n• Generate shareable link\n• Export to various formats');
            }}
            className="px-3.5 py-2 sm:py-1.5 border border-stone-200 rounded-btn text-xs font-semibold text-stone-700 bg-white hover:bg-stone-50 transition-colors"
          >
            Share Report
          </button>
          <button 
            onClick={() => {
              // Simple PDF export using browser print
              window.print();
            }}
            className="px-3.5 py-2 sm:py-1.5 rounded-btn text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 transition-colors shadow-sm"
          >
            Export PDF
          </button>
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-2 sm:py-1.5 border border-stone-200 rounded-btn text-xs font-semibold text-stone-700 bg-white hover:bg-stone-50 transition-colors shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            title={isRefreshing ? 'Refreshing...' : 'Click to refresh dashboard data'}
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
        {/* Last Updated Timestamp */}
        <p className="text-[10px] text-stone-400 font-medium">
          Last updated: {formatDistanceToNow(lastUpdated, { addSuffix: true })}
        </p>
      </div>

      {/* 4 Grid KPI Cards - Mobile: 1 col, Tablet: 2 cols, Desktop: 4 cols */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 select-none">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Card key={idx} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:p-5 flex justify-between items-start">
                <div className="space-y-1.5 sm:space-y-2">
                  <p className="text-[9px] sm:text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    {kpi.title}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-heading font-extrabold text-stone-950">
                    {kpi.value}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px]">
                    <span className={`inline-flex items-center font-bold px-1 py-0.5 rounded ${
                      kpi.isPositive 
                        ? 'text-green-700 bg-green-50' 
                        : 'text-red-700 bg-red-50'
                    }`}>
                      {kpi.isPositive ? (
                        <ArrowUpRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      ) : (
                        <ArrowDownRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      )}
                      {kpi.change}
                    </span>
                    <span className="text-stone-400 font-medium hidden sm:inline">
                      {kpi.timeframe}
                    </span>
                  </div>
                </div>
                <div className={`p-2 sm:p-2.5 rounded-xl border ${kpi.color}`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Charts & Widgets Split - Mobile: Stack, Desktop: Side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Sales Pipeline Bar Chart (Recharts) */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
            <div>
              <CardTitle className="text-base sm:text-lg">Sales Pipeline Value</CardTitle>
              <p className="text-[10px] sm:text-xs text-stone-400 font-medium mt-0.5">
                Estimated pipeline weight by lifecycle stage.
              </p>
            </div>
            <Badge variant="blue" className="text-[10px] sm:text-xs">Active Forecast</Badge>
          </CardHeader>
          <CardContent className="h-[250px] sm:h-[320px] px-2 sm:px-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={pipelineData} 
                margin={{ top: 10, right: 5, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f0" vertical={false} />
                <XAxis 
                  dataKey="stage" 
                  stroke="#78716c" 
                  fontSize={9}
                  tickLine={false} 
                  axisLine={false}
                  dy={10}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  stroke="#78716c" 
                  fontSize={9}
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={formatCurrency}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#fafaf9' }} />
                <Bar 
                  dataKey="value" 
                  fill="#ea580c" 
                  radius={[6, 6, 0, 0]} 
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Interactive High-Priority Tasks Widget */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base sm:text-lg">Action Items</CardTitle>
              <p className="text-[10px] sm:text-xs text-stone-400 font-medium mt-0.5">
                High-priority checklists.
              </p>
            </div>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-stone-50 border border-stone-200 flex items-center justify-center text-stone-500 shadow-sm">
              <CheckSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-stone-100 max-h-[250px] sm:max-h-[300px] overflow-y-auto">
              {tasksList.length > 0 ? (
                tasksList.map((task: any) => {
                  const taskId = task.id || task._id;
                  const isCompleted = task.status === 'completed' || task.status === 'Completed';
                  return (
                    <div 
                      key={taskId}
                      onClick={() => toggleTask(taskId)}
                      className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-4 hover:bg-stone-50/50 cursor-pointer select-none transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={() => {}} // Controlled by outer div onClick
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500 mt-0.5 shrink-0 cursor-pointer"
                      />
                      <div className="flex-1 space-y-0.5 text-left min-w-0">
                        <p className={`text-[11px] sm:text-xs font-semibold truncate transition-all duration-200 ${
                          isCompleted 
                            ? 'line-through text-stone-400 font-normal' 
                            : 'text-stone-900'
                        }`}>
                          {task.title}
                        </p>
                        <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-stone-500 font-medium flex-wrap">
                          <div className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-stone-400" />
                            <span className={task.dueDate === 'Today' ? 'text-orange-600 font-bold' : ''}>
                              {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No due date'}
                            </span>
                          </div>
                          <span className={`px-1 rounded text-[8px] font-bold border uppercase ${
                            task.priority === 'high' || task.priority === 'High'
                              ? 'bg-red-50 text-red-700 border-red-100'
                              : task.priority === 'medium' || task.priority === 'Medium'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-blue-50 text-blue-700 border-blue-100'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-6 sm:p-8 text-center text-stone-400 select-none">
                  <CheckSquare className="w-7 h-7 sm:w-8 sm:h-8 text-stone-300 stroke-[1.5] mx-auto mb-2" />
                  <p className="text-[11px] sm:text-xs font-semibold text-stone-700">No Action Items</p>
                  <p className="text-[9px] sm:text-[10px] text-stone-500 mt-0.5">You're all caught up for the day!</p>
                  <Link 
                    to="/tasks" 
                    className="inline-block mt-3 px-3 py-1.5 text-[10px] font-semibold text-orange-600 hover:text-orange-700 border border-orange-200 rounded-btn hover:bg-orange-50 transition-colors"
                  >
                    Create Task
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities Timeline Widget */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Recent Activity Stream</CardTitle>
          <p className="text-[10px] sm:text-xs text-stone-400 font-medium mt-0.5">
            Audit log of system events and sales additions.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-stone-100">
            {activitiesList.length > 0 ? (
              activitiesList.map((act: any) => {
                const actId = act.id || act._id;
                const meta = getActivityMetadata(act.type);
                const ActIcon = meta.icon;
                const targetName = act.contact
                  ? `${act.contact.firstName} ${act.contact.lastName}`
                  : act.account
                  ? act.account.name
                  : act.opportunity
                  ? act.opportunity.name
                  : act.subject || 'Interaction';

                let relativeTime = 'recently';
                try {
                  relativeTime = formatDistanceToNow(new Date(act.date || act.createdAt), { addSuffix: true });
                } catch (e) {
                  // Fallback
                }

                return (
                  <div key={actId} className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 hover:bg-stone-50/50 transition-colors select-none text-left">
                    {/* Icon wrap */}
                    <div className={`p-2 sm:p-2.5 rounded-xl border shrink-0 ${meta.color}`}>
                      <ActIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    {/* Content context */}
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <p className="text-[11px] sm:text-xs font-semibold text-stone-900">
                        {meta.label} <strong className="text-stone-950 font-bold">{targetName}</strong>
                      </p>
                      {act.description && (
                        <p className="text-[10px] sm:text-[11px] text-stone-500 italic truncate max-w-xl">
                          "{act.description}"
                        </p>
                      )}
                      <p className="text-[9px] sm:text-[10px] text-stone-400 font-medium">
                        <span className="hidden sm:inline">Triggered by </span>
                        <span className="text-stone-500 font-semibold">{act.createdBy?.name || 'Jane Doe'}</span> 
                        <span className="hidden sm:inline"> &bull; </span>
                        <span>{relativeTime}</span>
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6 sm:p-8 text-center text-stone-400 select-none">
                <FileText className="w-7 h-7 sm:w-8 sm:h-8 text-stone-300 stroke-[1.5] mx-auto mb-2" />
                <p className="text-[11px] sm:text-xs font-semibold text-stone-700">No Recent Activity</p>
                <p className="text-[9px] sm:text-[10px] text-stone-500 mt-0.5">
                  System interactions and audit events will display here.
                </p>
                <Link 
                  to="/activities" 
                  className="inline-block mt-3 px-3 py-1.5 text-[10px] font-semibold text-orange-600 hover:text-orange-700 border border-orange-200 rounded-btn hover:bg-orange-50 transition-colors"
                >
                  Log Activity
                </Link>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

