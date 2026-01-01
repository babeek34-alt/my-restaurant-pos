
export type UserRole = 'owner' | 'staff';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  pin: string;
  branchId: string; // Every user belongs to a branch
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
}

export interface Customer {
  id: string;
  phone: string;
  name?: string;
  lastOrderDate: number;
  totalOrders: number;
}

export interface PrinterSettings {
  autoPrint: boolean;
  paperSize: '58mm' | '80mm';
  lastConnected: number | null;
  receiptHeader: string;
  receiptFooter: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  basePrice: number; // Default price
  branchPrices: Record<string, number>; // Overrides per branch { [branchId]: price }
  image: string;
  description: string;
  isAvailable: boolean;
}

export interface CartItem extends Omit<MenuItem, 'basePrice'> {
  quantity: number;
  price: number; // The specific price used for this item in this transaction
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  timestamp: number;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  staffId: string;
  branchId: string;
  customerPhone?: string;
}

export enum SyncMessageType {
  UPDATE_CART = 'UPDATE_CART',
  COMPLETE_ORDER = 'COMPLETE_ORDER',
  CLEAR_CART = 'CLEAR_CART'
}

export interface SyncMessage {
  type: SyncMessageType;
  payload: any;
}

export type CloudSyncStatus = 'synced' | 'syncing' | 'error' | 'unsaved';

export interface CloudBackupData {
  menuItems: MenuItem[];
  orders: Order[];
  staffMembers: User[];
  branches: Branch[];
  customers: Customer[];
  printerSettings: PrinterSettings;
  lastBackup: number;
  restaurantId: string;
}
