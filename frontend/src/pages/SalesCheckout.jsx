import React, { useState, useEffect, useRef } from 'react';
import client from '../api/client';
import { Search, ShoppingCart, Trash2, Plus, Minus, Tag, DollarSign, Receipt, Printer, X, Check, ShieldAlert } from 'lucide-react';

const SalesCheckout = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [amountPaid, setAmountPaid] = useState('');
  
  // Checkout outcomes
  const [checkoutResult, setCheckoutResult] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const printRef = useRef(null);

  const fetchActiveProducts = async () => {
    setLoading(true);
    try {
      const res = await client.get('/products');
      // Only active and stocked products can be sold
      setProducts(res.data.filter(p => p.status === 'Active'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveProducts();
  }, []);

  // Filter products by name, ID, or barcode
  const filteredProducts = products.filter(p => {
    const query = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(query) ||
      p.productId.toLowerCase().includes(query) ||
      p.barcodes.some(b => b.toLowerCase().includes(query))
    );
  });

  const addToCart = (product) => {
    if (product.qtyAvailable === 0) {
      alert('Product is out of stock!');
      return;
    }

    const existingIndex = cart.findIndex(item => item.product._id === product._id);
    if (existingIndex > -1) {
      const item = cart[existingIndex];
      if (item.quantity + 1 > product.qtyAvailable) {
        alert(`Insufficient stock. Only ${product.qtyAvailable} units available.`);
        return;
      }
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    setSearch(''); // Clear search
  };

  const updateCartQty = (index, delta) => {
    const item = cart[index];
    const newQty = item.quantity + delta;
    
    if (newQty <= 0) {
      removeFromCart(index);
      return;
    }
    
    if (newQty > item.product.qtyAvailable) {
      alert(`Insufficient stock. Only ${item.product.qtyAvailable} units available.`);
      return;
    }

    const updated = [...cart];
    updated[index].quantity = newQty;
    setCart(updated);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, idx) => idx !== index));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.sellingPrice * item.quantity), 0);
  const paidVal = Number(amountPaid) || 0;
  const changeDue = paidVal > cartTotal ? paidVal - cartTotal : 0;

  const handleCheckout = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    
    if (cart.length === 0) return;
    if (paidVal < cartTotal) {
      setErrorMsg(`Insufficient payment. Cash received must be at least $${cartTotal.toFixed(2)}`);
      return;
    }

    const payload = {
      items: cart.map(item => ({
        productId: item.product._id,
        quantity: item.quantity
      })),
      amountPaid: paidVal
    };

    try {
      const res = await client.post('/sales', payload);
      setSuccessMsg('Sale completed successfully!');
      setCheckoutResult(res.data);
      setShowReceiptModal(true);
      
      // Reset POS terminal
      setCart([]);
      setAmountPaid('');
      fetchActiveProducts(); // reload stock levels
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Transaction checkout failed');
    }
  };

  const triggerPrint = () => {
    const printContent = printRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    // Inject thermal printer style for prints
    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        body { background: white; color: black; padding: 20px; font-family: monospace; }
        .no-print { display: none !important; }
      }
    `;
    document.head.appendChild(style);
    
    window.print();
    document.head.removeChild(style);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-140px)]">
      
      {/* LEFT PANEL: PRODUCT SEARCH TERMINAL */}
      <div className="lg:col-span-7 flex flex-col space-y-4 h-full overflow-hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-100">POS Sales Register</h2>
          <p className="text-xs text-slate-400 mt-0.5">Scan product barcodes or query product descriptions.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Type barcode or product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
            autoFocus
          />
        </div>

        {/* Products Search List */}
        <div className="flex-1 overflow-y-auto bg-slate-900/20 border border-slate-800 rounded-2xl p-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500">Retrieving active inventory...</div>
          ) : search.trim() === '' ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <ShoppingCart size={36} className="text-slate-600 mb-3" />
              <p className="text-xs font-semibold text-slate-400">POS Standby Mode</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                Scan barcodes or type product identifiers to query prices and add items to transaction lists.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">No active products match search query.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredProducts.map(prod => {
                const isOut = prod.qtyAvailable === 0;
                return (
                  <button
                    key={prod._id}
                    onClick={() => addToCart(prod)}
                    className="p-3.5 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-800 hover:border-indigo-650/30 text-left transition-all flex flex-col justify-between gap-3 group"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition-colors line-clamp-1">{prod.name}</p>
                      <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">{prod.productId}</span>
                    </div>

                    <div className="flex items-center justify-between w-full pt-1">
                      <span className="text-sm font-extrabold text-emerald-400 font-mono">${prod.sellingPrice.toFixed(2)}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${isOut ? 'bg-red-500/10 text-red-400' : 'bg-slate-800 text-slate-400'}`}>
                        {isOut ? 'Out of stock' : `Stock: ${prod.qtyAvailable}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: CART SUMMARY & CHECKOUT */}
      <div className="lg:col-span-5 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden h-full">
        {/* Cart Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Transaction Summary</span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-bold">
            {cart.length} unique items
          </span>
        </div>

        {/* Cart items list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
              <span>Shopping list is empty</span>
            </div>
          ) : (
            cart.map((item, index) => (
              <div key={item.product._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-850 border border-slate-800/40 gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-200 truncate">{item.product.name}</p>
                  <p className="text-[10px] text-emerald-400 font-bold font-mono mt-0.5">${item.product.sellingPrice.toFixed(2)}</p>
                </div>
                
                {/* Quantity adjuster */}
                <div className="flex items-center bg-slate-900 rounded-lg border border-slate-800">
                  <button
                    onClick={() => updateCartQty(index, -1)}
                    className="p-1.5 text-slate-500 hover:text-slate-200 transition-colors"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="px-2 font-mono text-xs font-bold text-slate-350">{item.quantity}</span>
                  <button
                    onClick={() => updateCartQty(index, 1)}
                    className="p-1.5 text-slate-500 hover:text-slate-200 transition-colors"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs font-mono font-bold text-slate-200">${(item.product.sellingPrice * item.quantity).toFixed(2)}</p>
                </div>

                <button
                  onClick={() => removeFromCart(index)}
                  className="p-1.5 text-slate-650 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Checkout Inputs */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2 p-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-[10px]">
              <ShieldAlert size={14} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Subtotal */}
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400 font-bold">Total Due Amount</span>
            <span className="text-2xl font-black text-emerald-400 font-mono">${cartTotal.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400">Cash Received ($)</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="e.g. 50.00"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  disabled={cart.length === 0}
                  className="w-full px-3 py-2 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
                />
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 block">Change Due ($)</span>
              <div className="w-full px-3 py-2 bg-slate-850 border border-slate-800 rounded-xl text-slate-200 text-xs font-mono font-bold flex items-center">
                ${changeDue.toFixed(2)}
              </div>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || paidVal < cartTotal}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-650 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-850 disabled:to-slate-850 disabled:text-slate-600 text-slate-150 font-bold rounded-xl text-sm transition-all shadow-lg"
          >
            Complete Cash Sale
          </button>
        </div>
      </div>

      {/* RECEIPT MODAL (Thermal Receipt format) */}
      {showReceiptModal && checkoutResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-all no-print"
            >
              <X size={16} />
            </button>

            {/* Thermal Printable Container */}
            <div ref={printRef} className="bg-white text-slate-950 p-6 rounded-lg font-mono text-xs shadow-inner leading-relaxed">
              <div className="text-center border-b border-dashed border-slate-400 pb-4">
                <span className="text-lg font-black tracking-widest block">👑 CROWN STORES</span>
                <span className="text-[10px] text-slate-600 block mt-1">{checkoutResult.branch || 'Main Branch'}</span>
                <span className="text-[9px] text-slate-500 block">Customer Checkout Receipt</span>
              </div>

              {/* metadata */}
              <div className="py-3 border-b border-dashed border-slate-400 space-y-1 text-[10px] text-slate-700">
                <div className="flex justify-between">
                  <span>RECEIPT NO:</span>
                  <span className="font-bold">{checkoutResult.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>SALE ID:</span>
                  <span>{checkoutResult.saleId}</span>
                </div>
                <div className="flex justify-between">
                  <span>DATE/TIME:</span>
                  <span>{new Date(checkoutResult.date).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>CASHIER:</span>
                  <span>{checkoutResult.salesAgent?.name || 'Agent'}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="py-3 border-b border-dashed border-slate-400 space-y-2">
                {checkoutResult.items.map((item, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between text-slate-900 font-bold">
                      <span>{item.product?.name || 'Product'}</span>
                      <span>${item.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="text-[10px] text-slate-600 flex gap-2">
                      <span>Qty: {item.quantity}</span>
                      <span>@</span>
                      <span>${item.unitPrice.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Calculations Summary */}
              <div className="py-3 space-y-1 text-slate-900 font-bold">
                <div className="flex justify-between text-sm">
                  <span>GRAND TOTAL:</span>
                  <span>${checkoutResult.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-700 font-normal">
                  <span>CASH PAID:</span>
                  <span>${checkoutResult.amountPaid.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-700 font-normal">
                  <span>CHANGE RETURNED:</span>
                  <span>${checkoutResult.changeDue.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center border-t border-dashed border-slate-400 pt-4 mt-2">
                <p className="text-[10px] text-slate-650">Thank you for shopping at Crown Stores!</p>
                <p className="text-[8px] text-slate-500 mt-1">CSRMS POS System</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mt-6 no-print">
              <button
                onClick={() => setShowReceiptModal(false)}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-350 text-xs font-bold rounded-lg transition-all"
              >
                Close POS
              </button>
              <button
                onClick={triggerPrint}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-xs font-bold rounded-lg transition-all inline-flex items-center justify-center gap-1"
              >
                <Printer size={14} />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesCheckout;
