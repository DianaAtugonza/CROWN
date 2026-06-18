import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { PackagePlus, Pencil, Trash2, Search, X, Check, AlertCircle, Plus, Info, Tag } from 'lucide-react';
import { useForm } from 'react-hook-form';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [barcodesList, setBarcodesList] = useState([]);
  const [newBarcode, setNewBarcode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchProductsAndCategories = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        client.get('/products'),
        client.get('/categories')
      ]);
      setProducts(prodRes.data);
      // Only active categories should be selectable when creating products
      setCategories(catRes.data.filter(c => c.status === 'Active'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndCategories();
  }, []);

  const openCreateModal = () => {
    if (categories.length === 0) {
      alert('Please create at least one Active Category before creating products.');
      return;
    }
    setCurrentProduct(null);
    setBarcodesList([]);
    setNewBarcode('');
    reset({
      name: '',
      categoryId: categories[0]?._id || '',
      description: '',
      costPrice: 0.0,
      sellingPrice: 0.0,
      qtyAvailable: 0,
      reorderLevel: 10,
      status: 'Active'
    });
    setErrorMsg('');
    setSuccessMsg('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setCurrentProduct(product);
    setBarcodesList(product.barcodes || []);
    setNewBarcode('');
    reset({
      name: product.name,
      categoryId: product.category?._id || '',
      description: product.description,
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      qtyAvailable: product.qtyAvailable,
      reorderLevel: product.reorderLevel,
      status: product.status
    });
    setErrorMsg('');
    setSuccessMsg('');
    setModalOpen(true);
  };

  const addBarcode = () => {
    const trimmed = newBarcode.trim();
    if (trimmed && !barcodesList.includes(trimmed)) {
      setBarcodesList([...barcodesList, trimmed]);
      setNewBarcode('');
    }
  };

  const removeBarcode = (indexToRemove) => {
    setBarcodesList(barcodesList.filter((_, idx) => idx !== indexToRemove));
  };

  const onSubmit = async (data) => {
    setErrorMsg('');
    setSuccessMsg('');
    
    const payload = {
      ...data,
      barcodes: barcodesList,
      costPrice: Number(data.costPrice),
      sellingPrice: Number(data.sellingPrice),
      qtyAvailable: Number(data.qtyAvailable),
      reorderLevel: Number(data.reorderLevel)
    };

    try {
      if (currentProduct) {
        await client.put(`/products/${currentProduct._id}`, payload);
        setSuccessMsg('Product updated successfully');
      } else {
        await client.post('/products', payload);
        setSuccessMsg('Product created successfully');
      }
      fetchProductsAndCategories();
      setTimeout(() => {
        setModalOpen(false);
        reset();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setErrorMsg('');
      try {
        await client.delete(`/products/${id}`);
        setSuccessMsg('Product deleted successfully');
        fetchProductsAndCategories();
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Failed to delete product');
        setTimeout(() => setErrorMsg(''), 4000);
      }
    }
  };

  const toggleStatus = async (product) => {
    const newStatus = product.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await client.put(`/products/${product._id}`, { status: newStatus });
      fetchProductsAndCategories();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.productId.toLowerCase().includes(search.toLowerCase()) ||
      p.barcodes.some(b => b.toLowerCase().includes(search.toLowerCase()));
      
    const matchesCategory = categoryFilter === 'All' ? true : p.category?._id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Product Inventory Catalog</h2>
          <p className="text-xs text-slate-400 mt-1">Configure retail stock, modify pricing matrices, and specify scanning barcodes.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-slate-100 font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/10"
        >
          <PackagePlus size={16} />
          <span>Add New Product</span>
        </button>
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

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by ID, name, or barcode scanner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none placeholder:text-slate-600 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
          <span className="text-xs font-bold text-slate-400 whitespace-nowrap">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full md:w-48 px-3 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
          >
            <option value="All">All Categories</option>
            {categories.map(cat => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Table */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
          <p className="mt-4 text-xs text-slate-500">Retrieving catalog products...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
          No products matched the active filter queries.
        </div>
      ) : (
        <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/50 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Product ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Prices (Cost / Sell)</th>
                  <th className="px-6 py-4">Quantity Available</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredProducts.map((p) => {
                  const isLow = p.qtyAvailable <= p.reorderLevel;
                  const isOut = p.qtyAvailable === 0;
                  
                  return (
                    <tr key={p._id} className="text-xs hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4.5 font-mono font-bold text-indigo-400">{p.productId}</td>
                      <td className="px-6 py-4.5">
                        <div>
                          <p className="font-semibold text-slate-200">{p.name}</p>
                          {p.barcodes?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {p.barcodes.map(b => (
                                <span key={b} className="inline-flex items-center gap-0.5 px-1 py-0.2 bg-slate-800 text-slate-400 rounded text-[9px] font-mono">
                                  <Tag size={8} /> {b}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4.5 text-slate-400">{p.category?.name || 'Unassigned'}</td>
                      <td className="px-6 py-4.5 font-mono">
                        <span className="text-red-400">${p.costPrice.toFixed(2)}</span>
                        <span className="text-slate-500 mx-1">/</span>
                        <span className="text-emerald-400 font-bold">${p.sellingPrice.toFixed(2)}</span>
                      </td>
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold font-mono ${isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-slate-200'}`}>
                            {p.qtyAvailable}
                          </span>
                          {isOut ? (
                            <span className="px-1.5 py-0.2 text-[8px] font-extrabold uppercase bg-red-500/10 text-red-400 border border-red-500/20 rounded">Out</span>
                          ) : isLow ? (
                            <span className="px-1.5 py-0.2 text-[8px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">Low</span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-6 py-4.5">
                        <button
                          onClick={() => toggleStatus(p)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                            p.status === 'Active'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="px-6 py-4.5 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors inline-flex items-center"
                          title="Edit Product Details & Prices"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors inline-flex items-center border border-red-500/10"
                          title="Delete Product"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative my-8">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-all"
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">
              {currentProduct ? 'Modify Product Catalog' : 'Add Product to Catalog'}
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Establish retail identifiers, pricing margins, and custom scanner barcodes.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Product Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Diet Coke 500ml"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                    {...register('name', { required: 'Product name is required' })}
                  />
                  {errors.name && <p className="text-[10px] text-red-400 font-bold">{errors.name.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Category</label>
                  <select
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                    {...register('categoryId')}
                  >
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Description</label>
                <textarea
                  rows={2}
                  placeholder="Details concerning sizing, brand, packaging..."
                  className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                  {...register('description')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Cost Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                    {...register('costPrice', { required: 'Cost price is required', min: 0 })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Selling Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                    {...register('sellingPrice', { required: 'Selling price is required', min: 0 })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Initial Stock</label>
                  <input
                    type="number"
                    disabled={!!currentProduct}
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all disabled:opacity-50"
                    {...register('qtyAvailable')}
                  />
                  {currentProduct && (
                    <span className="text-[9px] text-slate-500 flex items-center gap-0.5 mt-0.5">
                      <Info size={10} /> Procurements adjust quantities
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Reorder Level</label>
                  <input
                    type="number"
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                    {...register('reorderLevel')}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Status</label>
                  <select
                    className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
                    {...register('status')}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Barcode Tag field */}
              <div className="space-y-1 border-t border-slate-800 pt-4">
                <label className="text-xs font-semibold text-slate-400">Manage Barcodes</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Scan barcode or type digits..."
                    value={newBarcode}
                    onChange={(e) => setNewBarcode(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addBarcode();
                      }
                    }}
                    className="flex-1 px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={addBarcode}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-350 text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1 border border-slate-750"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>

                {/* Display barcode badges */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {barcodesList.length === 0 ? (
                    <span className="text-[10px] text-slate-500 italic">No barcodes assigned to product yet.</span>
                  ) : (
                    barcodesList.map((barcode, idx) => (
                      <span
                        key={barcode}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-850 border border-slate-800 rounded-lg text-slate-300 font-mono text-xs"
                      >
                        <span>{barcode}</span>
                        <button
                          type="button"
                          onClick={() => removeBarcode(idx)}
                          className="text-slate-500 hover:text-red-400 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))
                  )}
                </div>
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
                  Save Product
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
