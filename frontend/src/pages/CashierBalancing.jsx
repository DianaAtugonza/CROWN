import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { Scale, Check, AlertTriangle, Search, X, Calendar, ClipboardCheck, ArrowUpRight } from 'lucide-react';
import { useForm } from 'react-hook-form';

const CashierBalancing = () => {
  const { user } = useAuth();
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().substring(0, 10));
  
  // Agent state (for self balancing)
  const [agentSummary, setAgentSummary] = useState(null);
  
  // Manager Modal state
  const [reconcileModalOpen, setReconcileModalOpen] = useState(false);
  const [activeReconciliation, setActiveReconciliation] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { register: registerSubmit, handleSubmit: handleSubmitSubmit, reset: resetSubmit } = useForm();
  const { register: registerVerify, handleSubmit: handleSubmitVerify, reset: resetVerify } = useForm();

  const isManager = user?.role === 'BranchManager';

  const fetchReconciliations = async () => {
    setLoading(true);
    try {
      if (isManager) {
        // Fetch balancing summaries for all cashiers on selected date
        const res = await client.get(`/cashier-balancing/summary?date=${selectedDate}`);
        setSummaries(res.data);
      } else {
        // Fetch own summary for selected date
        const res = await client.get(`/cashier-balancing/summary?date=${selectedDate}`);
        // Find self summary
        const selfSummary = res.data.find(s => s.cashier._id === user._id);
        setAgentSummary(selfSummary || null);
      }
    } catch (err) {
      console.error('Error fetching balancing records', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReconciliations();
  }, [selectedDate, isManager]);

  // Agent submits own cash
  const onAgentSubmit = async (data) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await client.post('/cashier-balancing/submit', {
        cashierId: user._id,
        date: selectedDate,
        cashSubmitted: Number(data.cashSubmitted),
        notes: data.notes
      });
      setSuccessMsg('Cash submission recorded successfully! Awaiting Manager approval.');
      fetchReconciliations();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit cashier balance');
    }
  };

  // Manager opens verify modal
  const openReconcileModal = (row) => {
    setActiveReconciliation(row);
    resetVerify({
      cashSubmitted: row.balancing ? row.balancing.cashSubmitted : row.totalSalesAmount,
      notes: row.balancing ? row.balancing.notes : ''
    });
    setErrorMsg('');
    setSuccessMsg('');
    setReconcileModalOpen(true);
  };

  // Manager submits verification & variance
  const onManagerVerify = async (data) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      // 1. Submit/Update the balancing record first
      const resSubmit = await client.post('/cashier-balancing/submit', {
        cashierId: activeReconciliation.cashier._id,
        date: selectedDate,
        cashSubmitted: Number(data.cashSubmitted),
        notes: data.notes
      });
      
      const balancingRecordId = resSubmit.data._id;
      
      // 2. Approve the balancing record
      await client.put(`/cashier-balancing/${balancingRecordId}/approve`);
      
      setSuccessMsg('Daily cashier closing approved successfully! Variances locked.');
      fetchReconciliations();
      setTimeout(() => {
        setReconcileModalOpen(false);
      }, 1000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to approve cashier balance');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Cashier Reconciliation</h2>
          <p className="text-xs text-slate-400 mt-1">Audit daily cash transactions, calculate variances, and approve shift close-outs.</p>
        </div>
        
        {/* Date Selector */}
        <div className="flex items-center gap-2 bg-slate-900/50 p-2 border border-slate-800 rounded-xl">
          <Calendar size={14} className="text-slate-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent border-none text-xs text-slate-350 focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <span className="text-xs font-semibold">{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl">
          <Check size={18} className="shrink-0 mt-0.5" />
          <span className="text-xs font-semibold">{successMsg}</span>
        </div>
      )}

      {/* SALES AGENT: SUBMIT CASH FORM */}
      {!isManager && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/40 border border-slate-800 shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-6">Today's POS Sales Data</h3>
              
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 flex justify-between items-center">
                  <span className="text-xs text-slate-400 font-semibold">Registered POS Sales</span>
                  <span className="text-lg font-black text-slate-200 font-mono">${agentSummary?.totalSalesAmount.toFixed(2) || '0.00'}</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 flex justify-between items-center">
                  <span className="text-xs text-slate-400 font-semibold">Shift Transactions</span>
                  <span className="text-sm font-bold text-slate-200 font-mono">{agentSummary?.totalTransactions || 0} checks</span>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-slate-850/50 border border-slate-800 flex items-start gap-2 text-[10px] text-slate-450 leading-relaxed">
              <ClipboardCheck size={14} className="text-indigo-400 shrink-0 mt-0.5" />
              <span>Verify that all cash and receipt rolls are counted before submitting details to manager for balancing.</span>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/40 border border-slate-800 shadow-xl">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-6">Submit Cash Collection</h3>
            
            {agentSummary?.balancing?.status === 'Approved' ? (
              <div className="py-12 text-center bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                <Check size={36} className="text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-200">Balancing Approved</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Manager approved your closing balance ($${agentSummary.balancing.cashSubmitted.toFixed(2)}).
                </p>
              </div>
            ) : agentSummary?.balancing?.status === 'Pending' ? (
              <div className="py-12 text-center bg-amber-500/5 border border-amber-500/10 rounded-xl">
                <ClipboardCheck size={36} className="text-amber-500 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-200">Reconciliation Pending</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Submitted cash: ${agentSummary.balancing.cashSubmitted.toFixed(2)}. Awaiting Manager verification.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitSubmit(onAgentSubmit)} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Total Cash Counted ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Enter physical cash amount in register"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                    required
                    {...registerSubmit('cashSubmitted')}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Cashier Comments / Explanations</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Received $1.00 extra tip, or drawer correction notes..."
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
                    {...registerSubmit('notes')}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-slate-100 font-bold rounded-xl text-xs shadow-lg transition-all pt-4"
                >
                  Submit Balance Sheet
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MANAGER: RECONCILIATION DASHBOARD */}
      {isManager && (
        <div className="bg-slate-900/30 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="py-20 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
              <p className="mt-4 text-xs text-slate-500">Retrieving cashier records...</p>
            </div>
          ) : summaries.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
              No sales records or active cashier shifts on this date.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/50 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Cashier Agent</th>
                    <th className="px-6 py-4">Branch</th>
                    <th className="px-6 py-4 font-mono">System Sales</th>
                    <th className="px-6 py-4 font-mono">Submitted Cash</th>
                    <th className="px-6 py-4 font-mono">Variance</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {summaries.map((row) => {
                    const status = row.balancing ? row.balancing.status : 'No Submission';
                    const variance = row.balancing ? row.balancing.variance : 0;
                    
                    return (
                      <tr key={row.cashier._id} className="text-xs hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4.5">
                          <p className="font-semibold text-slate-200">{row.cashier.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{row.cashier.username}</p>
                        </td>
                        <td className="px-6 py-4.5 text-slate-450">{row.cashier.branch}</td>
                        <td className="px-6 py-4.5 font-mono font-semibold text-slate-300">${row.totalSalesAmount.toFixed(2)}</td>
                        <td className="px-6 py-4.5 font-mono">
                          {row.balancing ? `$${row.balancing.cashSubmitted.toFixed(2)}` : '—'}
                        </td>
                        <td className="px-6 py-4.5 font-mono font-bold">
                          {row.balancing ? (
                            <span className={variance === 0 ? 'text-slate-350' : variance > 0 ? 'text-emerald-400' : 'text-red-400'}>
                              {variance > 0 ? '+' : ''}
                              {variance.toFixed(2)}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="px-6 py-4.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            status === 'Approved'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : status === 'Pending'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-slate-800 text-slate-500 border border-slate-700/50'
                          }`}>
                            {status}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 text-right">
                          <button
                            onClick={() => openReconcileModal(row)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-750 text-[11px] transition-colors"
                          >
                            {status === 'Approved' ? 'View Details' : 'Verify & Approve'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MANAGER RECONCILE MODAL */}
      {reconcileModalOpen && activeReconciliation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setReconcileModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-all"
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">Reconcile Cashier Register</h3>
            <p className="text-xs text-slate-400 mb-6">
              Compare cashier input with registered system transactions for <span className="text-indigo-400 font-bold">{activeReconciliation.cashier.name}</span>.
            </p>

            <form onSubmit={handleSubmitVerify(onManagerVerify)} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-850 border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 block font-bold">SYSTEM SALES REGISTER</span>
                  <span className="text-xl font-bold text-slate-200 font-mono mt-1.5 inline-block">
                    ${activeReconciliation.totalSalesAmount.toFixed(2)}
                  </span>
                </div>

                <div className="p-4 bg-slate-850 border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 block font-bold">TOTAL TRANSACTIONS</span>
                  <span className="text-xl font-bold text-slate-200 font-mono mt-1.5 inline-block">
                    {activeReconciliation.totalTransactions} bills
                  </span>
                </div>
              </div>

              {activeReconciliation.balancing?.status === 'Approved' ? (
                <div className="space-y-3">
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                    <p className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Check size={14} className="text-emerald-500" />
                      <span>Balancing Approved & Closed</span>
                    </p>
                    <div className="text-[10px] text-slate-400 mt-2 space-y-1">
                      <p>Cash Verified: ${activeReconciliation.balancing.cashSubmitted.toFixed(2)}</p>
                      <p>Discrepancy Variance: ${activeReconciliation.balancing.variance.toFixed(2)}</p>
                      {activeReconciliation.balancing.approvedBy && (
                        <p>Approved By: {activeReconciliation.balancing.approvedBy.name}</p>
                      )}
                    </div>
                  </div>
                  
                  {activeReconciliation.balancing.notes && (
                    <div className="p-3 bg-slate-850 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold block">Cashier comments:</span>
                      <p className="text-xs text-slate-350 mt-1 italic">"{activeReconciliation.balancing.notes}"</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Verified Cash Received ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Input physical cash to balance"
                      className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                      {...registerVerify('cashSubmitted')}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Reconciliation Notes</label>
                    <textarea
                      rows={2}
                      placeholder="Input audit results or override justifications..."
                      className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
                      {...registerVerify('notes')}
                    />
                  </div>

                  {activeReconciliation.balancing?.notes && (
                    <div className="p-3 bg-slate-850 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold block">Cashier comments:</span>
                      <p className="text-xs text-slate-350 mt-1 italic">"{activeReconciliation.balancing.notes}"</p>
                    </div>
                  )}

                  <div className="flex gap-4 pt-4 border-t border-slate-800 mt-6">
                    <button
                      type="button"
                      onClick={() => setReconcileModalOpen(false)}
                      className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-650 hover:from-emerald-500 hover:to-teal-500 text-slate-100 font-bold rounded-xl text-xs shadow-lg transition-all"
                    >
                      Approve & Lock Closing
                    </button>
                  </div>
                </div>
              )}

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierBalancing;
