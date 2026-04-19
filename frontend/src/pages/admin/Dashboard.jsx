import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { DollarSign, ShoppingCart, Users, Calendar, Package, MessageSquare, TrendingUp, Activity, ArrowUpRight, ArrowDownRight, Clock, ShoppingBag } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Format currency as LKR (Sri Lankan Rupees)
const formatCurrencyLKR = (amount) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
  }).format(amount || 0);
};

// Default empty stats structure
const INITIAL_STATS = {
  totalSales: { today: 0, week: 0, month: 0 },
  totalOrders: 0,
  activeCustomers: 0,
  pendingAppointments: 0,
  pendingExchanges: 0
};


const Dashboard = () => {
  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardRes, ordersRes, usersRes, chartRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/orders?limit=5'),
        api.get('/admin/users?limit=5'),
        api.get('/admin/dashboard/chart'),
      ]);

      setStats(dashboardRes.data.data || INITIAL_STATS);
      setRecentOrders(ordersRes.data.data || []);
      setRecentRegistrations(usersRes.data.data || []);
      setChartData(chartRes.data?.data?.salesByDay || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setStats(INITIAL_STATS);
      setRecentOrders([]);
      setRecentRegistrations([]);
      setChartData([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="page-shell">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Admin Dashboard</h1>
          <p className="text-slate-500 font-medium">Monitoring system performance and business metrics in real-time.</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Total Sales */}
          <div className="card card-muted !border-none !bg-white group hover:shadow-2xl transition-all duration-500 relative overflow-hidden ring-1 ring-slate-100">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Revenue Summary</p>
                <p className="text-3xl font-black text-slate-900 mb-1">{formatCurrencyLKR(stats.totalSales.today)}</p>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full font-black border border-emerald-100">
                    <TrendingUp className="w-3 h-3" />
                    <span>+12.4%</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Today's Pulse</p>
                </div>
              </div>
              <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:rotate-6 transition-all duration-500">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Orders */}
          <div className="card card-muted !border-none !bg-white group hover:shadow-2xl transition-all duration-500 relative overflow-hidden ring-1 ring-slate-100">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Activity Meter</p>
                <p className="text-3xl font-black text-slate-900 mb-1">{stats.totalOrders}</p>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-black border border-blue-100">
                    <ArrowUpRight className="w-3 h-3" />
                    <span>Active</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Process Queue</p>
                </div>
              </div>
              <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:rotate-6 transition-all duration-500">
                <ShoppingCart className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Users */}
          <div className="card card-muted !border-none !bg-white group hover:shadow-2xl transition-all duration-500 relative overflow-hidden ring-1 ring-slate-100">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-100 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">User Growth</p>
                <p className="text-3xl font-black text-slate-900 mb-1">{stats.activeCustomers}</p>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-1 text-[10px] bg-violet-50 text-violet-600 px-2 py-1 rounded-full font-black border border-violet-100">
                    <Users className="w-3 h-3" />
                    <span>Connected</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Total Verified</p>
                </div>
              </div>
              <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-700 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:rotate-6 transition-all duration-500">
                <Users className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Appointments */}
          <div className="card card-muted !border-none !bg-white group hover:shadow-2xl transition-all duration-500 relative overflow-hidden ring-1 ring-slate-100">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50"></div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Service Load</p>
                <p className="text-3xl font-black text-slate-900 mb-1">{stats.pendingAppointments}</p>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-1 text-[10px] bg-amber-50 text-amber-600 px-2 py-1 rounded-full font-black border border-amber-100">
                    <Clock className="w-3 h-3" />
                    <span>Awaiting</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Vet Schedules</p>
                </div>
              </div>
              <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:rotate-6 transition-all duration-500">
                <Calendar className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Recent Orders */}
          <div className="card !bg-white border-slate-100 hover:shadow-2xl transition-all duration-500">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-50">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Recent Orders</h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Transaction Stream</p>
              </div>
              <Link to="/admin/orders" className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all duration-300 group">
                <ArrowUpRight className="w-5 h-5 transition-transform group-hover:scale-110" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentOrders.map((order, index) => (
                <div
                  key={order.order_id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-transparent hover:border-slate-100 hover:bg-white transition-all duration-300 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <ShoppingBag className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-black text-slate-900">{order.order_number}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-900 mb-1">{formatCurrencyLKR(order.final_amount)}</p>
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                      order.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                      order.status === 'processing' ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Registrations */}
          <div className="card !bg-white border-slate-100 hover:shadow-2xl transition-all duration-500">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-50">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Recent Registrations</h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Onboarding Flow</p>
              </div>
              <Link to="/admin/users" className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white transition-all duration-300 group">
                <ArrowUpRight className="w-5 h-5 transition-transform group-hover:scale-110" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentRegistrations.map((user) => (
                <div
                  key={user.user_id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-transparent hover:border-slate-100 hover:bg-white transition-all duration-300 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white text-xs font-black shadow-lg shadow-slate-900/10 group-hover:scale-110 transition-transform">
                      {user.first_name?.[0]}{user.last_name?.[0]}
                    </div>
                    <div>
                      <p className="font-black text-slate-900">{user.first_name} {user.last_name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Joined</p>
                    <p className="text-[11px] font-bold text-slate-900">{formatDate(user.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Analytics Chart */}
        <div className="card !bg-white border-slate-100 hover:shadow-2xl transition-all duration-500 overflow-hidden relative">
          <div className="flex justify-between items-center mb-10 pb-4 border-b border-slate-50">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Performance Analytics</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">7-Day Sales & Orders Projection</p>
            </div>
          </div>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} 
                  dy={10}
                />
                <YAxis 
                  yAxisId="left" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} 
                  tickFormatter={(v) => `LKR ${(v / 1000).toFixed(0)}k`}
                />
                <YAxis yAxisId="right" orientation="right" hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: 'none', 
                    borderRadius: '16px', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    padding: '16px'
                  }}
                  itemStyle={{ fontSize: '12px', fontWeight: '900', color: '#f8fafc', textTransform: 'uppercase' }}
                  labelStyle={{ fontSize: '10px', color: '#94a3b8', marginBottom: '8px', fontWeight: '900' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', color: '#475569' }} />
                <Bar 
                  yAxisId="left" 
                  dataKey="sales" 
                  name="Sales Revenue" 
                  fill="url(#colorSales)" 
                  radius={[8, 8, 0, 0]} 
                  barSize={32}
                />
                <Bar 
                  yAxisId="right" 
                  dataKey="orders" 
                  name="Total Orders" 
                  fill="url(#colorOrders)" 
                  radius={[8, 8, 0, 0]} 
                  barSize={32}
                />
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                    <stop offset="100%" stopColor="#34d399" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={1} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
  );
};

export default Dashboard;

