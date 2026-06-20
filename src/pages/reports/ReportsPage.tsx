import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Ticket, 
  Calendar, 
  Filter, 
  RefreshCw, 
  Info,
  DollarSign,
  UserCheck,
  Zap
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useReportsStore } from '../../stores/reportsStore';

export const ReportsPage: React.FC = () => {
  const { analytics, isLoading, fetchDashboardAnalytics } = useReportsStore();
  const [timeRange, setTimeRange] = useState('Last 30 Days');
  const [segment, setSegment] = useState('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    console.log('🔍 ReportsPage: Fetching dashboard analytics...');
    fetchDashboardAnalytics()
      .then(() => {
        console.log('✅ ReportsPage: Analytics fetched successfully');
      })
      .catch((error) => {
        console.error('❌ ReportsPage: Error fetching analytics:', error);
      });
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchDashboardAnalytics();
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
      }, 800);
    }
  };

  // Custom tooltips
  const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

  // Use dynamic data or fallback to empty arrays
  const revenueData = analytics?.revenueData || [];
  const leadFunnelData = analytics?.leadFunnelData || [];
  const ticketSlaData = analytics?.ticketSlaData || [];
  const metrics = analytics?.metrics || {
    closedRevenueYTD: 0,
    leadConversionRate: 0,
    slaTargetMet: 0
  };

  // Debug logging
  console.log('📊 ReportsPage Render:', {
    hasAnalytics: !!analytics,
    revenueDataLength: revenueData.length,
    leadFunnelDataLength: leadFunnelData.length,
    ticketSlaDataLength: ticketSlaData.length,
    metrics
  });

  // Calculate total leads for funnel
  const totalLeads = leadFunnelData.length > 0 ? leadFunnelData[0].count : 0;

  if (isLoading && !analytics) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-orange-600 animate-spin mx-auto mb-2" />
          <p className="text-sm text-stone-500">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-orange-600" />
            Analytics & Reports
          </h2>
          <p className="text-sm text-stone-500">
            Monitor real-time revenue cycles, pipeline stages, lead conversions, and customer support metrics.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          isLoading={isRefreshing}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Reload Metrics
        </Button>
      </div>

      {/* Filters bar */}
      <div className="bg-white border border-stone-200 rounded-card p-4 shadow-sm select-none">
        <div className="flex items-center gap-2 mb-3 border-b border-stone-100 pb-2">
          <Filter className="w-4 h-4 text-orange-600" />
          <span className="text-xs font-bold text-stone-700 uppercase tracking-wide">Report Scope Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
          {/* Time range */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-stone-400" /> Date Range
            </span>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors h-8"
            >
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Last 90 Days">Last 90 Days</option>
              <option value="This Quarter">This Quarter</option>
              <option value="Year to Date">Year to Date (2026)</option>
            </select>
          </div>

          {/* Segment scope */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Product Segment</span>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors h-8"
            >
              <option value="ALL">All Segments</option>
              <option value="Enterprise">Enterprise Solutions</option>
              <option value="SMB">SMB Portal Licenses</option>
              <option value="Custom API">Developer Sync Core</option>
            </select>
          </div>

          {/* Alert panel helper */}
          <div className="bg-orange-50/50 border border-orange-100 rounded-btn p-2.5 flex gap-2 items-center text-[11px] text-orange-800 h-8 self-end py-1">
            <Info className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span>Data refreshes on a 15-minute cron delay.</span>
          </div>
        </div>
      </div>

      {/* Aggregate metrics grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 select-none">
        <div className="bg-white border border-stone-200 p-5 rounded-card shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Closed Revenue YTD</span>
            <p className="font-heading font-extrabold text-xl text-stone-900 mt-0.5">
              ${metrics.closedRevenueYTD.toLocaleString()}
            </p>
            <p className="text-[9px] text-green-600 font-semibold mt-0.5 flex items-center gap-0.5">
              <span>+18.4%</span> since last quarter
            </p>
          </div>
        </div>

        <div className="bg-white border border-stone-200 p-5 rounded-card shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Lead Conversion Rate</span>
            <p className="font-heading font-extrabold text-xl text-stone-900 mt-0.5">
              {metrics.leadConversionRate.toFixed(1)}%
            </p>
            <p className="text-[9px] text-green-600 font-semibold mt-0.5 flex items-center gap-0.5">
              <span>+2.1%</span> from campaign optimization
            </p>
          </div>
        </div>

        <div className="bg-white border border-stone-200 p-5 rounded-card shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-green-600">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">SLA Target Met</span>
            <p className="font-heading font-extrabold text-xl text-stone-900 mt-0.5">
              {metrics.slaTargetMet.toFixed(1)}%
            </p>
            <p className="text-[9px] text-amber-600 font-semibold mt-0.5 flex items-center gap-0.5">
              <span>-0.8%</span> due to weekend ticket spike
            </p>
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Line/Area Chart (Left-center, 2 Cols) */}
        <div className="lg:col-span-2 bg-white border border-stone-200 rounded-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-orange-600" />
              <h3 className="font-heading font-bold text-stone-900 text-sm">Monthly Revenue Cycle</h3>
            </div>
            <span className="text-[10px] text-stone-400 font-semibold">Projected Forecast vs Closed Sales</span>
          </div>

          <div className="w-full h-80 text-xs">
            {revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorClosed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ea580c" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#ea580c" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} stroke="#78716c" />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false} 
                    stroke="#78716c" 
                    tickFormatter={formatCurrency}
                  />
                  <Tooltip 
                    formatter={(val: any) => [formatCurrency(Number(val)), '']} 
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e7e5e4', borderRadius: '8px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px' }} />
                  <Area 
                    type="monotone" 
                    dataKey="Closed" 
                    name="Closed Sales" 
                    stroke="#ea580c" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorClosed)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="Projected" 
                    name="Projected Target" 
                    stroke="#fbbf24" 
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fillOpacity={1} 
                    fill="url(#colorProjected)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-stone-400">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-stone-600">No Revenue Data</p>
                  <p className="text-xs text-stone-500 mt-1">Add opportunities to see revenue trends</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pie SLA breakdown (Right, 1 Col) */}
        <div className="bg-white border border-stone-200 rounded-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <Ticket className="w-4.5 h-4.5 text-orange-600" />
            <h3 className="font-heading font-bold text-stone-900 text-sm">Ticket SLA Breakdown</h3>
          </div>

          <div className="w-full h-56 flex items-center justify-center text-xs relative select-none">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ticketSlaData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {ticketSlaData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>

            {/* Inner Ring stats overlay text */}
            <div className="absolute text-center">
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Tickets SLA</span>
              <p className="font-heading font-extrabold text-stone-850 text-base leading-none mt-0.5">
                {metrics.slaTargetMet.toFixed(0)}%
              </p>
              <p className="text-[8px] text-green-600 font-semibold mt-0.5">On Target</p>
            </div>
          </div>

          {/* Custom Custom Legend Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs select-none">
            {ticketSlaData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 bg-stone-50 border border-stone-150 p-1.5 rounded-btn">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <div className="min-w-0 flex-1 flex justify-between items-center text-[10px]">
                  <span className="text-stone-500 font-semibold truncate">{item.name}</span>
                  <span className="font-extrabold text-stone-850 ml-1">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lead Conversion Funnel (Lower Area, full width) */}
      <div className="bg-white border border-stone-200 rounded-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3 select-none">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4.5 h-4.5 text-orange-600" />
            <h3 className="font-heading font-bold text-stone-900 text-sm">Lead Conversion Funnel</h3>
          </div>
          <span className="text-[10px] text-stone-400 font-semibold">
            Total Leads tracked: {totalLeads}
          </span>
        </div>

        <div className="w-full h-64 text-xs">
          {leadFunnelData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadFunnelData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} stroke="#78716c" />
                <YAxis dataKey="stage" type="category" tickLine={false} axisLine={false} stroke="#78716c" />
                <Tooltip 
                  formatter={(val: any) => [val, 'Volume']} 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e7e5e4', borderRadius: '8px' }}
                />
                <Bar 
                  dataKey="count" 
                  name="Leads count" 
                  fill="#334155" 
                  radius={[0, 4, 4, 0]}
                  barSize={20}
                >
                  {leadFunnelData.map((_, index) => {
                    // Tint each bar step slightly lighter down the funnel
                    const opacities = [1, 0.85, 0.7, 0.55, 0.4];
                    return <Cell key={`cell-${index}`} fill={`rgba(234, 88, 12, ${opacities[index] || 0.4})`} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-stone-400">
              <div className="text-center">
                <BarChart3 className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <p className="text-sm font-semibold text-stone-600">No Lead Funnel Data</p>
                <p className="text-xs text-stone-500 mt-1">Add leads to see conversion funnel</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default ReportsPage;
