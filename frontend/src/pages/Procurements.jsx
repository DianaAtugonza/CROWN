import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { Truck, Search, Plus, Calendar, X, AlertCircle, Check, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';

const Procurements = () => {
  const { user } = useAuth();
  const [procurements, setProcurements] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();
  
  const isManager = user?.role === 'BranchManager';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [procRes, prodRes] = await Promise.all([
        client.get('/procurements'),
        client.get('/products')
      ]);
      setProcurements(procRes.data);
      // Only active products can be procured
      setProducts(prodRes.data.filter(p => p.status === 'Active'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openRecordModal = () => {
    if (products.length === 0) {
      alert('Please create at least one Active Product in the catalog before recording procurements.');
      return;
    }
    setSelectedProduct(products[0]);
    reset({
      productId: products[0]?._id || '',
      supplierName: '',
      quantityReceived: 1,
      costPrice: products[0]?.costPrice || 0.0,
      branch: user?.branch || 'Main Branch',
      dateReceived: new Date().toISOString().substring(0, 10)
    });
    setErrorMsg('');
    setSuccessMsg('');
    setModalOpen(true);
  };

  const handleProductChange = (prodId) => {
    const prod = products.find(p => p._id === prodId);
    if (prod) {
      setSelectedProduct(prod);
      setValue('costPrice', prod.costPrice);
    }
  };

  const onSubmit = async (data) => {
    setErrorMsg('');
    setSuccessMsg('');
    
    const payload = {
      ...data,
      quantityReceived: Number(data.quantityReceived),
      costPrice: Number(data.costPrice)
    };

    try {
      await client.post('/procurements', payload);
      setSuccessMsg('Procurement logged successfully! Inventory stock levels updated.');
      fetchData();
      setTimeout(() => {
        setModalOpen(false);
        reset();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to record procurement');
    }
  };

  // Filter procurements
  const filteredProcurements = procurements.filter(p => {
    const matchesSearch = 
      (p.supplierName && p.supplierName.toLowerCase().includes(search.toLowerCase())) ||
      (p.product && p.product.name.toLowerCase().includes(search.toLowerCase())) ||
      (p.product && p.product.productId.toLowerCase().includes(search.toLowerCase())) ||
      p.procurementId.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const totalProcuredSum = filteredProcurements.reduce((sum, p) => sum + (p.quantityReceived * p.costPrice), 0);
  const totalQuantitySum = filteredProcurements.reduce((sum, p) => sum + p.quantityReceived, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Procurements & Logistics</h2>
          <p className="text-xs text-slate-400 mt-1">Receive stock, record supplier invoices, and audit historical purchases.</p>
        </div>
        {isManager && (
          <button
            onClick={openRecordModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-slate-100 font-bold rounded-xl text-sm transition-all shadow-lg"
          >
            <Plus size={16} />
            <span>Record New Delivery</span>
          </button>
        )}
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Aggregate Purchase Cost</span>
            <span className="text-2xl font-bold text-slate-200 mt-1.5 inline-block">${totalProcuredSum.toFixed(2)}</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Truck size={20} />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Total Items Procured</span>
            <span className="text-2xl font-bold text-slate-200 mt-1.5 inline-block">{totalQuantitySum} units</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Calendar size={20} />
          </div>
        </div>
      </div>

      {/* Global Alerts */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span className="text-xs font-semibold">{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-start gap-2.5 p-4 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl">
          <Check size={18} className="shrink-0 mt-0.5" />
          <span className="text-xs font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Search Filter */}
      <div className="relative bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
        <Search size={16} className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Filter by invoice ID, supplier, or product name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none placeholder:text-slate-650 transition-all"
        />
      </div>

      {/* Procurements List */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
          <p className="mt-4 text-xs text-slate-500">Retrieving purchase history logs...</p>
        </div>
      ) : filteredProcurements.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
          No procurements logged matching your active criteria.
        </div>
      ) : (
        <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/50 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Procurement ID</th>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Supplier</th>
                  <th className="px-6 py-4">Qty Received</th>
                  <th className="px-6 py-4">Unit Cost</th>
                  <th className="px-6 py-4">Total Value</th>
                  <th className="px-6 py-4 text-right">Date Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredProcurements.map((p) => {
                  const itemValue = p.quantityReceived * p.costPrice;
                  return (
                    <tr key={p._id} className="text-xs hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4.5 font-mono font-bold text-indigo-400">{p.procurementId}</td>
                      <td className="px-6 py-4.5">
                        <div>
                          <p className="font-semibold text-slate-200">{p.product ? p.product.name : 'Deleted Product'}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{p.product?.productId}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4.5 text-slate-350">{p.supplierName}</td>
                      <td className="px-6 py-4.5 font-mono font-semibold text-slate-300">{p.quantityReceived}</td>
                      <td className="px-6 py-4.5 font-mono text-slate-400">${p.costPrice.toFixed(2)}</td>
                      <td className="px-6 py-4.5 font-mono font-bold text-emerald-400">${itemValue.toFixed(2)}</td>
                      <td className="px-6 py-4.5 text-right text-slate-400">{new Date(p.dateReceived).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Procurement Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-all"
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">Record Delivery Shipment</h3>
            <p className="text-xs text-slate-400 mb-6">
              Recalibrate catalog stocks. Completing this form automatically increments inventory quantities.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Select Product</label>
                <select
                  className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                  {...register('productId', { required: 'Please select a product' })}
                  onChange={(e) => handleProductChange(e.target.value)}
                >
                  {products.map(prod => (
                    <option key={prod._id} value={prod._id}>{prod.name} ({prod.productId})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Supplier Name</label>
                <input
                  type="text"
                  placeholder="e.g. Coca-Cola Distributors"
                  className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                  {...register('supplierName', { required: 'Supplier name is required' })}
                />
                {errors.supplierName && <p className="text-[10px] text-red-400 font-bold">{errors.supplierName.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Quantity Received</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 50"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                    {...register('quantityReceived', { required: 'Quantity is required', min: 1 })}
                  />
                  {errors.quantityReceived && <p className="text-[10px] text-red-400 font-bold">{errors.quantityReceived.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Purchase Cost Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                    {...register('costPrice', { required: 'Cost price is required', min: 0 })}
                  />
                  {errors.costPrice && <p className="text-[10px] text-red-400 font-bold">{errors.costPrice.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Branch Location</label>
                  <input
                    type="text"
                    disabled
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-500 text-xs focus:outline-none transition-all"
                    {...register('branch')}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Date Received</label>
                  <input
                    type="date"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                    {...register('dateReceived')}
                  />
                </div>
              </div>

              {selectedProduct && (
                <div className="p-3 bg-slate-850 border border-slate-800 rounded-xl flex items-start gap-2.5 mt-2">
                  <Info size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-400 block leading-normal">
                      Current stock: <span className="text-slate-200 font-bold">{selectedProduct.qtyAvailable}</span> units. 
                      Completing this logs a purchase total of <span className="text-slate-200 font-bold">${(selectedProduct.qtyAvailable * selectedProduct.costPrice).toFixed(2)}</span>.
                    </span>
                  </div>
                </div>
              )}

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
                  Save & Add Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Procurements;
