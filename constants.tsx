
import { MenuItem, User, Branch } from './types';

export const BRANCHES: Branch[] = [
  { id: 'b1', name: 'Main Branch (Colombo)', address: 'No 45, Galle Road, Colombo 03', phone: '0112345678', isActive: true },
  { id: 'b2', name: 'Kandy Outlet', address: 'No 12, Dalada Veediya, Kandy', phone: '0812345678', isActive: true },
];

export const STAFF_MEMBERS: User[] = [
  { id: 'u1', name: 'Arul (Owner)', role: 'owner', pin: '8888', branchId: 'b1' },
  { id: 'u2', name: 'Kumar (Colombo)', role: 'staff', pin: '1111', branchId: 'b1' },
  { id: 'u3', name: 'Selvi (Kandy)', role: 'staff', pin: '2222', branchId: 'b2' },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: '1',
    name: 'Egg Kottu',
    category: 'Mains',
    basePrice: 650,
    branchPrices: { 'b1': 650, 'b2': 700 }, // Slightly more expensive in Kandy
    description: 'Stir-fried shredded roti with eggs, vegetables, and aromatic spices.',
    image: 'https://picsum.photos/seed/kottu1/400/300',
    isAvailable: true
  },
  {
    id: '2',
    name: 'Chicken Cheese Kottu',
    category: 'Mains',
    basePrice: 1200,
    branchPrices: { 'b1': 1200, 'b2': 1350 },
    description: 'Shredded roti mixed with chicken and melted creamy cheese.',
    image: 'https://picsum.photos/seed/kottu2/400/300',
    isAvailable: true
  },
  {
    id: '3',
    name: 'Plain Hopper (10pc)',
    category: 'Breakfast/Dinner',
    basePrice: 350,
    branchPrices: { 'b1': 350, 'b2': 300 }, // Cheaper in Kandy
    description: 'Traditional Sri Lankan bowl-shaped pancakes made from rice flour and coconut milk.',
    image: 'https://picsum.photos/seed/hoppers/400/300',
    isAvailable: true
  },
  {
    id: '4',
    name: 'Egg Hopper',
    category: 'Breakfast/Dinner',
    basePrice: 120,
    branchPrices: { 'b1': 120, 'b2': 110 },
    description: 'Bowl-shaped pancake with an egg in the center.',
    image: 'https://picsum.photos/seed/egghopper/400/300',
    isAvailable: true
  },
  {
    id: '5',
    name: 'Pol Sambol',
    category: 'Side Dishes',
    basePrice: 150,
    branchPrices: { 'b1': 150, 'b2': 150 },
    description: 'Fresh coconut relish with chili, onion, and lime.',
    image: 'https://picsum.photos/seed/polsambol/400/300',
    isAvailable: true
  },
  {
    id: '6',
    name: 'Fish Curry',
    category: 'Curries',
    basePrice: 850,
    branchPrices: { 'b1': 850, 'b2': 900 },
    description: 'Srilankan style spicy fish curry with coconut milk.',
    image: 'https://picsum.photos/seed/fishcurry/400/300',
    isAvailable: true
  },
  {
    id: '7',
    name: 'Watalappam',
    category: 'Dessert',
    basePrice: 450,
    branchPrices: { 'b1': 450, 'b2': 480 },
    description: 'Spiced coconut custard with jaggery and cashews.',
    image: 'https://picsum.photos/seed/watalappam/400/300',
    isAvailable: true
  },
  {
    id: '8',
    name: 'EGB (Elephant Ginger Beer)',
    category: 'Beverages',
    basePrice: 180,
    branchPrices: { 'b1': 180, 'b2': 200 },
    description: 'The authentic Sri Lankan ginger beer.',
    image: 'https://picsum.photos/seed/egb/400/300',
    isAvailable: true
  }
];

export const CATEGORIES = ['All', ...Array.from(new Set(MENU_ITEMS.map(item => item.category)))];

export const LKR_FORMAT = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
});
