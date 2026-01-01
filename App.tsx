
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HashRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { SyncMessageType, SyncMessage, CartItem, Order, User, MenuItem, CloudSyncStatus, Branch, Customer, PrinterSettings } from './types';
import { MENU_ITEMS, STAFF_MEMBERS, BRANCHES } from './constants';
import { CloudService } from './services/cloudService';
import POSDashboard from './pages/POSDashboard';
import CustomerView from './pages/CustomerView';
import OnlineCatalog from './pages/OnlineCatalog';
import Login from './pages/Login';
import BackOffice from './pages/BackOffice';

const DEFAULT_PRINTER_SETTINGS: PrinterSettings = {
  autoPrint: true,
  paperSize: '80mm',
  lastConnected: null,
  receiptHeader: 'Arul Restaurant',
  receiptFooter: 'Thank you! Please visit again.'
};

const App: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('arul_pos_menu');
    return saved ? JSON.parse(saved) : MENU_ITEMS;
  });

  const [staffMembers, setStaffMembers] = useState<User[]>(() => {
    const saved = localStorage.getItem('arul_pos_staff');
    return saved ? JSON.parse(saved) : STAFF_MEMBERS;
  });

  const [branches, setBranches] = useState<Branch[]>(() => {
    const saved = localStorage.getItem('arul_pos_branches');
    return saved ? JSON.parse(saved) : BRANCHES;
  });
  
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('arul_pos_customers');
    return saved ? JSON.parse(saved) : [];
  });

  const [orderHistory, setOrderHistory] = useState<Order[]>(() => {
    const saved = localStorage.getItem('arul_pos_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [printerSettings, setPrinterSettings] = useState<PrinterSettings>(() => {
    const saved = localStorage.getItem('arul_pos_printer');
    return saved ? JSON.parse(saved) : DEFAULT_PRINTER_SETTINGS;
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('arul_pos_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('synced');
  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Core Sync Function - Pushes entire database state to Google Sheets
  const triggerSync = useCallback(async () => {
    setSyncStatus('syncing');
    const success = await CloudService.backup({
      menuItems,
      orders: orderHistory,
      staffMembers,
      branches,
      customers,
      printerSettings,
      lastBackup: Date.now(),
      restaurantId: 'arul-rest-001'
    });
    setSyncStatus(success ? 'synced' : 'error');
  }, [menuItems, orderHistory, staffMembers, branches, customers, printerSettings]);

  // "Always Sync" Engine: Debounce to 500ms for "Every Change" response
  useEffect(() => {
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    
    // We sync on any change to critical state
    setSyncStatus('unsaved');
    syncTimeoutRef.current = setTimeout(() => {
      triggerSync();
    }, 500); // 500ms debounce ensures rapid changes are batched but saved almost instantly

    return () => {
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    };
  }, [menuItems, orderHistory, staffMembers, branches, customers, printerSettings, triggerSync]);

  useEffect(() => {
    const channel = new BroadcastChannel('pos_sync_channel');
    const handleMessage = (event: MessageEvent<SyncMessage>) => {
      switch (event.data.type) {
        case SyncMessageType.UPDATE_CART:
          setCart(event.data.payload);
          break;
        case SyncMessageType.COMPLETE_ORDER:
          setLastOrder(event.data.payload);
          setCart([]);
          break;
        case SyncMessageType.CLEAR_CART:
          setCart([]);
          break;
      }
    };
    channel.onmessage = handleMessage;
    return () => channel.close();
  }, []);

  const syncState = useCallback((type: SyncMessageType, payload: any) => {
    const channel = new BroadcastChannel('pos_sync_channel');
    channel.postMessage({ type, payload });
    channel.close();
  }, []);

  const handleUpdateCart = (newCart: CartItem[]) => {
    setCart(newCart);
    syncState(SyncMessageType.UPDATE_CART, newCart);
  };

  const handleSaveCustomer = useCallback((phone: string) => {
    if (!phone || phone.length < 9) return;
    setCustomers(prev => {
      const existingIdx = prev.findIndex(c => c.phone === phone);
      let updated;
      if (existingIdx > -1) {
        updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          lastOrderDate: Date.now(),
          totalOrders: updated[existingIdx].totalOrders + 1
        };
      } else {
        updated = [...prev, {
          id: `cust_${Date.now()}`,
          phone,
          lastOrderDate: Date.now(),
          totalOrders: 1
        }];
      }
      localStorage.setItem('arul_pos_customers', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleCompleteOrder = (order: Order) => {
    const updatedHistory = [order, ...orderHistory];
    setOrderHistory(updatedHistory);
    localStorage.setItem('arul_pos_orders', JSON.stringify(updatedHistory));
    setLastOrder(order);
    setCart([]);
    syncState(SyncMessageType.COMPLETE_ORDER, order);
    
    // Immediate Sale Sync: We don't wait for the debounce here
    triggerSync();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('arul_pos_user');
  };

  const handleUpdatePrinterSettings = (settings: PrinterSettings) => {
    setPrinterSettings(settings);
    localStorage.setItem('arul_pos_printer', JSON.stringify(settings));
  };

  const handleCloudRestore = async () => {
    const data = await CloudService.restore();
    if (data) {
      setMenuItems(data.menuItems);
      setOrderHistory(data.orders);
      setStaffMembers(data.staffMembers || STAFF_MEMBERS);
      setBranches(data.branches || BRANCHES);
      setCustomers(data.customers || []);
      setPrinterSettings(data.printerSettings || DEFAULT_PRINTER_SETTINGS);
      
      localStorage.setItem('arul_pos_menu', JSON.stringify(data.menuItems));
      localStorage.setItem('arul_pos_orders', JSON.stringify(data.orders));
      localStorage.setItem('arul_pos_staff', JSON.stringify(data.staffMembers || STAFF_MEMBERS));
      localStorage.setItem('arul_pos_branches', JSON.stringify(data.branches || BRANCHES));
      localStorage.setItem('arul_pos_customers', JSON.stringify(data.customers || []));
      localStorage.setItem('arul_pos_printer', JSON.stringify(data.printerSettings || DEFAULT_PRINTER_SETTINGS));
      
      setSyncStatus('synced');
      alert("Full Cloud Restore Complete!");
    }
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <nav className="bg-white border-b px-2 md:px-4 py-3 flex items-center justify-between z-50 sticky top-0">
          <div className="flex gap-4 md:gap-6 text-[10px] md:text-xs font-black uppercase tracking-widest overflow-x-auto whitespace-nowrap scrollbar-hide">
            <Link to="/" className="hover:text-blue-600 font-black text-blue-600 flex items-center gap-1">
              <span>💻</span> POS
            </Link>
            <Link to="/customer" className="hover:text-blue-600 flex items-center gap-1">
              <span>🖥️</span> Display
            </Link>
            <Link to="/catalog" className="hover:text-blue-600 flex items-center gap-1 text-gray-400">
              <span>📔</span> Catalog
            </Link>
            {currentUser?.role === 'owner' && (
              <Link to="/back-office" className="hover:text-slate-900 font-black text-slate-800 flex items-center gap-1">
                <span>🏢</span> Back Office
              </Link>
            )}
          </div>
          
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 bg-slate-900 px-4 py-1.5 rounded-full border border-slate-800 shadow-xl">
              <span className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]' : syncStatus === 'syncing' ? 'bg-blue-400 animate-ping' : 'bg-red-400 animate-pulse'}`}></span>
              <span className="text-[10px] font-black text-white uppercase tracking-[0.15em] hidden sm:inline">
                {syncStatus === 'synced' ? 'Live Cloud' : syncStatus === 'syncing' ? 'Backing Up...' : 'Retrying...'}
              </span>
            </div>
          </div>
        </nav>

        <Routes>
          <Route 
            path="/" 
            element={
              currentUser ? (
                <POSDashboard 
                  user={currentUser}
                  menuItems={menuItems}
                  cart={cart} 
                  syncStatus={syncStatus}
                  onUpdateCart={handleUpdateCart} 
                  onCompleteOrder={handleCompleteOrder} 
                  onClearCart={() => setCart([])} 
                  onLogout={handleLogout}
                  onSaveCustomer={handleSaveCustomer}
                />
              ) : (
                <Login staffMembers={staffMembers} onLogin={(u) => {setCurrentUser(u); localStorage.setItem('arul_pos_user', JSON.stringify(u));}} />
              )
            } 
          />
          <Route 
            path="/back-office" 
            element={
              currentUser?.role === 'owner' ? (
                <BackOffice 
                  menuItems={menuItems} 
                  staffMembers={staffMembers}
                  branches={branches}
                  customers={customers}
                  orderHistory={orderHistory}
                  syncStatus={syncStatus}
                  printerSettings={printerSettings}
                  onUpdateMenuItem={(i) => {
                    const newMenu = menuItems.map(item => item.id === i.id ? i : item);
                    setMenuItems(newMenu);
                    localStorage.setItem('arul_pos_menu', JSON.stringify(newMenu));
                  }} 
                  onUpdateStaff={(s) => {
                    const newStaff = staffMembers.map(staff => staff.id === s.id ? s : staff);
                    setStaffMembers(newStaff);
                    localStorage.setItem('arul_pos_staff', JSON.stringify(newStaff));
                  }}
                  onAddBranch={(b) => {
                    const newBranches = [...branches, b];
                    setBranches(newBranches);
                    localStorage.setItem('arul_pos_branches', JSON.stringify(newBranches));
                  }}
                  onUpdateBranch={(b) => {
                    const newBranches = branches.map(br => br.id === b.id ? b : br);
                    setBranches(newBranches);
                    localStorage.setItem('arul_pos_branches', JSON.stringify(newBranches));
                  }}
                  onUpdatePrinterSettings={handleUpdatePrinterSettings}
                  onManualSync={triggerSync}
                  onCloudRestore={handleCloudRestore}
                  onLogout={handleLogout} 
                />
              ) : (
                <Navigate to="/" />
              )
            } 
          />
          <Route path="/customer" element={<CustomerView cart={cart} lastOrder={lastOrder} />} />
          <Route path="/catalog" element={<OnlineCatalog menuItems={menuItems} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </HashRouter>
  );
};

export default App;
