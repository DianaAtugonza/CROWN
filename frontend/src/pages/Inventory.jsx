import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { Archive, Search, SlidersHorizontal, History, ShieldAlert, Check, X, AlertTriangle, ArrowDown, ArrowUp } from 'lucide-react';
import { useForm } from 'react-hook-form';

const Inventory = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('levels'); // 'levels' or 'history'
  
  // Adjustment Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  
  const isManager = user?.role === 'BranchManager';

  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const [invRes, histRes] = await Promise.all([
        client.get('/inventory'),
        client.get('/inventory/history')
      ]);
      setProducts(invRes.data);
      setHistory(histRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  const openAdjustmentModal = (product) => {
    setSelectedProduct(product);
    reset({
      productId: product._id,
      adjustmentQuantity: 0,
      reason: ''
    });
    setErrorMsg('');
    setSuccessMsg('');
    setModalOpen(true);
  };

  const onSubmitAdjustment = async (data) => {
    setErrorMsg('');
    setSuccessMsg('');
    
    const qty = Number(data.adjustmentQuantity);
    if (qty === 0) {
      setErrorMsg('Adjustment quantity cannot be 0');
      return;
    }

    try {
      await client.post('/inventory/adjust', {
        productId: data.productId,
        adjustmentQuantity: qty,
        reason: data.reason
      });
      setSuccessMsg('Inventory adjusted successfully! Audit logs updated.');
      fetchInventoryData();
      setTimeout(() => {
        setModalOpen(false);
        reset();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to adjust inventory');
    }
  };

  // Filter levels
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.productId.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.name.toLowerCase().includes(search.toLowerCase())
  );

  // Filter history
  const filteredHistory = history.filter(h => 
    (h.product && h.product.name.toLowerCase().includes(search.toLowerCase())) ||
    (h.product && h.product.productId.toLowerCase().includes(search.toLowerCase())) ||
    h.changeType.toLowerCase().includes(search.toLowerCase()) ||
    h.logId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Stock & Audit Controls</h2>
          <p className="text-xs text-slate-400 mt-1">Audit catalog volumes, execute manual overrides, and review inventory ledger timelines.</p>
        </div>
      </div>

      {/* Global Alerts */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl">
          <ShieldAlert size={18} className="shrink-0 mt-0.5" />
          <span className="text-xs font-semibold">{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl">
          <Check size={18} className="shrink-0 mt-0.5" />
          <span className="text-xs font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Navigation Tabs and Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
        <div className="flex gap-2 p-1 bg-slate-850 rounded-xl self-start shrink-0 border border-slate-800">
          <button
            onClick={() => { setActiveTab('levels'); setSearch(''); }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'levels'
                ? 'bg-indigo-600 text-slate-100 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Archive size={14} />
            <span>Stock Levels</span>
          </button>
          
          <button
            onClick={() => { setActiveTab('history'); setSearch(''); }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-slate-100 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History size={14} />
            <span>Audit History Ledger</span>
          </button>
        </div>

        <div className="relative flex-1 w-full lg:max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder={activeTab === 'levels' ? "Search stock levels..." : "Search audit logs..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none placeholder:text-slate-650 transition-all"
          />
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
          <p className="mt-4 text-xs text-slate-500">Loading inventory data...</p>
        </div>
      ) : activeTab === 'levels' ? (
        /* STOCK LEVELS VIEW */
        filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
            No products matched your search.
          </div>
        ) : (
          <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/50 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Product ID</th>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4 font-mono">Cost Value</th>
                    <th className="px-6 py-4">Stock On Hand</th>
                    <th className="px-6 py-4">Reorder Trigger</th>
                    {isManager && <th className="px-6 py-4 text-right">Overrides</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredProducts.map((p) => {
                    const isLow = p.qtyAvailable <= p.reorderLevel;
                    const isOut = p.qtyAvailable === 0;
                    
                    return (
                      <tr key={p._id} className="text-xs hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4.5 font-mono font-bold text-indigo-400">{p.productId}</td>
                        <td className="px-6 py-4.5 font-semibold text-slate-200">{p.name}</td>
                        <td className="px-6 py-4.5 text-slate-400">{p.category?.name || 'Unassigned'}</td>
                        <td className="px-6 py-4.5 font-mono text-slate-400">${p.costPrice.toFixed(2)}</td>
                        <td className="px-6 py-4.5">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold font-mono text-sm ${isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-slate-200'}`}>
                              {p.qtyAvailable}
                            </span>
                            {isOut ? (
                              <span className="px-1.5 py-0.2 text-[8px] font-extrabold uppercase bg-red-500/10 text-red-400 border border-red-500/20 rounded">Out of Stock</span>
                            ) : isLow ? (
                              <span className="px-1.5 py-0.2 text-[8px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">Low Stock</span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-6 py-4.5 font-mono text-slate-400">{p.reorderLevel} units</td>
                        {isManager && (
                          <td className="px-6 py-4.5 text-right">
                            <button
                              onClick={() => openAdjustmentModal(p)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 hover:text-slate-200 text-slate-400 rounded-lg transition-colors inline-flex items-center gap-1 text-[11px] border border-slate-750"
                            >
                              <SlidersHorizontal size={12} />
                              <span>Adjust Stock</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        /* AUDIT TIMELINE VIEW */
        filteredHistory.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
            No audit records matched your query.
          </div>
        ) : (
          <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/50 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Audit ID</th>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Action</th>
                    <th className="px-6 py-4">Adjustment</th>
                    <th className="px-6 py-4">Balance Run</th>
                    <th className="px-6 py-4">Reason / Remarks</th>
                    <th className="px-6 py-4">Modified By</th>
                    <th className="px-6 py-4 text-right font-sans">Date Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredHistory.map((log) => {
                    const isPositive = log.quantityChanged > 0;
                    return (
                      <tr key={log._id} className="text-xs hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4.5 font-mono font-bold text-indigo-400">{log.logId}</td>
                        <td className="px-6 py-4.5">
                          <p className="font-semibold text-slate-200">{log.product ? log.product.name : 'Deleted Product'}</p>
                          <p className="text-[9px] text-slate-500 mt-0.5">{log.product?.productId}</p>
                        </td>
                        <td className="px-6 py-4.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.changeType === 'Procurement'
                              ? 'bg-blue-500/10 text-blue-400'
                              : log.changeType === 'Sale'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            {log.changeType}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 font-mono font-bold">
                          <span className={`inline-flex items-center gap-0.5 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                            {Math.abs(log.quantityChanged)}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 font-mono text-slate-500">
                          {log.previousQty} → <span className="text-slate-350 font-bold">{log.newQty}</span>
                        </td>
                        <td className="px-6 py-4.5 text-slate-350 max-w-xs truncate" title={log.reason}>{log.reason}</td>
                        <td className="px-6 py-4.5">
                          <p className="font-semibold text-slate-300">{log.user ? log.user.name : 'System'}</p>
                          <p className="text-[9px] text-slate-500 mt-0.5">{log.user?.role}</p>
                        </td>
                        <td className="px-6 py-4.5 text-right text-slate-400">
                          {new Date(log.date).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* Manual Stock Adjustment Modal */}
      {modalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-all"
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">Perform Inventory Override</h3>
            <p className="text-xs text-slate-400 mb-6">
              Manually increment or decrement stock counts for <span className="text-indigo-400 font-bold">{selectedProduct.name}</span>.
            </p>

            <form onSubmit={handleSubmit(onSubmitAdjustment)} className="space-y-4">
              <input type="hidden" {...register('productId')} />
              
              <div className="p-4 bg-slate-850 border border-slate-800 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">Current Stock</span>
                  <span className="text-2xl font-black text-slate-200 mt-1 inline-block">{selectedProduct.qtyAvailable} units</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-medium text-right">Reorder Level</span>
                  <span className="text-md font-bold text-slate-400 mt-2 inline-block text-right">{selectedProduct.reorderLevel} units</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">
                  Adjustment Value (positive to add, negative to subtract)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 10 or -5"
                  className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                  {...register('adjustmentQuantity', { required: 'Adjustment value is required' })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Reason for Override</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Found damaged packages in aisle 4, or manual stock audit correction"
                  className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
                  {...register('reason', { required: 'Please specify the audit reason' })}
                />
                {errors.reason && <p className="text-[10px] text-red-400 font-bold">{errors.reason.message}</p>}
              </div>

              <div className="flex gap-4 pt-6 border-t border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-slate-100 font-bold rounded-xl text-xs shadow-lg transition-all"
                >
                  Save Override
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
