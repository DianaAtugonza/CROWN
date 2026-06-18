import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import {
  TrendingUp,
  Package,
  Truck,
  AlertTriangle,
  ShoppingCart,
  DollarSign,
  Scale,
  ArrowUpRight,
  RefreshCw,
  FolderDot
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        if (user.role === 'Director') {
          // Fetch consolidated company metrics
          const resPerformance = await client.get('/reports/company-performance');
          setData({
            performance: resPerformance.data
          });
        } else if (user.role === 'BranchManager') {
          // Fetch manager metrics: sales, inventory summary, cashier balance, low stock
          const [resSales, resInventory, resLowStock, resCashiers] = await Promise.all([
            client.get('/reports/daily-sales'),
            client.get('/reports/inventory'),
            client.get('/inventory/low-stock'),
            client.get('/cashier-balancing/summary')
          ]);
          setData({
            dailySales: resSales.data,
            inventory: resInventory.data,
            lowStock: resLowStock.data,
            cashiers: resCashiers.data
          });
        } else if (user.role === 'SalesAgent') {
          // Fetch cashier metrics (own daily sales, recent transactions)
          const resSales = await client.get('/sales');
          // Filter own sales from today
          const startOfToday = new Date();
          startOfToday.setHours(0, 0, 0, 0);
          
          const todaySales = resSales.data.filter(s => new Date(s.date) >= startOfToday);
          const totalTodayAmount = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);
          
          setData({
            recentTransactions: resSales.data.slice(0, 5),
            todaySalesCount: todaySales.length,
            todayRevenue: totalTodayAmount
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard metrics', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user, refresh]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
          <p className="mt-4 text-slate-400 text-sm">Aggregating real-time database statistics...</p>
        </div>
      </div>
    );
  }

  const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  // 1. DIRECTOR DASHBOARD RENDER
  if (user.role === 'Director') {
    const perf = data?.performance || {
      totalSales: 0,
      totalInventoryValue: 0,
      totalProcurementValue: 0,
      topCategories: [],
      topProducts: []
    };

    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Director Strategic Dashboard</h2>
            <p className="text-xs text-slate-400 mt-1">Consolidated company-wide financials, stocks, and category performance.</p>
          </div>
          <button
            onClick={() => setRefresh(prev => prev + 1)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-all"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sales Revenue</p>
              <h3 className="text-3xl font-black text-slate-100 mt-2">${perf.totalSales.toFixed(2)}</h3>
              <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-semibold">
                <TrendingUp size={10} />
                <span>Active company lifetime</span>
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <DollarSign size={24} />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-900/40 to-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Stock Valuation</p>
              <h3 className="text-3xl font-black text-slate-100 mt-2">${perf.totalInventoryValue.toFixed(2)}</h3>
              <p className="text-[10px] text-blue-400 mt-1 font-semibold">Asset value (cost price basis)</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Package size={24} />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Procurement Spend</p>
              <h3 className="text-3xl font-black text-slate-100 mt-2">${perf.totalProcurementValue.toFixed(2)}</h3>
              <p className="text-[10px] text-emerald-400 mt-1 font-semibold">Total supplier expenditures</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Truck size={24} />
            </div>
          </div>
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Top Selling Products */}
          <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900/40 border border-slate-800 shadow-xl">
            <h4 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-wider">Top Product Sales Performance</h4>
            <div className="h-80">
              {perf.topProducts.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">No sales transactions available to graph.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={perf.topProducts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                    <Bar dataKey="revenue" fill="url(#indigoBlueGrad)" radius={[4, 4, 0, 0]} />
                    <defs>
                      <linearGradient id="indigoBlueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#3b82f6" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Revenue By Category */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900/40 border border-slate-800 shadow-xl flex flex-col justify-between">
            <h4 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Sales Share by Category</h4>
            <div className="h-60 relative flex items-center justify-center">
              {perf.topCategories.length === 0 ? (
                <div className="text-xs text-slate-500">No categories to analyze.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={perf.topCategories}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="revenue"
                    >
                      {perf.topCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            
            <div className="space-y-2.5 mt-4">
              {perf.topCategories.slice(0, 4).map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                    <span className="text-slate-400 font-medium">{entry.name}</span>
                  </div>
                  <span className="font-bold text-slate-200">${entry.revenue.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    );
  }

  // 2. MANAGER DASHBOARD RENDER
  if (user.role === 'BranchManager') {
    const dailySales = data?.dailySales || { totalRevenue: 0, totalTransactions: 0, itemsSold: [] };
    const inv = data?.inventory || { totalStockItems: 0, totalValue: 0, items: [] };
    const lowStock = data?.lowStock || [];
    const cashiers = data?.cashiers || [];

    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Branch Manager Operations</h2>
            <p className="text-xs text-slate-400 mt-1">Reconcile registers, track stock levels, and audit employee daily balances.</p>
          </div>
          <button
            onClick={() => setRefresh(prev => prev + 1)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-all"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Today's Revenue</p>
              <h3 className="text-2xl font-bold text-slate-100 mt-1.5">${dailySales.totalRevenue.toFixed(2)}</h3>
              <p className="text-[9px] text-slate-500 mt-1">{dailySales.totalTransactions} cash receipts logged</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <DollarSign size={20} />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Inventory Value</p>
              <h3 className="text-2xl font-bold text-slate-100 mt-1.5">${inv.totalValue.toFixed(2)}</h3>
              <p className="text-[9px] text-slate-500 mt-1">{inv.items.length} active products</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Package size={20} />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Low Stock Warnings</p>
              <h3 className={`text-2xl font-bold mt-1.5 ${lowStock.length > 0 ? 'text-amber-400' : 'text-slate-100'}`}>
                {lowStock.length}
              </h3>
              <p className="text-[9px] text-slate-500 mt-1">Requires urgent procurement</p>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${lowStock.length > 0 ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
              <AlertTriangle size={20} />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Active Cashiers</p>
              <h3 className="text-2xl font-bold text-slate-100 mt-1.5">{cashiers.length}</h3>
              <p className="text-[9px] text-slate-500 mt-1">Balancing checkouts today</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Scale size={20} />
            </div>
          </div>
        </div>

        {/* Dashboard Grid split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Low stock table alert */}
          <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/40 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Low Stock Warnings</h4>
              {lowStock.length > 0 && (
                <Link to="/procurements" className="text-xs text-brandIndigo font-bold hover:underline flex items-center gap-1">
                  <span>Procure Stock</span>
                  <ArrowUpRight size={14} />
                </Link>
              )}
            </div>
            
            {lowStock.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
                All inventory quantities are above minimum levels.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-2.5">Product</th>
                      <th className="py-2.5">Stock</th>
                      <th className="py-2.5">Reorder Level</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStock.slice(0, 5).map((item) => (
                      <tr key={item._id} className="border-b border-slate-800/50 text-xs hover:bg-slate-800/10 transition-colors">
                        <td className="py-3 font-semibold text-slate-300">{item.name}</td>
                        <td className="py-3 text-red-400 font-bold">{item.qtyAvailable}</td>
                        <td className="py-3 text-slate-500">{item.reorderLevel}</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${item.qtyAvailable === 0 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                            {item.qtyAvailable === 0 ? 'Out of Stock' : 'Low Stock'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Cashier Reconciliation overview */}
          <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/40 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Cashier Closing Balances</h4>
              <Link to="/cashier-balancing" className="text-xs text-brandIndigo font-bold hover:underline flex items-center gap-1">
                <span>View Reconciliation</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
            
            {cashiers.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
                No active cashier shifts recorded.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-2.5">Agent</th>
                      <th className="py-2.5">Sales Recorded</th>
                      <th className="py-2.5">Cash Submitted</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cashiers.slice(0, 5).map((summary) => (
                      <tr key={summary.cashier._id} className="border-b border-slate-800/50 text-xs hover:bg-slate-800/10 transition-colors">
                        <td className="py-3 font-semibold text-slate-300">{summary.cashier.name}</td>
                        <td className="py-3 font-mono text-slate-400">${summary.totalSalesAmount.toFixed(2)}</td>
                        <td className="py-3 font-mono">
                          {summary.balancing ? `$${summary.balancing.cashSubmitted.toFixed(2)}` : '—'}
                        </td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            summary.balancing?.status === 'Approved'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : summary.balancing
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-slate-800 text-slate-500 border border-slate-700/50'
                          }`}>
                            {summary.balancing ? summary.balancing.status : 'No Submission'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>
    );
  }

  // 3. SALES AGENT DASHBOARD RENDER
  if (user.role === 'SalesAgent') {
    const transactions = data?.recentTransactions || [];
    const count = data?.todaySalesCount || 0;
    const rev = data?.todayRevenue || 0;

    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Welcome, {user.name}</h2>
            <p className="text-xs text-slate-400 mt-1">POS Sales Terminal control. Process payments and print cash receipts.</p>
          </div>
          <button
            onClick={() => setRefresh(prev => prev + 1)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-all"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Sales Today</p>
              <h3 className="text-3xl font-black text-slate-100 mt-2">${rev.toFixed(2)}</h3>
              <p className="text-[10px] text-slate-400 mt-1">Reconciliation ready</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <DollarSign size={24} />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-900/40 to-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Transactions Completed</p>
              <h3 className="text-3xl font-black text-slate-100 mt-2">{count}</h3>
              <p className="text-[10px] text-slate-400 mt-1">Today's cash receipts logged</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <ShoppingCart size={24} />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-center gap-3">
            <Link
              to="/sales"
              className="flex items-center justify-center w-full gap-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-slate-100 font-bold rounded-xl text-sm transition-all"
            >
              <ShoppingCart size={16} />
              <span>Launch POS Terminal</span>
            </Link>
          </div>
        </div>

        {/* Recent Checkout History */}
        <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Your Recent Completed Checkout Transactions</h4>
            <Link to="/cashier-balancing" className="text-xs text-brandIndigo font-bold hover:underline flex items-center gap-1">
              <span>Submit Daily Balance</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {transactions.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No transactions recorded in your shift yet. Start checkout above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3">Sale ID</th>
                    <th className="py-3">Receipt Number</th>
                    <th className="py-3">Date</th>
                    <th className="py-3">Items Count</th>
                    <th className="py-3 text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t._id} className="border-b border-slate-800/50 text-xs hover:bg-slate-800/10 transition-colors">
                      <td className="py-3.5 font-mono font-bold text-indigo-400">{t.saleId}</td>
                      <td className="py-3.5 font-mono text-slate-300">{t.receiptNumber}</td>
                      <td className="py-3.5 text-slate-400">{new Date(t.date).toLocaleTimeString()}</td>
                      <td className="py-3.5 text-slate-400">{t.items.length} items</td>
                      <td className="py-3.5 text-right font-bold text-slate-200">${t.totalAmount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default Dashboard;
