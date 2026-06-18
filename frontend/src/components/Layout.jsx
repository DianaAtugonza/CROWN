import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import {
  LayoutDashboard,
  FolderTree,
  Package,
  ShoppingCart,
  Truck,
  Archive,
  Scale,
  BarChart3,
  LogOut,
  Bell,
  User,
  Shield,
  Menu,
  X,
  AlertTriangle
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  // Fetch low stock items for managers/directors
  const isManagerOrDirector = user?.role === 'BranchManager' || user?.role === 'Director';
  
  useEffect(() => {
    if (isManagerOrDirector && user?.role !== 'Director') { // Directors are view-only, but managers definitely need alerts
      const fetchLowStock = async () => {
        try {
          const res = await client.get('/inventory/low-stock');
          setLowStockItems(res.data);
          setLowStockCount(res.data.length);
        } catch (error) {
          console.error('Failed to fetch low stock alerts', error);
        }
      };

      fetchLowStock();
      const interval = setInterval(fetchLowStock, 60000); // refresh every 60s
      return () => clearInterval(interval);
    }
  }, [isManagerOrDirector, user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['Director', 'BranchManager', 'SalesAgent']
    },
    {
      name: 'Categories',
      path: '/categories',
      icon: FolderTree,
      roles: ['BranchManager']
    },
    {
      name: 'Products',
      path: '/products',
      icon: Package,
      roles: ['BranchManager']
    },
    {
      name: 'POS Checkout',
      path: '/sales',
      icon: ShoppingCart,
      roles: ['SalesAgent']
    },
    {
      name: 'Procurements',
      path: '/procurements',
      icon: Truck,
      roles: ['BranchManager', 'Director']
    },
    {
      name: 'Inventory',
      path: '/inventory',
      icon: Archive,
      roles: ['BranchManager', 'Director']
    },
    {
      name: 'Cashier Balancing',
      path: '/cashier-balancing',
      icon: Scale,
      roles: ['BranchManager', 'SalesAgent']
    },
    {
      name: 'Reports & Analytics',
      path: '/reports',
      icon: BarChart3,
      roles: ['BranchManager', 'Director']
    }
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role));

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Director':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'BranchManager':
        return 'bg-brandIndigo/10 text-brandIndigo border border-brandIndigo/20';
      case 'SalesAgent':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar for desktop */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Brand Logo */}
        <div className="flex items-center justify-between h-16 px-6 bg-slate-900 border-b border-slate-800">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">👑</span>
            <span className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">CROWN STORES</span>
          </Link>
          <button className="lg:hidden text-slate-400 hover:text-slate-100" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* User Profile Summary */}
        <div className="p-4 mx-4 my-4 rounded-xl bg-slate-800/40 border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400">
              <User size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200 line-clamp-1">{user?.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${getRoleBadgeColor(user?.role)}`}>
                  {user?.role === 'BranchManager' ? 'Manager' : user?.role}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full gap-2 px-4 py-2.5 text-sm font-medium text-red-400 rounded-lg hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content wrapper */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top Navbar */}
        <header className="flex items-center justify-between h-16 px-6 bg-slate-900/50 backdrop-blur border-b border-slate-800">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-slate-400 hover:text-slate-100" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <h1 className="text-sm md:text-base font-semibold text-slate-300">
              {user?.branch} Operational Portal
            </h1>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Notification Dropdown for Manager Low-Stock alerts */}
            {isManagerOrDirector && user?.role === 'BranchManager' && (
              <div className="relative">
                <button
                  onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
                  className="relative p-2 text-slate-400 hover:text-slate-100 transition-colors rounded-lg hover:bg-slate-800"
                >
                  <Bell size={20} className={lowStockCount > 0 ? 'animate-bounce text-amber-400' : ''} />
                  {lowStockCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-slate-950">
                      {lowStockCount}
                    </span>
                  )}
                </button>

                {showNotificationDropdown && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-900 border border-slate-800 shadow-xl z-50 py-2">
                    <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                      <span className="font-semibold text-sm text-slate-200">Stock Notifications</span>
                      {lowStockCount > 0 && (
                        <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-semibold">
                          {lowStockCount} Low Stock
                        </span>
                      )}
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {lowStockItems.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-500">
                          All items adequately stocked!
                        </div>
                      ) : (
                        lowStockItems.map((item) => (
                          <div
                            key={item._id}
                            className="p-3 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors flex items-start gap-2.5 cursor-pointer"
                            onClick={() => {
                              setShowNotificationDropdown(false);
                              navigate('/inventory');
                            }}
                          >
                            <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-semibold text-slate-300">{item.name}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                Stock: <span className="text-red-400 font-bold">{item.qtyAvailable}</span> (Reorder level: {item.reorderLevel})
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Profile Summary Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/40 border border-slate-800">
              <Shield size={14} className="text-indigo-400" />
              <span className="text-xs font-medium text-slate-300">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Page Body View */}
        <main className="flex-1 overflow-y-auto bg-slate-950 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
