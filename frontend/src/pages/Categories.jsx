import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { FolderPlus, Pencil, Trash2, Search, X, Check, EyeOff, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null); // null for create, object for edit
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await client.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setCurrentCategory(null);
    reset({
      name: '',
      description: '',
      status: 'Active'
    });
    setErrorMsg('');
    setSuccessMsg('');
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setCurrentCategory(category);
    reset({
      name: category.name,
      description: category.description,
      status: category.status
    });
    setErrorMsg('');
    setSuccessMsg('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (currentCategory) {
        // Edit Category
        await client.put(`/categories/${currentCategory._id}`, data);
        setSuccessMsg('Category updated successfully');
      } else {
        // Create Category
        await client.post('/categories', data);
        setSuccessMsg('Category created successfully');
      }
      fetchCategories();
      setTimeout(() => {
        setModalOpen(false);
        reset();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      setErrorMsg('');
      setSuccessMsg('');
      try {
        await client.delete(`/categories/${id}`);
        setSuccessMsg('Category deleted successfully');
        fetchCategories();
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Failed to delete category');
        // Clear message after 4s
        setTimeout(() => setErrorMsg(''), 4000);
      }
    }
  };

  const toggleStatus = async (category) => {
    const newStatus = category.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await client.put(`/categories/${category._id}`, { ...category, status: newStatus });
      fetchCategories();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  // Filter Categories
  const filteredCategories = categories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(search.toLowerCase()) || 
                          (cat.description && cat.description.toLowerCase().includes(search.toLowerCase())) ||
                          cat.categoryId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' ? true : cat.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Category Catalog</h2>
          <p className="text-xs text-slate-400 mt-1">Configure and manage product categories before creating listings.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-slate-100 font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/10"
        >
          <FolderPlus size={16} />
          <span>Add New Category</span>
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
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by ID, name, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none placeholder:text-slate-600 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-400 whitespace-nowrap">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-36 px-3 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Category Table */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
          <p className="mt-4 text-xs text-slate-500">Retrieving categories...</p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
          No categories found. Click 'Add New Category' above to get started.
        </div>
      ) : (
        <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/50 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Category ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredCategories.map((cat) => (
                  <tr key={cat._id} className="text-xs hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4.5 font-mono font-bold text-indigo-400">{cat.categoryId}</td>
                    <td className="px-6 py-4.5 font-semibold text-slate-200">{cat.name}</td>
                    <td className="px-6 py-4.5 text-slate-400 line-clamp-1 max-w-xs">{cat.description || '—'}</td>
                    <td className="px-6 py-4.5">
                      <button
                        onClick={() => toggleStatus(cat)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                          cat.status === 'Active'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                        }`}
                      >
                        {cat.status}
                      </button>
                    </td>
                    <td className="px-6 py-4.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors inline-flex items-center"
                        title="Edit Category"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(cat._id)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors inline-flex items-center border border-red-500/10"
                        title="Delete Category"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-all"
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">
              {currentCategory ? 'Edit Category' : 'Create Category'}
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              {currentCategory ? 'Modify existing properties' : 'Provide category details. Category names must be unique.'}
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Household Goods"
                  className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
                  {...register('name', { required: 'Category name is required' })}
                />
                {errors.name && <p className="text-[10px] text-red-400 font-bold">{errors.name.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe what items are included in this category..."
                  className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
                  {...register('description')}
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

              <div className="flex gap-4 pt-4 border-t border-slate-800 mt-6">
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
