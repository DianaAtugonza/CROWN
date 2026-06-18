import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { BarChart3, Search, Calendar, FileText, Printer, ShieldAlert, Award, Package, ShoppingCart, DollarSign, ArrowDown, ArrowUp } from 'lucide-react';

const Reports = () => {
  const { user } = useAuth();
  const [activeReport, setActiveTab] = useState('sales'); // 'sales', 'inventory', 'procurement', 'balancing', 'performance'
  const [reportDate, setReportDate] = useState(new Date().toISOString().substring(0, 10));
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const isDirector = user?.role === 'Director';

  const fetchReportData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      let endpoint = '';
      if (activeReport === 'sales') {
        endpoint = `/reports/daily-sales?date=${reportDate}`;
      } else if (activeReport === 'inventory') {
        endpoint = '/reports/inventory';
      } else if (activeReport === 'procurement') {
        endpoint = '/reports/procurements';
      } else if (activeReport === 'balancing') {
        endpoint = `/reports/cashier-balancing?date=${reportDate}`;
      } else if (activeReport === 'performance') {
        endpoint = '/reports/company-performance';
      }
      
      const res = await client.get(endpoint);
      setReportData(res.data);
    } catch (err) {
      setErrorMsg('Failed to aggregate report data. Please verify database records.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [activeReport, reportDate]);

  const handlePrint = () => {
    window.print();
  };

  const getReportTitle = () => {
    switch (activeReport) {
      case 'sales': return `Daily Sales Report (${reportDate})`;
      case 'inventory': return `Current Inventory Stock Audit Report`;
      case 'procurement': return `Procurement Purchase & Supply Logs`;
      case 'balancing': return `Cashier Balancing Reconciliation Sheet (${reportDate})`;
      case 'performance': return `Consolidated Company Performance Report`;
      default: return 'Crown Stores Management Report';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (Hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Reporting Analytics</h2>
          <p className="text-xs text-slate-400 mt-1">Review operations, generate invoice summaries, and print PDF balance sheets.</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-slate-100 font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/10"
        >
          <Printer size={16} />
          <span>Print / Export PDF</span>
        </button>
      </div>

      {/* Tabs Menu (Hidden on print) */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900/40 border border-slate-800 rounded-2xl no-print">
        <button
          onClick={() => setActiveTab('sales')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all ${
            activeReport === 'sales' ? 'bg-indigo-600 text-slate-100' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Daily Sales
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all ${
            activeReport === 'inventory' ? 'bg-indigo-600 text-slate-100' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Inventory stock
        </button>
        <button
          onClick={() => setActiveTab('procurement')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all ${
            activeReport === 'procurement' ? 'bg-indigo-600 text-slate-100' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Supplier procurement
        </button>
        <button
          onClick={() => setActiveTab('balancing')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all ${
            activeReport === 'balancing' ? 'bg-indigo-600 text-slate-100' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Cashier Balancing
        </button>
        <button
          onClick={() => setActiveTab('performance')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all ${
            activeReport === 'performance' ? 'bg-indigo-600 text-slate-100' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Company Performance
        </button>
      </div>

      {/* Date filter (Hidden on print, only shown for date-sensitive reports) */}
      {(activeReport === 'sales' || activeReport === 'balancing') && (
        <div className="flex items-center gap-3 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl no-print">
          <span className="text-xs font-bold text-slate-400">Select Report Date:</span>
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="pl-8 pr-3 py-2 bg-slate-850 border border-slate-800 rounded-xl text-xs text-slate-250 focus:outline-none cursor-pointer focus:border-indigo-500 transition-all"
            />
          </div>
        </div>
      )}

      {/* PRINT-ONLY HEADER */}
      <div className="hidden print-only text-slate-950 p-6 border-b-2 border-slate-950 mb-8 font-mono">
        <h1 className="text-2xl font-black text-center tracking-wider">👑 CROWN STORES</h1>
        <p className="text-center text-xs mt-1">Management Audit & Operations Report Center</p>
        <div className="flex justify-between items-center mt-6 text-xs font-bold">
          <span>REPORT: {getReportTitle()}</span>
          <span>DATE RUN: {new Date().toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center mt-1 text-xs">
          <span>BRANCH: Main Operational Branch</span>
          <span>GENERATED BY: {user?.name} ({user?.role})</span>
        </div>
      </div>

      {/* Global Alerts */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl no-print">
          <ShieldAlert size={18} className="shrink-0 mt-0.5" />
          <span className="text-xs font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* REPORT VIEWS CONTAINER */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
          <p className="mt-4 text-xs text-slate-500">Compiling analytical metrics...</p>
        </div>
      ) : (
        <div className="bg-slate-900/30 print:bg-white print:text-slate-950 print:border-none print:shadow-none border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          
          {/* Print Title (Hidden on app UI, shows on Print) */}
          <h3 className="hidden print:block text-base font-bold underline mb-4">{getReportTitle()}</h3>

          {/* 1. DAILY SALES REPORT */}
          {activeReport === 'sales' && reportData && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Today's Revenue</span>
                  <span className="text-xl font-bold text-slate-200 print:text-slate-950 font-mono mt-1.5 inline-block">
                    ${reportData.totalRevenue.toFixed(2)}
                  </span>
                </div>
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Total Receipts Issued</span>
                  <span className="text-xl font-bold text-slate-200 print:text-slate-950 font-mono mt-1.5 inline-block">
                    {reportData.totalTransactions} bills
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 print:text-slate-800 uppercase tracking-wider">Breakdown of Products Sold</h4>
                {reportData.itemsSold.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-6 text-center">No goods sold on this date.</p>
                ) : (
                  <table className="w-full text-left border-collapse text-xs print:text-slate-950">
                    <thead>
                      <tr className="border-b border-slate-800 print:border-slate-400 font-bold text-slate-400 print:text-slate-700">
                        <th className="py-2.5">Product ID</th>
                        <th className="py-2.5">Product Name</th>
                        <th className="py-2.5">Quantity Sold</th>
                        <th className="py-2.5 text-right">Revenue Generated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 print:divide-slate-300">
                      {reportData.itemsSold.map((item) => (
                        <tr key={item.productId} className="py-3">
                          <td className="py-2.5 font-mono text-indigo-400 print:text-slate-800 font-bold">{item.productId}</td>
                          <td className="py-2.5 font-semibold text-slate-200 print:text-slate-900">{item.name}</td>
                          <td className="py-2.5 text-slate-400 print:text-slate-700 font-semibold">{item.quantitySold} units</td>
                          <td className="py-2.5 text-right font-mono font-bold text-emerald-400 print:text-slate-950">${item.revenue.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* 2. INVENTORY REPORT */}
          {activeReport === 'inventory' && reportData && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Total Stock Valued</span>
                  <span className="text-lg font-bold text-slate-200 print:text-slate-950 font-mono mt-1 inline-block">
                    ${reportData.totalValue.toFixed(2)}
                  </span>
                </div>
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Total Units Stocked</span>
                  <span className="text-lg font-bold text-slate-200 print:text-slate-950 mt-1 inline-block">
                    {reportData.totalStockItems} items
                  </span>
                </div>
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Low/Out of Stock Warnings</span>
                  <span className="text-lg font-bold text-amber-400 print:text-amber-600 mt-1 inline-block">
                    {reportData.lowStockCount + reportData.outOfStockCount} warnings
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 print:text-slate-800 uppercase tracking-wider">Stock Valuation Levels</h4>
                <table className="w-full text-left border-collapse text-xs print:text-slate-950">
                  <thead>
                    <tr className="border-b border-slate-800 print:border-slate-400 font-bold text-slate-400 print:text-slate-700">
                      <th className="py-2.5">Product ID</th>
                      <th className="py-2.5">Product Name</th>
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5 font-mono">Cost Value</th>
                      <th className="py-2.5 font-mono">Retail Value</th>
                      <th className="py-2.5">Stock Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50 print:divide-slate-300">
                    {reportData.items.map((item) => {
                      const isLow = item.qtyAvailable <= item.reorderLevel;
                      const isOut = item.qtyAvailable === 0;
                      return (
                        <tr key={item._id} className="py-3">
                          <td className="py-2.5 font-mono text-indigo-400 print:text-slate-800 font-bold">{item.productId}</td>
                          <td className="py-2.5 font-semibold text-slate-200 print:text-slate-900">{item.name}</td>
                          <td className="py-2.5 text-slate-450 print:text-slate-650">{item.category}</td>
                          <td className="py-2.5 font-mono text-slate-400 print:text-slate-600">${item.costPrice.toFixed(2)}</td>
                          <td className="py-2.5 font-mono text-emerald-450 print:text-slate-750">${item.sellingPrice.toFixed(2)}</td>
                          <td className="py-2.5">
                            <span className={`font-bold font-mono ${isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-slate-200'}`}>
                              {item.qtyAvailable} units
                            </span>
                            {isOut ? ' (Out)' : isLow ? ' (Low)' : ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. PROCUREMENT REPORT */}
          {activeReport === 'procurement' && reportData && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Total Procurement Expense</span>
                  <span className="text-xl font-bold text-slate-200 print:text-slate-950 font-mono mt-1.5 inline-block">
                    ${reportData.totalProcuredValue.toFixed(2)}
                  </span>
                </div>
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Total Supply Items Logged</span>
                  <span className="text-xl font-bold text-slate-200 print:text-slate-950 font-mono mt-1.5 inline-block">
                    {reportData.totalQuantity} units
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 print:text-slate-800 uppercase tracking-wider">Supply & Supplier Delivery Logs</h4>
                {reportData.procurements.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-6 text-center">No supplier deliveries logged in database.</p>
                ) : (
                  <table className="w-full text-left border-collapse text-xs print:text-slate-950">
                    <thead>
                      <tr className="border-b border-slate-800 print:border-slate-400 font-bold text-slate-400 print:text-slate-700">
                        <th className="py-2.5">Procurement ID</th>
                        <th className="py-2.5">Product</th>
                        <th className="py-2.5">Supplier Name</th>
                        <th className="py-2.5">Quantity Received</th>
                        <th className="py-2.5">Purchase Unit Cost</th>
                        <th className="py-2.5 text-right">Delivery Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 print:divide-slate-300">
                      {reportData.procurements.map((p) => (
                        <tr key={p._id} className="py-3">
                          <td className="py-2.5 font-mono text-indigo-400 print:text-slate-800 font-bold">{p.procurementId}</td>
                          <td className="py-2.5 font-semibold text-slate-200 print:text-slate-900">{p.product ? p.product.name : 'Deleted Product'}</td>
                          <td className="py-2.5 text-slate-400 print:text-slate-600">{p.supplierName}</td>
                          <td className="py-2.5 font-semibold text-slate-300 print:text-slate-800">{p.quantityReceived} units</td>
                          <td className="py-2.5 font-mono text-slate-450 print:text-slate-700">${p.costPrice.toFixed(2)}</td>
                          <td className="py-2.5 text-right text-slate-400 print:text-slate-700">{new Date(p.dateReceived).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* 4. CASHIER BALANCING REPORT */}
          {activeReport === 'balancing' && reportData && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">System Sales Recorded</span>
                  <span className="text-lg font-bold text-slate-200 print:text-slate-950 font-mono mt-1 inline-block">
                    ${reportData.totalSales.toFixed(2)}
                  </span>
                </div>
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Physical Cash Submitted</span>
                  <span className="text-lg font-bold text-slate-200 print:text-slate-950 font-mono mt-1 inline-block">
                    ${reportData.totalCash.toFixed(2)}
                  </span>
                </div>
                <div className="p-4 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-bold uppercase">Discrepancy Variances</span>
                  <span className={`text-lg font-bold mt-1 inline-block ${reportData.totalVariance === 0 ? 'text-slate-200' : reportData.totalVariance > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    ${reportData.totalVariance.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 print:text-slate-800 uppercase tracking-wider">Cashier Shift Closures Log</h4>
                {reportData.balancings.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-6 text-center">No cash reconciliations submitted on this date.</p>
                ) : (
                  <table className="w-full text-left border-collapse text-xs print:text-slate-950">
                    <thead>
                      <tr className="border-b border-slate-800 print:border-slate-400 font-bold text-slate-400 print:text-slate-700">
                        <th className="py-2.5">Balancing ID</th>
                        <th className="py-2.5">Cashier Agent</th>
                        <th className="py-2.5 font-mono">System Sales</th>
                        <th className="py-2.5 font-mono">Cash Received</th>
                        <th className="py-2.5 font-mono">Variance</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5 text-right">Verified By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 print:divide-slate-300">
                      {reportData.balancings.map((b) => (
                        <tr key={b._id} className="py-3">
                          <td className="py-2.5 font-mono text-indigo-400 print:text-slate-800 font-bold">{b.balancingId}</td>
                          <td className="py-2.5 font-semibold text-slate-200 print:text-slate-900">{b.cashier?.name}</td>
                          <td className="py-2.5 font-mono text-slate-400 print:text-slate-650">${b.totalSalesAmount.toFixed(2)}</td>
                          <td className="py-2.5 font-mono text-slate-300 print:text-slate-800">${b.cashSubmitted.toFixed(2)}</td>
                          <td className="py-2.5 font-mono font-bold">
                            <span className={b.variance === 0 ? 'text-slate-350' : b.variance > 0 ? 'text-emerald-400' : 'text-red-400'}>
                              {b.variance > 0 ? '+' : ''}
                              {b.variance.toFixed(2)}
                            </span>
                          </td>
                          <td className="py-2.5 font-semibold">{b.status}</td>
                          <td className="py-2.5 text-right text-slate-400 print:text-slate-750">{b.approvedBy?.name || 'Pending Approval'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* 5. COMPANY PERFORMANCE REPORT */}
          {activeReport === 'performance' && reportData && (
            <div className="space-y-8">
              <div className="grid grid-cols-3 gap-6">
                <div className="p-5 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-xs text-slate-400 print:text-slate-600 font-semibold uppercase tracking-wider block">Company Sales Revenue</span>
                  <span className="text-2xl font-black text-slate-200 print:text-slate-950 font-mono mt-2 inline-block">
                    ${reportData.totalSales.toFixed(2)}
                  </span>
                </div>
                <div className="p-5 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-xs text-slate-400 print:text-slate-600 font-semibold uppercase tracking-wider block">Total Asset Stock valuation</span>
                  <span className="text-2xl font-black text-slate-200 print:text-slate-950 font-mono mt-2 inline-block">
                    ${reportData.totalInventoryValue.toFixed(2)}
                  </span>
                </div>
                <div className="p-5 bg-slate-850 print:bg-slate-100 print:border rounded-xl">
                  <span className="text-xs text-slate-400 print:text-slate-600 font-semibold uppercase tracking-wider block">Procurement Expenditure</span>
                  <span className="text-2xl font-black text-slate-200 print:text-slate-950 font-mono mt-2 inline-block">
                    ${reportData.totalProcurementValue.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Performance Lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-800 print:border-slate-400">
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-indigo-400 print:text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Award size={14} />
                    <span>Top Performing Categories</span>
                  </h4>
                  {reportData.topCategories.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-4">No categories data.</p>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs print:text-slate-950">
                      <thead>
                        <tr className="border-b border-slate-800 print:border-slate-300 font-semibold text-slate-500">
                          <th className="py-2">Category</th>
                          <th className="py-2">Units Sold</th>
                          <th className="py-2 text-right">Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40 print:divide-slate-200">
                        {reportData.topCategories.map((c) => (
                          <tr key={c.categoryId}>
                            <td className="py-2 font-semibold text-slate-250 print:text-slate-900">{c.name}</td>
                            <td className="py-2 text-slate-400 print:text-slate-700">{c.quantity} items</td>
                            <td className="py-2 text-right font-mono font-bold text-emerald-400 print:text-slate-950">${c.revenue.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-indigo-400 print:text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Award size={14} />
                    <span>Top Performing Products</span>
                  </h4>
                  {reportData.topProducts.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-4">No product sales data.</p>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs print:text-slate-950">
                      <thead>
                        <tr className="border-b border-slate-800 print:border-slate-300 font-semibold text-slate-500">
                          <th className="py-2">Product Name</th>
                          <th className="py-2">Units Sold</th>
                          <th className="py-2 text-right">Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40 print:divide-slate-200">
                        {reportData.topProducts.map((p) => (
                          <tr key={p.productId}>
                            <td className="py-2 font-semibold text-slate-250 print:text-slate-900">{p.name}</td>
                            <td className="py-2 text-slate-400 print:text-slate-700">{p.quantity} units</td>
                            <td className="py-2 text-right font-mono font-bold text-emerald-400 print:text-slate-950">${p.revenue.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Reports;
