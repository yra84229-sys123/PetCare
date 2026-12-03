/**
 * Local-first data store for the extended Customer & Admin dashboard sections.
 * Keeps existing Firebase PetCareDB intact while supporting services, products,
 * orders, health records, adoption requests, notifications, and settings
 * without failing on restrictive Firestore rules.
 */

const STORAGE_PREFIX = 'pawbuddy_store_v1_';

function readCollection(key, defaultItems = []) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(defaultItems));
      return [...defaultItems];
    }
    return JSON.parse(raw);
  } catch {
    return [...defaultItems];
  }
}

function writeCollection(key, items) {
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(items));
  return items;
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

const DEFAULT_SERVICES = [
  { id: 'SRV-001', name: 'Physical Exam', category: 'Veterinary', duration: '1 hr', price: 80, status: 'Active', description: 'Complete nose-to-tail health examination.' },
  { id: 'SRV-002', name: 'Dental Care', category: 'Veterinary', duration: '1 hr', price: 50, status: 'Active', description: 'Dental exam, cleaning, polishing, and oral care.' },
  { id: 'SRV-003', name: 'Pet Vaccination', category: 'Veterinary', duration: '30 min', price: 45, status: 'Active', description: 'Essential immunizations and vaccine tracking.' },
  { id: 'SRV-004', name: 'Pet Grooming', category: 'Grooming', duration: '2 hr', price: 50, status: 'Active', description: 'Full coat styling, trimming, nail care, and ear cleaning.' },
  { id: 'SRV-005', name: 'Warm Bathing', category: 'Grooming', duration: '1 hr', price: 35, status: 'Active', description: 'Relaxing hypoallergenic bubble bath and blow-dry.' },
  { id: 'SRV-006', name: 'Pet Boarding', category: 'Boarding', duration: '1 Day', price: 80, status: 'Active', description: 'Safe and cozy overnight stay with supervised play.' },
  { id: 'SRV-007', name: 'Pet Nutrition', category: 'Wellness', duration: '1 hr', price: 100, status: 'Active', description: 'Tailored diet plans and weight management advice.' },
  { id: 'SRV-008', name: 'Flea and Tick Control', category: 'Veterinary', duration: '1 hr', price: 120, status: 'Active', description: 'Preventive parasite treatment and skin protection.' }
];

const DEFAULT_PRODUCTS = [
  { id: 'PRD-001', name: 'PawBuddy Salmon & Rice Kibble (2kg)', category: 'Pet Food', price: 24, stock: 34, status: 'In Stock', description: 'Balanced high-protein dry food for adult dogs.' },
  { id: 'PRD-002', name: 'Indoor Cat Chicken Feast (1.5kg)', category: 'Pet Food', price: 20, stock: 22, status: 'In Stock', description: 'Hairball-control nutrition for indoor cats.' },
  { id: 'PRD-003', name: 'Soft Mint Padded Collar & Leash Set', category: 'Pet Accessories', price: 18, stock: 15, status: 'In Stock', description: 'Reflective breathable nylon collar and 1.5m leash.' },
  { id: 'PRD-004', name: 'Hypoallergenic Oatmeal Pet Shampoo', category: 'Health Products', price: 16, stock: 8, status: 'Low Stock', description: 'Gentle soothing wash for sensitive skin.' },
  { id: 'PRD-005', name: 'Multivitamin Daily Chews (60ct)', category: 'Health Products', price: 30, stock: 19, status: 'In Stock', description: 'Supports coat shine, joints, and immunity.' },
  { id: 'PRD-006', name: 'Behavior Clicker & Treat Pouch Kit', category: 'Training Supplies', price: 12, stock: 40, status: 'In Stock', description: 'Ergonomic training clicker and clip-on pouch.' }
];

const DEFAULT_HEALTH_RECORDS = [
  { id: 'HR-001', petId: '', petName: 'Buddy', ownerEmail: '', recordType: 'Vaccination', title: 'Rabies Booster (1-Year)', vetName: 'Dr. Sokha Chan', date: '2026-09-14', nextDueDate: '2027-09-14', notes: 'No adverse reaction. Temperature and weight normal.' },
  { id: 'HR-002', petId: '', petName: 'Milo', ownerEmail: '', recordType: 'Checkup', title: 'Annual Wellness & Dental Check', vetName: 'Dr. Dara Meas', date: '2026-10-08', nextDueDate: '2027-04-08', notes: 'Healthy coat and teeth; recommended dental chews twice weekly.' }
];

const DEFAULT_ADOPTIONS = [
  { id: 'ADP-001', userId: 'demo', applicantName: 'Sample Applicant', applicantEmail: 'guest@pawbuddy.com', petName: 'Luna (Domestic Shorthair)', species: 'Cat', livingSituation: 'Apartment', reason: 'Looking for a calm indoor companion.', status: 'Under Review', date: '2026-11-18' }
];

const DEFAULT_ORDERS = [
  { id: 'ORD-001', userId: 'demo', customerName: 'Sample Customer', customerEmail: 'guest@pawbuddy.com', items: 'PawBuddy Salmon & Rice Kibble (2kg) × 1', total: 24, status: 'Delivered', shippingAddress: 'Phnom Penh', date: '2026-11-10' }
];

const DEFAULT_NOTIFICATIONS = [
  { id: 'NTF-001', userId: 'all', title: 'Welcome to PawBuddy Portal', message: 'You can now manage pets, view health records, place product orders, and track adoption requests from one place.', type: 'system', read: false, createdAt: '2026-12-01' },
  { id: 'NTF-002', userId: 'all', title: 'Seasonal Vaccination Reminder', message: 'Keep your pet protected—check upcoming vaccine due dates inside Health Records.', type: 'health', read: false, createdAt: '2026-12-02' }
];

const DEFAULT_ADMIN_SETTINGS = {
  clinicName: 'PawBuddy of Phnom Penh',
  contactEmail: 'info@pawbuddy.com',
  contactPhone: '(+855) 12 345 678',
  address: '123 Street 271, Sangkat Boeung Keng Kang, Phnom Penh, Cambodia',
  openingHours: 'Mon–Sun: 08:00 AM – 08:00 PM',
  currency: 'USD ($)',
  allowOnlineBookings: true,
  allowAdoptionRequests: true,
  autoConfirmOrders: false
};

const DEFAULT_USER_SETTINGS = {
  emailBookingReminders: true,
  emailOrderUpdates: true,
  healthDueAlerts: true,
  promotionalOffers: false,
  preferredBranch: 'Phnom Penh Main Clinic',
  preferredContactMethod: 'Email'
};

function createCrudModule(key, prefix, defaultItems) {
  return {
    getAll() {
      return readCollection(key, defaultItems);
    },
    create(data) {
      const items = readCollection(key, defaultItems);
      const item = { id: makeId(prefix), ...data };
      const updated = [item, ...items];
      writeCollection(key, updated);
      return item;
    },
    update(id, updates) {
      const items = readCollection(key, defaultItems);
      const updated = items.map((item) => (item.id === id ? { ...item, ...updates, id } : item));
      writeCollection(key, updated);
      return updated.find((item) => item.id === id) || null;
    },
    delete(id) {
      const items = readCollection(key, defaultItems).filter((item) => item.id !== id);
      writeCollection(key, items);
      return true;
    }
  };
}

export const DashboardStore = {
  services: createCrudModule('services', 'SRV', DEFAULT_SERVICES),
  products: createCrudModule('products', 'PRD', DEFAULT_PRODUCTS),
  orders: createCrudModule('orders', 'ORD', DEFAULT_ORDERS),
  healthRecords: createCrudModule('health_records', 'HR', DEFAULT_HEALTH_RECORDS),
  adoptions: createCrudModule('adoptions', 'ADP', DEFAULT_ADOPTIONS),
  notifications: createCrudModule('notifications', 'NTF', DEFAULT_NOTIFICATIONS),

  getAdminSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + 'admin_settings');
      return raw ? { ...DEFAULT_ADMIN_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_ADMIN_SETTINGS };
    } catch {
      return { ...DEFAULT_ADMIN_SETTINGS };
    }
  },
  saveAdminSettings(settings) {
    const merged = { ...DEFAULT_ADMIN_SETTINGS, ...settings };
    localStorage.setItem(STORAGE_PREFIX + 'admin_settings', JSON.stringify(merged));
    return merged;
  },

  getUserSettings(email) {
    const key = `user_settings_${(email || 'default').toLowerCase()}`;
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw ? { ...DEFAULT_USER_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_USER_SETTINGS };
    } catch {
      return { ...DEFAULT_USER_SETTINGS };
    }
  },
  saveUserSettings(email, settings) {
    const key = `user_settings_${(email || 'default').toLowerCase()}`;
    const merged = { ...DEFAULT_USER_SETTINGS, ...settings };
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(merged));
    return merged;
  }
};
