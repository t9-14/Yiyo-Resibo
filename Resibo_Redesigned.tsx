import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  Receipt,
  ScanLine,
  BarChart3,
  Settings,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Camera,
  Upload,
  Zap,
  ZapOff,
  RotateCw,
  Crop,
  Check,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Trash2,
  Edit3,
  Download,
  FileJson,
  FileSpreadsheet,
  Store,
  User,
  Moon,
  Sun,
  RefreshCw,
  Package,
  ExternalLink,
  X,
  Info,
  Sparkles,
  Calendar,
  CreditCard,
  Tag,
  FileText,
  Layers,
  ArrowRight,
  Image as ImageIcon,
  ShieldCheck,
  HelpCircle,
  Share2,
  Code2,
  Copy,
  SlidersHorizontal
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

// ============================================================================
// CONSTANTS & SAMPLE DATA (PHILIPPINE PESO / FILIPINO CONTEXT)
// ============================================================================

const APP_NAME = 'Yiyo Resibo';
const STORAGE_KEY = 'resibo_app_state_v1';

const DEFAULT_BUSINESS_CATEGORIES = [
  'Ingredients',
  'Packaging',
  'Supplies',
  'Equipment',
  'Utilities',
  'Transportation',
  'Other operating expenses'
];

const DEFAULT_PERSONAL_CATEGORIES = [
  'Groceries',
  'Transportation',
  'School expenses',
  'Household purchases',
  'Utilities',
  'Other expenses'
];

const PAYMENT_METHODS = ['Cash', 'GCash', 'Maya', 'Bank Transfer', 'Debit/Credit Card'];

const UNIT_OPTIONS = ['pcs', 'L', 'mL', 'kg', 'g', 'packs', 'bottles', 'box', 'sacks', 'trip'];

const CATEGORY_COLORS = {
  Ingredients: '#115E59',
  Packaging: '#0D9488',
  Supplies: '#34D399',
  Equipment: '#0284C7',
  Utilities: '#D97706',
  Transportation: '#7C3AED',
  'Other operating expenses': '#64748B',
  Groceries: '#115E59',
  'School expenses': '#0284C7',
  'Household purchases': '#0D9488',
  'Other expenses': '#64748B'
};

// Yiyo's Corner POS Mock Inventory Catalog for Item Mapping
const POS_INVENTORY_CATALOG = [
  { sku: 'INV-MILK-1L', name: 'Fresh Milk (1L)', baseUnit: 'L', category: 'Dairy & Liquids' },
  { sku: 'INV-COF-1KG', name: 'Espresso / Coffee Powder (1kg)', baseUnit: 'kg', category: 'Coffee & Tea' },
  { sku: 'INV-MTC-100G', name: 'Ceremonial Matcha Powder (100g)', baseUnit: 'g', category: 'Coffee & Tea' },
  { sku: 'INV-SUG-1KG', name: 'Refined White Sugar (1kg)', baseUnit: 'kg', category: 'Sweeteners' },
  { sku: 'INV-CUP-16OZ', name: '16oz Clear Plastic Cups (1pc)', baseUnit: 'pc', category: 'Packaging' },
  { sku: 'INV-STRW-BLK', name: 'Boba / Milk Tea Straws (1pc)', baseUnit: 'pc', category: 'Packaging' },
  { sku: 'INV-SYR-STRW', name: 'Strawberry / Vanilla Syrup (bottle)', baseUnit: 'bottle', category: 'Syrups' },
  { sku: 'INV-ROLL-58MM', name: 'Thermal POS Receipt Roll 58mm', baseUnit: 'pc', category: 'Store Supplies' }
];

const DEFAULT_POS_SCHEMA_KEYS = {
  sku: 'sku',
  itemName: 'itemName',
  category: 'category',
  restockQty: 'restockQty',
  unit: 'unit',
  unitCost: 'unitCost',
  totalCost: 'totalCost',
  supplier: 'supplier',
  receiptRef: 'receiptRef',
  transactionDate: 'transactionDate',
  syncBatchId: 'syncBatchId'
};

// Generate realistic SVG data URLs representing thermal receipts
const createThermalReceiptSvg = (merchant, dateStr, receiptNo, items, total, vatNote = 'VAT REG TIN: 248-910-442-000') => {
  const itemRows = items
    .map(
      (it, idx) => `
      <text x="16" y="${126 + idx * 24}" font-family="monospace" font-size="10" fill="#1e293b">${it.name.slice(0, 22)}</text>
      <text x="16" y="${137 + idx * 24}" font-family="monospace" font-size="9" fill="#64748b">  ${it.qty} ${it.unit} x ${it.unitPrice.toFixed(2)}</text>
      <text x="224" y="${137 + idx * 24}" font-family="monospace" font-size="10" fill="#0f172a" text-anchor="end">${(it.qty * it.unitPrice).toFixed(2)}</text>
    `
    )
    .join('');

  const height = 195 + items.length * 24;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="${height}" viewBox="0 0 240 ${height}">
    <rect width="240" height="${height}" fill="#FAF9F5" rx="4"/>
    <path d="M0 4 L6 0 L12 4 L18 0 L24 4 L30 0 L36 4 L42 0 L48 4 L54 0 L60 4 L66 0 L72 4 L78 0 L84 4 L90 0 L96 4 L102 0 L108 4 L114 0 L120 4 L126 0 L132 4 L138 0 L144 4 L150 0 L156 4 L162 0 L168 4 L174 0 L180 4 L186 0 L192 4 L198 0 L204 4 L210 0 L216 4 L222 0 L228 4 L234 0 L240 4" fill="none" stroke="#cbd5e1" stroke-width="1"/>
    <text x="120" y="28" font-family="monospace" font-weight="bold" font-size="12" fill="#0f172a" text-anchor="middle">${merchant.toUpperCase().slice(0, 24)}</text>
    <text x="120" y="42" font-family="monospace" font-size="8.5" fill="#475569" text-anchor="middle">${vatNote}</text>
    <text x="120" y="54" font-family="monospace" font-size="8.5" fill="#475569" text-anchor="middle">Naga City, Camarines Sur</text>
    <line x1="14" y1="64" x2="226" y2="64" stroke="#94a3b8" stroke-dasharray="3,3"/>
    <text x="16" y="78" font-family="monospace" font-size="9" fill="#334155">OR#: ${receiptNo}</text>
    <text x="16" y="91" font-family="monospace" font-size="9" fill="#334155">DATE: ${dateStr}</text>
    <line x1="14" y1="100" x2="226" y2="100" stroke="#94a3b8" stroke-dasharray="3,3"/>
    ${itemRows}
    <line x1="14" y1="${134 + items.length * 24}" x2="226" y2="${134 + items.length * 24}" stroke="#0f172a" stroke-width="1"/>
    <text x="16" y="${152 + items.length * 24}" font-family="monospace" font-weight="bold" font-size="11" fill="#0f172a">TOTAL PHP</text>
    <text x="224" y="${152 + items.length * 24}" font-family="monospace" font-weight="bold" font-size="12" fill="#115E59" text-anchor="end">P ${total.toFixed(2)}</text>
    <text x="120" y="${174 + items.length * 24}" font-family="monospace" font-size="8.5" fill="#64748b" text-anchor="middle">SALAMAT PO! THANK YOU</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// 3 Realistic Sample Receipts for the Scanner Simulator
const SCANNER_SAMPLE_TEMPLATES = [
  {
    id: 'tpl-cafe-restock',
    label: 'Café Ingredients Restock (₱1,170)',
    tag: 'Business • Ingredients',
    merchant: 'Metro Wholesale & Café Supply',
    date: '2026-12-06',
    time: '08:42',
    receiptNumber: 'OR-2026-88412',
    paymentMethod: 'GCash',
    category: 'Ingredients',
    discount: 0,
    total: 1170,
    notes: 'Weekly milk, coffee, cups, and sugar restock for Yiyo’s Corner.',
    uncertainFields: ['receiptNumber'],
    items: [
      { id: 's1', name: 'Fresh Milk', qty: 6, unit: 'L', unitPrice: 80, uncertain: false },
      { id: 's2', name: 'Coffee Powder', qty: 1, unit: 'kg', unitPrice: 350, uncertain: false },
      { id: 's3', name: 'Plastic Cups 16oz', qty: 100, unit: 'pcs', unitPrice: 1.8, uncertain: true },
      { id: 's4', name: 'Sugar', qty: 2, unit: 'kg', unitPrice: 80, uncertain: false }
    ]
  },
  {
    id: 'tpl-sari-sari',
    label: 'Sari-Sari & Packaging Haul (₱2,450)',
    tag: 'Business • Packaging',
    merchant: 'Puregold Price Club - Naga',
    date: '2026-12-05',
    time: '14:15',
    receiptNumber: 'SI-0094182',
    paymentMethod: 'Cash',
    category: 'Packaging',
    discount: 50,
    total: 2450,
    notes: 'Bulk takeout cups, straws, and syrups with loyalty discount.',
    uncertainFields: ['discount'],
    items: [
      { id: 'p1', name: 'Plastic Cups 16oz', qty: 500, unit: 'pcs', unitPrice: 1.7, uncertain: false },
      { id: 'p2', name: 'Boba Straws Wrapped', qty: 500, unit: 'pcs', unitPrice: 0.9, uncertain: false },
      { id: 'p3', name: 'Vanilla Syrup', qty: 3, unit: 'bottles', unitPrice: 280, uncertain: true },
      { id: 'p4', name: 'Matcha Powder', qty: 500, unit: 'g', unitPrice: 0.72, uncertain: false }
    ]
  },
  {
    id: 'tpl-grocery',
    label: 'Household Grocery Run (₱895)',
    tag: 'Personal • Groceries',
    merchant: 'Robinsons Supermarket',
    date: '2026-12-04',
    time: '17:30',
    receiptNumber: 'POS2-77319',
    paymentMethod: 'Maya',
    category: 'Groceries',
    discount: 0,
    total: 895,
    notes: 'Weekly family pantry essentials.',
    uncertainFields: [],
    items: [
      { id: 'g1', name: 'Dinorado Rice', qty: 5, unit: 'kg', unitPrice: 58, uncertain: false },
      { id: 'g2', name: 'Fresh Milk', qty: 2, unit: 'L', unitPrice: 85, uncertain: false },
      { id: 'g3', name: 'Chicken Breast Fillet', qty: 1.5, unit: 'kg', unitPrice: 230, uncertain: false },
      { id: 'g4', name: 'Brown Sugar', qty: 1, unit: 'kg', unitPrice: 90, uncertain: false }
    ]
  }
];

const INITIAL_SAMPLE_RECEIPTS = [
  // December 2026 (Current Month)
  {
    id: 'rec-dec-01',
    mode: 'business',
    isSample: true,
    merchant: 'Metro Wholesale & Café Supply',
    date: '2026-12-03',
    time: '09:15',
    receiptNumber: 'OR-88201',
    paymentMethod: 'GCash',
    category: 'Ingredients',
    discount: 0,
    total: 1170,
    notes: 'Core café restock: fresh milk, roasted coffee powder, 16oz cups, and white sugar.',
    source: 'scan',
    posExported: false,
    items: [
      { id: 'i1', name: 'Fresh Milk', qty: 6, unit: 'L', unitPrice: 80 },
      { id: 'i2', name: 'Coffee Powder', qty: 1, unit: 'kg', unitPrice: 350 },
      { id: 'i3', name: 'Plastic Cups', qty: 100, unit: 'pcs', unitPrice: 1.8 },
      { id: 'i4', name: 'Sugar', qty: 2, unit: 'kg', unitPrice: 80 }
    ]
  },
  {
    id: 'rec-dec-02',
    mode: 'business',
    isSample: true,
    merchant: 'Bicol Roast & Beans Co.',
    date: '2026-12-01',
    time: '11:20',
    receiptNumber: 'BR-4419',
    paymentMethod: 'Bank Transfer',
    category: 'Ingredients',
    discount: 0,
    total: 1460,
    notes: 'Specialty house blend beans & ceremonial matcha powder.',
    source: 'scan',
    posExported: true,
    items: [
      { id: 'i5', name: 'Coffee Powder', qty: 2, unit: 'kg', unitPrice: 340 },
      { id: 'i6', name: 'Matcha Powder', qty: 500, unit: 'g', unitPrice: 1.56 }
    ]
  },
  {
    id: 'rec-dec-03',
    mode: 'business',
    isSample: true,
    merchant: 'CASURECO II Electric Coop',
    date: '2026-12-02',
    time: '14:05',
    receiptNumber: 'BILL-12026-99',
    paymentMethod: 'GCash',
    category: 'Utilities',
    discount: 0,
    total: 3250,
    notes: 'Monthly shop electricity bill.',
    source: 'scan',
    posExported: false,
    items: [
      { id: 'i7', name: 'Commercial Power Consumption', qty: 1, unit: 'pcs', unitPrice: 3250 }
    ]
  },
  {
    id: 'rec-dec-04',
    mode: 'business',
    isSample: true,
    merchant: 'Naga Public Market (Aling Rosa)',
    date: '2026-12-04',
    time: '06:40',
    receiptNumber: 'MANUAL-01',
    paymentMethod: 'Cash',
    category: 'Ingredients',
    discount: 0,
    total: 420,
    notes: 'Palengke morning run: calamansi, pandan leaves, and muscovado sugar (no printed OR).',
    source: 'manual',
    posExported: false,
    items: [
      { id: 'i8', name: 'Calamansi Fresh', qty: 3, unit: 'kg', unitPrice: 65 },
      { id: 'i9', name: 'Muscovado Sugar', qty: 3, unit: 'kg', unitPrice: 75 }
    ]
  },
  // November 2026 (Last Month)
  {
    id: 'rec-nov-01',
    mode: 'business',
    isSample: true,
    merchant: 'Dalisay Dairy Farms',
    date: '2026-11-24',
    time: '08:10',
    receiptNumber: 'DDF-1902',
    paymentMethod: 'Cash',
    category: 'Ingredients',
    discount: 0,
    total: 1290,
    notes: 'Farm-direct pasteurized milk & vanilla syrup.',
    source: 'scan',
    posExported: true,
    items: [
      { id: 'i10', name: 'Fresh Milk', qty: 10, unit: 'L', unitPrice: 75 },
      { id: 'i11', name: 'Vanilla Syrup', qty: 2, unit: 'bottles', unitPrice: 270 }
    ]
  },
  {
    id: 'rec-nov-02',
    mode: 'business',
    isSample: true,
    merchant: 'Puregold Price Club - Naga',
    date: '2026-11-18',
    time: '15:45',
    receiptNumber: 'PG-55821',
    paymentMethod: 'Debit/Credit Card',
    category: 'Packaging',
    discount: 0,
    total: 1580,
    notes: 'Takeout cups, straws, and refined white sugar.',
    source: 'scan',
    posExported: false,
    items: [
      { id: 'i12', name: 'Plastic Cups', qty: 400, unit: 'pcs', unitPrice: 1.75 },
      { id: 'i13', name: 'Straws', qty: 500, unit: 'pcs', unitPrice: 0.8 },
      { id: 'i14', name: 'Sugar', qty: 6, unit: 'kg', unitPrice: 80 }
    ]
  },
  {
    id: 'rec-nov-03',
    mode: 'business',
    isSample: true,
    merchant: 'Bicol Roast & Beans Co.',
    date: '2026-11-10',
    time: '10:30',
    receiptNumber: 'BR-4102',
    paymentMethod: 'GCash',
    category: 'Ingredients',
    discount: 0,
    total: 1810,
    notes: 'Mid-month espresso beans and matcha restock.',
    source: 'scan',
    posExported: true,
    items: [
      { id: 'i15', name: 'Coffee Powder', qty: 3, unit: 'kg', unitPrice: 330 },
      { id: 'i16', name: 'Matcha Powder', qty: 500, unit: 'g', unitPrice: 1.64 }
    ]
  },
  {
    id: 'rec-nov-04',
    mode: 'business',
    isSample: true,
    merchant: 'Lalamove / Tricycle Delivery',
    date: '2026-11-12',
    time: '13:00',
    receiptNumber: 'MANUAL-02',
    paymentMethod: 'GCash',
    category: 'Transportation',
    discount: 0,
    total: 340,
    notes: 'Supplier freight fee from Centro to shop.',
    source: 'manual',
    posExported: false,
    items: [{ id: 'i17', name: 'Cargo Delivery Fee', qty: 2, unit: 'trip', unitPrice: 170 }]
  },
  // October 2026 (2 Months Ago)
  {
    id: 'rec-oct-01',
    mode: 'business',
    isSample: true,
    merchant: 'Metro Wholesale & Café Supply',
    date: '2026-10-22',
    time: '09:50',
    receiptNumber: 'OR-84110',
    paymentMethod: 'Cash',
    category: 'Ingredients',
    discount: 0,
    total: 1854,
    notes: 'October supply batch.',
    source: 'scan',
    posExported: true,
    items: [
      { id: 'i18', name: 'Fresh Milk', qty: 8, unit: 'L', unitPrice: 72 },
      { id: 'i19', name: 'Coffee Powder', qty: 2, unit: 'kg', unitPrice: 320 },
      { id: 'i20', name: 'Plastic Cups', qty: 200, unit: 'pcs', unitPrice: 1.65 },
      { id: 'i21', name: 'Sugar', qty: 4, unit: 'kg', unitPrice: 77 }
    ]
  },
  {
    id: 'rec-oct-02',
    mode: 'business',
    isSample: true,
    merchant: 'Shopee / KitchenPro PH',
    date: '2026-10-14',
    time: '16:12',
    receiptNumber: 'INV-90211',
    paymentMethod: 'Maya',
    category: 'Equipment',
    discount: 150,
    total: 2350,
    notes: 'Digital espresso scale & milk frothing pitcher.',
    source: 'scan',
    posExported: false,
    items: [
      { id: 'i22', name: 'Barista Drip Scale', qty: 1, unit: 'pcs', unitPrice: 1650 },
      { id: 'i23', name: 'Stainless Frothing Pitcher 600mL', qty: 2, unit: 'pcs', unitPrice: 425 }
    ]
  },
  // Personal Mode Sample Receipts
  {
    id: 'rec-pers-01',
    mode: 'personal',
    isSample: true,
    merchant: 'Robinsons Supermarket - Naga',
    date: '2026-12-03',
    time: '18:20',
    receiptNumber: 'RS-88123',
    paymentMethod: 'Maya',
    category: 'Groceries',
    discount: 0,
    total: 1485,
    notes: 'Weekly family groceries & fresh produce.',
    source: 'scan',
    posExported: false,
    items: [
      { id: 'pi1', name: 'Dinorado Rice', qty: 10, unit: 'kg', unitPrice: 58 },
      { id: 'pi2', name: 'Fresh Milk', qty: 2, unit: 'L', unitPrice: 85 },
      { id: 'pi3', name: 'Eggs Tray (30pcs)', qty: 1, unit: 'packs', unitPrice: 245 },
      { id: 'pi4', name: 'Chicken & Pork Assorted', qty: 2, unit: 'kg', unitPrice: 245 }
    ]
  },
  {
    id: 'rec-pers-02',
    mode: 'personal',
    isSample: true,
    merchant: 'National Book Store',
    date: '2026-12-01',
    time: '14:10',
    receiptNumber: 'NBS-33109',
    paymentMethod: 'Cash',
    category: 'School expenses',
    discount: 0,
    total: 645,
    notes: 'Notebooks, bond paper, and pens for semester.',
    source: 'scan',
    posExported: false,
    items: [
      { id: 'pi5', name: 'A4 Bond Paper Ream', qty: 1, unit: 'packs', unitPrice: 265 },
      { id: 'pi6', name: 'Spiral Notebooks', qty: 5, unit: 'pcs', unitPrice: 48 },
      { id: 'pi7', name: 'Gel Pens Set', qty: 1, unit: 'packs', unitPrice: 140 }
    ]
  },
  {
    id: 'rec-pers-03',
    mode: 'personal',
    isSample: true,
    merchant: 'Metro Naga Water District',
    date: '2026-11-26',
    time: '10:05',
    receiptNumber: 'MNWD-7712',
    paymentMethod: 'GCash',
    category: 'Utilities',
    discount: 0,
    total: 520,
    notes: 'November household water bill.',
    source: 'scan',
    posExported: false,
    items: [{ id: 'pi8', name: 'Residential Water Bill', qty: 1, unit: 'pcs', unitPrice: 520 }]
  },
  {
    id: 'rec-pers-04',
    mode: 'personal',
    isSample: true,
    merchant: 'Daily Jeepney & Tricycle Commute',
    date: '2026-11-28',
    time: '19:00',
    receiptNumber: 'MANUAL-09',
    paymentMethod: 'Cash',
    category: 'Transportation',
    discount: 0,
    total: 380,
    notes: 'Calabanga - Naga roundtrip fares for the week.',
    source: 'manual',
    posExported: false,
    items: [{ id: 'pi9', name: 'Commute Fare', qty: 10, unit: 'trip', unitPrice: 38 }]
  }
];

// Attach generated SVG thumbnails to initial sample receipts
const hydrateReceiptsWithImages = (list) =>
  list.map((r) => ({
    ...r,
    imageUrl:
      r.imageUrl ||
      (r.source === 'scan'
        ? createThermalReceiptSvg(r.merchant, `${r.date} ${r.time || ''}`, r.receiptNumber || 'OR-001', r.items, r.total)
        : null)
  }));

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatCurrency = (amount, currency = 'PHP') => {
  const num = Number(amount) || 0;
  const symbol = currency === 'PHP' ? '₱' : currency === 'USD' ? '$' : '₱';
  return `${symbol}${num.toLocaleString('en-PH', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
};

const formatMonthLabel = (yyyyMm) => {
  const [y, m] = yyyyMm.split('-');
  const date = new Date(Number(y), Number(m) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
};

const triggerFileDownload = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Normalize item names for supplier price comparison
const normalizeItemKey = (name) => {
  const lower = name.toLowerCase().trim();
  if (lower.includes('milk')) return 'Fresh Milk';
  if (lower.includes('coffee')) return 'Coffee Powder';
  if (lower.includes('matcha')) return 'Matcha Powder';
  if (lower.includes('sugar') && !lower.includes('muscovado') && !lower.includes('brown')) return 'Sugar';
  if (lower.includes('cup')) return 'Plastic Cups';
  if (lower.includes('straw')) return 'Straws';
  if (lower.includes('syrup')) return 'Vanilla Syrup';
  return name.trim();
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Load persisted state from localStorage
  const loadInitialState = () => {
    const defaultPosCatalog = POS_INVENTORY_CATALOG;
    const defaultPosMappings = {
      'Fresh Milk': { sku: 'INV-MILK-1L', multiplier: 1 },
      'Coffee Powder': { sku: 'INV-COF-1KG', multiplier: 1 },
      'Matcha Powder': { sku: 'INV-MTC-100G', multiplier: 1 },
      Sugar: { sku: 'INV-SUG-1KG', multiplier: 1 },
      'Vanilla Syrup': { sku: 'INV-SYR-STRW', multiplier: 1 },
      'Plastic Cups': { sku: 'INV-CUP-16OZ', multiplier: 1 },
      Straws: { sku: 'INV-STRW-BLK', multiplier: 1 }
    };

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          mode: parsed.mode || 'business',
          businessName: parsed.businessName || "Yiyo's Corner Café",
          personalName: parsed.personalName || 'Marco Santos',
          currency: parsed.currency || 'PHP',
          darkMode: Boolean(parsed.darkMode),
          businessCategories: parsed.businessCategories || DEFAULT_BUSINESS_CATEGORIES,
          personalCategories: parsed.personalCategories || DEFAULT_PERSONAL_CATEGORIES,
          receipts: hydrateReceiptsWithImages(parsed.receipts || INITIAL_SAMPLE_RECEIPTS),
          posCatalog: parsed.posCatalog || defaultPosCatalog,
          posMappings: parsed.posMappings || defaultPosMappings,
          posSchemaKeys: parsed.posSchemaKeys || DEFAULT_POS_SCHEMA_KEYS
        };
      }
    } catch (e) {
      console.error('Failed to read localStorage:', e);
    }
    return {
      mode: 'business',
      businessName: "Yiyo's Corner Café",
      personalName: 'Marco Santos',
      currency: 'PHP',
      darkMode: false,
      businessCategories: DEFAULT_BUSINESS_CATEGORIES,
      personalCategories: DEFAULT_PERSONAL_CATEGORIES,
      receipts: hydrateReceiptsWithImages(INITIAL_SAMPLE_RECEIPTS),
      posCatalog: defaultPosCatalog,
      posMappings: defaultPosMappings,
      posSchemaKeys: DEFAULT_POS_SCHEMA_KEYS
    };
  };

  const initial = useMemo(() => loadInitialState(), []);

  const [mode, setMode] = useState(initial.mode);
  const [businessName, setBusinessName] = useState(initial.businessName);
  const [personalName, setPersonalName] = useState(initial.personalName);
  const [currency, setCurrency] = useState(initial.currency);
  const [darkMode, setDarkMode] = useState(initial.darkMode);
  const [businessCategories, setBusinessCategories] = useState(initial.businessCategories);
  const [personalCategories, setPersonalCategories] = useState(initial.personalCategories);
  const [receipts, setReceipts] = useState(initial.receipts);
  const [posCatalog, setPosCatalog] = useState(initial.posCatalog);
  const [posMappings, setPosMappings] = useState(initial.posMappings);
  const [posSchemaKeys, setPosSchemaKeys] = useState(initial.posSchemaKeys);

  // Navigation & Active Screen State
  // Screens: 'home' | 'receipts' | 'scan' | 'review' | 'manual' | 'analytics' | 'pos' | 'settings'
  const [activeScreen, setActiveScreen] = useState('home');
  const [analyticsSubTab, setAnalyticsSubTab] = useState('overview'); // 'overview' | 'prices'
  const [selectedReceiptId, setSelectedReceiptId] = useState(null); // For Receipt Detail Drawer
  const [draftReceipt, setDraftReceipt] = useState(null); // For Review/Edit Screen
  const [manualReceiptPhoto, setManualReceiptPhoto] = useState(null);
  const [posPreselectedIds, setPosPreselectedIds] = useState([]);

  // Toast & Dialog State
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mode,
          businessName,
          personalName,
          currency,
          darkMode,
          businessCategories,
          personalCategories,
          receipts,
          posCatalog,
          posMappings,
          posSchemaKeys
        })
      );
    } catch (e) {
      console.error('Failed to save state:', e);
    }
  }, [
    mode,
    businessName,
    personalName,
    currency,
    darkMode,
    businessCategories,
    personalCategories,
    receipts,
    posCatalog,
    posMappings,
    posSchemaKeys
  ]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const activeCategories = mode === 'business' ? businessCategories : personalCategories;

  // Filter receipts for the active mode (Business vs Personal)
  const modeReceipts = useMemo(() => {
    return receipts.filter((r) => r.mode === mode);
  }, [receipts, mode]);

  // Selected receipt object for Detail Drawer
  const selectedReceipt = useMemo(
    () => receipts.find((r) => r.id === selectedReceiptId) || null,
    [receipts, selectedReceiptId]
  );

  // Handlers for CRUD operations
  const handleSaveReceipt = (receiptData) => {
    setReceipts((prev) => {
      const exists = prev.some((r) => r.id === receiptData.id);
      if (exists) {
        return prev.map((r) => (r.id === receiptData.id ? receiptData : r));
      }
      return [receiptData, ...prev];
    });
    setDraftReceipt(null);
    setManualReceiptPhoto(null);
    setActiveScreen('receipts');
    showToast('Receipt verified and saved to archive');
  };

  const handleDeleteReceipt = (id) => {
    setConfirmDialog({
      title: 'Delete Receipt Record?',
      message: 'This receipt and its itemized breakdown will be permanently removed from your local archive.',
      confirmLabel: 'Delete Receipt',
      danger: true,
      onConfirm: () => {
        setReceipts((prev) => prev.filter((r) => r.id !== id));
        setSelectedReceiptId(null);
        setConfirmDialog(null);
        showToast('Receipt deleted', 'info');
      }
    });
  };

  const handleStartEditReceipt = (receipt) => {
    setSelectedReceiptId(null);
    setDraftReceipt({
      ...receipt,
      uncertainFields: [],
      items: receipt.items.map((it) => ({ ...it, uncertain: false }))
    });
    setActiveScreen('review');
  };

  const handleOpenPosWithReceipt = (receiptId) => {
    setSelectedReceiptId(null);
    setPosPreselectedIds([receiptId]);
    setActiveScreen('pos');
  };

  const handleResetDemoData = () => {
    setConfirmDialog({
      title: 'Reset to Sample Data?',
      message: 'This will restore the default Philippine Peso demonstration receipts and reset custom edits.',
      confirmLabel: 'Reset Data',
      danger: true,
      onConfirm: () => {
        const fresh = hydrateReceiptsWithImages(INITIAL_SAMPLE_RECEIPTS);
        setReceipts(fresh);
        setBusinessCategories(DEFAULT_BUSINESS_CATEGORIES);
        setPersonalCategories(DEFAULT_PERSONAL_CATEGORIES);
        setConfirmDialog(null);
        showToast('Sample demonstration records restored');
      }
    });
  };

  const handleClearAllData = () => {
    setConfirmDialog({
      title: 'Clear All Receipts?',
      message: 'All sample and recorded receipts will be deleted so you can start with a clean slate.',
      confirmLabel: 'Clear All',
      danger: true,
      onConfirm: () => {
        setReceipts([]);
        setConfirmDialog(null);
        showToast('All receipt records cleared', 'info');
      }
    });
  };

  // Theme palette tokens
  const theme = darkMode
    ? {
        bg: 'bg-[#191B1A]',
        surface: 'bg-[#232624]',
        surfaceSubtle: 'bg-[#292D2A]',
        border: 'border-[#3B403D]',
        textPrimary: 'text-[#F4F4F0]',
        textSecondary: 'text-[#B3B9B4]',
        inputBg: 'bg-[#232624] border-[#59615C] text-[#F4F4F0] placeholder-[#A4ADA6] focus:border-[#34D399] outline-none transition-colors'
      }
    : {
        bg: 'bg-[#FCFBF8]',
        surface: 'bg-white',
        surfaceSubtle: 'bg-[#F2F0EA]',
        border: 'border-[#E0DED6]',
        textPrimary: 'text-[#222724]',
        textSecondary: 'text-[#5D6560]',
        inputBg: 'bg-white border-[#B8BDB6] text-[#222724] placeholder-[#66726A] focus:border-[#115E59] outline-none transition-colors'
      };

  const showNavigation = !['scan', 'review', 'manual'].includes(activeScreen);

  return (
    <div
      className={`resibo-shell ${darkMode ? 'dark resibo-dark' : ''} min-h-screen w-full flex items-center justify-center`}
    >
      <style>{`
        .tabular-nums { font-variant-numeric: tabular-nums; }
        .resibo-shell { --r-surface:#fff; --r-bg:#FCFBF8; --r-sidebar:#F2F0EA; --r-ink:#222724; --r-muted:#5D6560; --r-line:#E0DED6; --r-teal:#115E59; --r-soft:#E6EEE7; --r-focus:#167A6C; background:var(--r-sidebar); font-family:Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
        .resibo-dark { --r-surface:#232624; --r-bg:#191B1A; --r-sidebar:#232624; --r-ink:#F4F4F0; --r-muted:#B3B9B4; --r-line:#3B403D; --r-teal:#9BE2BE; --r-soft:#2B3A31; --r-focus:#9BE2BE; }
        .resibo-device { color:var(--r-ink); background:var(--r-bg); }
        .resibo-nav-brand { display:none; }
        .resibo-home-ledger { display:grid; gap:20px; align-items:start; }
        .resibo-home-ledger > * { min-width:0; }
        @media (min-width:760px) {
          .resibo-device.resibo-workbench { display:grid; grid-template-columns:176px minmax(0,1fr); grid-template-rows:minmax(0,1fr); }
          .resibo-workbench > .resibo-content { grid-column:2; grid-row:1; }
          .resibo-shell .resibo-workbench > .resibo-nav { grid-column:1; grid-row:1; flex-direction:column; align-items:stretch; justify-content:flex-start; gap:4px; padding:20px 12px; border:0; border-right:1px solid var(--r-line); background:var(--r-sidebar); }
          .resibo-nav-brand { display:flex; align-items:center; gap:9px; margin:0 5px 18px; }
          .resibo-shell .resibo-nav .resibo-nav-tab { flex-direction:row; justify-content:flex-start; gap:10px; min-height:44px; padding:8px 10px; }
          .resibo-shell .resibo-nav .resibo-nav-tab span { margin:0; font-size:13px; }
          .resibo-home-brand { display:none; }
          .resibo-home-header { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:16px; }
          .resibo-home-header > div { grid-column:2; grid-row:1; }
          .resibo-home-header > .resibo-page-title { grid-column:1; grid-row:1; margin:0; }
          .resibo-home > *, .resibo-screen { min-width:0; }
          .resibo-home, .resibo-screen { max-width:1080px; margin-inline:auto; padding:32px; }
          .resibo-device:not(.resibo-workbench) { max-width:660px; border-inline:1px solid var(--r-line); }
        }
        @media (min-width:960px) {
          .resibo-home-ledger { grid-template-columns:minmax(0,1.35fr) minmax(0,1fr); gap:28px; }
        }
        .resibo-content { overscroll-behavior:contain; }
        .resibo-shell button:focus-visible, .resibo-shell input:focus-visible, .resibo-shell select:focus-visible, .resibo-shell textarea:focus-visible { outline:2px solid var(--r-focus); outline-offset:2px; }
        .resibo-shell input:not([type=checkbox]):not([type=radio]):not([type=file]), .resibo-shell select, .resibo-shell textarea { font-size:14px; min-height:40px; }
        @media (max-width:639px) { .resibo-shell input:not([type=checkbox]):not([type=radio]):not([type=file]), .resibo-shell select, .resibo-shell textarea { font-size:16px; } }
        .resibo-shell label { font-size:12px; line-height:1.45; }
        .resibo-shell .resibo-nav { padding-bottom:max(8px,env(safe-area-inset-bottom)); }
        .resibo-nav-tab { gap:2px; }
        .resibo-nav-tab svg { width:21px; height:21px; }
        .resibo-nav-tab span { font-size:11px; }
        .resibo-nav-tab:hover, .resibo-nav-active { background:var(--r-soft); }
        .resibo-nav-active { color:var(--r-teal); }
        .resibo-brand-icon { display:grid; place-items:center; width:32px; height:32px; border-radius:7px; background:var(--r-soft); color:var(--r-teal); }
        .resibo-wordmark { font-size:17px; font-weight:700; line-height:1; letter-spacing:-.03em; white-space:nowrap; }
        .resibo-workspace { display:flex; align-items:center; border:1px solid var(--r-line); background:var(--r-bg); padding:2px; border-radius:8px; }
        .resibo-workspace button { display:flex; align-items:center; gap:4px; min-height:38px; padding:6px 8px; border-radius:5px; font-size:12px; font-weight:600; color:var(--r-muted); }
        .resibo-workspace .is-selected { background:var(--r-soft); color:var(--r-teal); }
        .resibo-page-title { font-size:1.75rem; line-height:1.2; font-weight:700; letter-spacing:-.04em; overflow-wrap:anywhere; }
        .resibo-section-title { font-size:1.0625rem; font-weight:650; letter-spacing:-.025em; }
        .resibo-demo-note { display:flex; align-items:center; gap:6px; font-size:12px; line-height:1.5; color:var(--r-muted); }
        .resibo-balance { padding:14px 0; border-block:1px solid var(--r-line); }
        .resibo-balance-label { font-size:13px; font-weight:650; }
        .resibo-month { display:inline-flex; align-items:center; gap:5px; color:var(--r-muted); font-size:12px; }
        .resibo-amount { font-size:2rem; font-weight:700; line-height:1.2; letter-spacing:-.04em; margin:6px 0; overflow-wrap:anywhere; }
        .resibo-change { color:var(--r-muted); font-size:12px; }
        .resibo-balance-meta { color:var(--r-muted); font-size:12px; }
        .resibo-quick-action { min-height:44px; background:var(--r-bg); border:1px solid var(--r-line); border-radius:8px; padding:8px 12px; display:flex; justify-content:center; align-items:center; gap:7px; text-align:left; }
        .resibo-quick-action:hover { background:var(--r-soft); }
        .resibo-quick-primary { background:#157353; border-color:transparent; color:#fff; }
        .resibo-quick-primary:hover { background:#126447; }
        .resibo-dark .resibo-quick-primary { background:#79D6A6; color:#112C22; }
        .resibo-dark .resibo-quick-primary:hover { background:#96E2B9; }
        .resibo-action-icon { color:var(--r-teal); flex-shrink:0; }
        .resibo-quick-primary .resibo-action-icon { color:inherit; }
        .resibo-panel { background:var(--r-surface); border:1px solid var(--r-line); border-radius:10px; }
        .resibo-panel-rule { height:1px; background:var(--r-line); }
        .resibo-meter { background:var(--r-soft); border-radius:5px; height:5px; overflow:hidden; }
        .resibo-meter > div { height:100%; border-radius:5px; }
        .resibo-text-action { display:flex; align-items:center; gap:2px; font-size:12px; font-weight:650; color:var(--r-teal); min-height:44px; }
        .resibo-receipt-row { display:flex; align-items:center; width:100%; gap:10px; padding:12px 6px; text-align:left; }
        .resibo-receipt-row + .resibo-receipt-row { border-top:1px solid var(--r-line); }
        .resibo-receipt-row:hover { background:var(--r-soft); }
        .resibo-receipt-icon { display:grid; place-items:center; width:26px; height:30px; flex-shrink:0; color:var(--r-muted); }
        .resibo-ledger-list { border-block:1px solid var(--r-line); }
        .resibo-sample-label { font-size:11px; color:var(--r-muted); }
        .resibo-viewfinder { background: radial-gradient(ellipse at center,#283B32 0%,#111D18 65%,#0B1210 100%); }
        .resibo-scan-frame { flex-shrink:0; max-height:45vh; }
        .resibo-scan-frame img { max-height:100%; }
        .resibo-screen h2, .resibo-review h3 { letter-spacing:-.2px; }
        .resibo-shell .resibo-content [class*="rounded-2xl"] { border-radius:10px; }
        .resibo-shell .resibo-content [class*="text-[10px]"] { font-size:11px; }
        .resibo-shell .resibo-content [class*="text-[11px]"] { line-height:1.45; }
        .resibo-shell .resibo-content button { -webkit-tap-highlight-color:transparent; }
        .resibo-dark .resibo-nav-active, .resibo-dark [class*="dark:text-[#34D399]"] { color:#9BE2BE; }
        @media (prefers-reduced-motion:reduce) { .resibo-shell *, .resibo-shell *::before, .resibo-shell *::after { animation-duration:0.01ms!important; transition-duration:0.01ms!important; } }

        .font-mono-code { font-family: ui-monospace, Consolas, monospace; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slideUpSheet {
          from { transform: translateY(100%); opacity: 0.6; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-sheet-up {
          animation: slideUpSheet 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <div
        className={`resibo-device ${showNavigation ? 'resibo-workbench' : ''} relative w-full h-[100dvh] overflow-hidden flex flex-col ${theme.bg} ${theme.textPrimary}`}
      >
        {/* Main Scrollable Screen Content */}
        <main className="resibo-content flex-1 min-h-0 overflow-y-auto no-scrollbar relative">
          {activeScreen === 'home' && (
            <HomeDashboard
              mode={mode}
              setMode={setMode}
              businessName={businessName}
              personalName={personalName}
              currency={currency}
              receipts={modeReceipts}
              categories={activeCategories}
              theme={theme}
              darkMode={darkMode}
              onScanClick={() => setActiveScreen('scan')}
              onManualClick={() => setActiveScreen('manual')}
              onSelectReceipt={(id) => setSelectedReceiptId(id)}
              onViewAllReceipts={() => setActiveScreen('receipts')}
              onOpenPos={() => setActiveScreen('pos')}
            />
          )}

          {activeScreen === 'scan' && (
            <ReceiptScannerScreen
              mode={mode}
              theme={theme}
              darkMode={darkMode}
              onBack={() => setActiveScreen('home')}
              onUsePhoto={(url) => {
                setManualReceiptPhoto(url);
                setActiveScreen('manual');
              }}
              onReviewSample={(draft) => {
                setDraftReceipt(draft);
                setActiveScreen('review');
              }}
            />
          )}

          {activeScreen === 'review' && draftReceipt && (
            <ReceiptReviewScreen
              draft={draftReceipt}
              categories={activeCategories}
              currency={currency}
              theme={theme}
              darkMode={darkMode}
              onCancel={() => {
                setDraftReceipt(null);
                setActiveScreen('home');
              }}
              onSave={handleSaveReceipt}
            />
          )}

          {activeScreen === 'receipts' && (
            <ReceiptHistoryScreen
              receipts={modeReceipts}
              categories={activeCategories}
              currency={currency}
              theme={theme}
              darkMode={darkMode}
              onSelectReceipt={(id) => setSelectedReceiptId(id)}
              onManualClick={() => setActiveScreen('manual')}
              onScanClick={() => setActiveScreen('scan')}
            />
          )}

          {activeScreen === 'manual' && (
            <ManualExpenseScreen
              mode={mode}
              categories={activeCategories}
              currency={currency}
              theme={theme}
              darkMode={darkMode}
              initialPhoto={manualReceiptPhoto}
              onBack={() => {
                setManualReceiptPhoto(null);
                setActiveScreen(manualReceiptPhoto ? 'scan' : 'home');
              }}
              onSave={handleSaveReceipt}
            />
          )}

          {activeScreen === 'analytics' && (
            <AnalyticsAndTrackerScreen
              subTab={analyticsSubTab}
              setSubTab={setAnalyticsSubTab}
              receipts={modeReceipts}
              categories={activeCategories}
              currency={currency}
              mode={mode}
              theme={theme}
              darkMode={darkMode}
            />
          )}

          {activeScreen === 'pos' && (
            <PosIntegrationScreen
              receipts={receipts.filter((r) => r.mode === 'business')}
              posCatalog={posCatalog}
              setPosCatalog={setPosCatalog}
              posMappings={posMappings}
              setPosMappings={setPosMappings}
              posSchemaKeys={posSchemaKeys}
              setPosSchemaKeys={setPosSchemaKeys}
              preselectedIds={posPreselectedIds}
              currency={currency}
              theme={theme}
              darkMode={darkMode}
              showToast={showToast}
              onBack={() => setActiveScreen('settings')}
              onMarkExported={(ids, batchId) => {
                setReceipts((prev) =>
                  prev.map((r) =>
                    ids.includes(r.id)
                      ? { ...r, posExported: true, posSyncBatchId: batchId || r.posSyncBatchId }
                      : r
                  )
                );
                showToast(`Exported ${ids.length} receipt(s) for Yiyo's Corner POS`);
              }}
            />
          )}

          {activeScreen === 'settings' && (
            <SettingsScreen
              mode={mode}
              setMode={setMode}
              businessName={businessName}
              setBusinessName={setBusinessName}
              personalName={personalName}
              setPersonalName={setPersonalName}
              currency={currency}
              setCurrency={setCurrency}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              businessCategories={businessCategories}
              setBusinessCategories={setBusinessCategories}
              personalCategories={personalCategories}
              setPersonalCategories={setPersonalCategories}
              receipts={receipts}
              theme={theme}
              onOpenPos={() => {
                setPosPreselectedIds([]);
                setActiveScreen('pos');
              }}
              onResetDemo={handleResetDemoData}
              onClearAll={handleClearAllData}
              showToast={showToast}
            />
          )}
        </main>

        {showNavigation && (
          <nav
            aria-label="Main navigation"
            className={`resibo-nav shrink-0 border-t ${theme.border} ${theme.surface} px-2 pt-2 flex items-center justify-around relative z-20`}
          >
            <div className="resibo-nav-brand">
              <span className="resibo-brand-icon"><Receipt aria-hidden="true" className="w-5 h-5" /></span>
              <span className="resibo-wordmark">{APP_NAME}</span>
            </div>
            <NavTab
              icon={Home}
              label="Home"
              active={activeScreen === 'home'}
              onClick={() => setActiveScreen('home')}
              theme={theme}
            />
            <NavTab
              icon={Receipt}
              label="Receipts"
              active={activeScreen === 'receipts'}
              onClick={() => setActiveScreen('receipts')}
              theme={theme}
            />

            <NavTab icon={ScanLine} label="Scan" onClick={() => setActiveScreen('scan')} theme={theme} />

            <NavTab
              icon={BarChart3}
              label="Analytics"
              active={activeScreen === 'analytics'}
              onClick={() => setActiveScreen('analytics')}
              theme={theme}
            />
            <NavTab
              icon={Settings}
              label="Settings"
              active={activeScreen === 'settings' || activeScreen === 'pos'}
              onClick={() => setActiveScreen('settings')}
              theme={theme}
            />
          </nav>
        )}

        {/* Receipt Detail Modal / Drawer */}
        {selectedReceipt && (
          <ReceiptDetailDrawer
            receipt={selectedReceipt}
            currency={currency}
            theme={theme}
            darkMode={darkMode}
            onClose={() => setSelectedReceiptId(null)}
            onEdit={() => handleStartEditReceipt(selectedReceipt)}
            onDelete={() => handleDeleteReceipt(selectedReceipt.id)}
            onExportPos={() => handleOpenPosWithReceipt(selectedReceipt.id)}
          />
        )}

        {/* Slide-Up Confirmation Sheet */}
        {confirmDialog && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex flex-col justify-end">
            <div className={`w-full rounded-t-[24px] border-t ${theme.border} ${theme.surface} p-5 pb-7 shadow-2xl animate-sheet-up`}>
              <div className="w-9 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-4" />
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    confirmDialog.danger ? 'bg-rose-500/10 text-rose-600' : 'bg-[#115E59]/10 text-[#115E59]'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[15px] tracking-tight">{confirmDialog.title}</h3>
                  <p className={`text-xs mt-1 leading-relaxed ${theme.textSecondary}`}>
                    {confirmDialog.message}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 mt-5">
                <button
                  onClick={() => setConfirmDialog(null)}
                  className={`h-11 rounded-xl text-xs font-semibold border ${theme.border} ${theme.textSecondary} active:scale-[0.98] transition-transform`}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDialog.onConfirm}
                  className={`h-11 rounded-xl text-xs font-bold text-white active:scale-[0.98] transition-transform ${
                    confirmDialog.danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#115E59] hover:bg-[#0E4F4B]'
                  }`}
                >
                  {confirmDialog.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification Banner */}
        {toast && (
          <div className="absolute top-4 left-4 right-4 z-50 flex justify-center pointer-events-none">
            <div
              className={`px-3.5 py-2.5 rounded-xl shadow-lg border flex items-center gap-2 text-xs font-medium ${
                darkMode
                  ? 'bg-[#16221F] border-[#34D399]/40 text-[#F1F5F3]'
                  : 'bg-[#172521] border-[#115E59] text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Navigation Tab Helper Component
function NavTab({ icon: Icon, label, active, onClick, theme }) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`resibo-nav-tab min-w-[54px] min-h-[56px] flex flex-col items-center justify-center py-1 px-2 rounded-xl active:scale-95 transition-all ${
        active ? 'resibo-nav-active text-[#115E59] dark:text-[#34D399]' : theme.textSecondary
      }`}
    >
      <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.75]'}`} />
      <span className={`text-[10px] tracking-tight mt-1 ${active ? 'font-bold' : 'font-medium'}`}>{label}</span>
    </button>
  );
}

// ============================================================================
// SCREEN 1 — HOME DASHBOARD
// ============================================================================

function HomeDashboard({
  mode,
  setMode,
  businessName,
  personalName,
  currency,
  receipts,
  categories,
  theme,
  darkMode,
  onScanClick,
  onManualClick,
  onSelectReceipt,
  onViewAllReceipts,
  onOpenPos
}) {
  // Current month = 2026-12, Previous month = 2026-11
  const currentMonthKey = '2026-12';
  const prevMonthKey = '2026-11';

  const currentMonthReceipts = useMemo(
    () => receipts.filter((r) => r.date.startsWith(currentMonthKey)),
    [receipts]
  );
  const prevMonthReceipts = useMemo(
    () => receipts.filter((r) => r.date.startsWith(prevMonthKey)),
    [receipts]
  );

  const currentTotal = useMemo(
    () => currentMonthReceipts.reduce((sum, r) => sum + Number(r.total || 0), 0),
    [currentMonthReceipts]
  );
  const prevTotal = useMemo(
    () => prevMonthReceipts.reduce((sum, r) => sum + Number(r.total || 0), 0),
    [prevMonthReceipts]
  );

  const percentChange = useMemo(() => {
    if (prevTotal === 0) return currentTotal > 0 ? 100 : 0;
    return ((currentTotal - prevTotal) / prevTotal) * 100;
  }, [currentTotal, prevTotal]);

  // Mini Monthly Overview Data (Oct, Nov, Dec)
  const monthlyChartData = useMemo(() => {
    const months = [
      { key: '2026-10', label: 'Oct' },
      { key: '2026-11', label: 'Nov' },
      { key: '2026-12', label: 'Dec' }
    ];
    return months.map((m) => ({
      name: m.label,
      total: receipts
        .filter((r) => r.date.startsWith(m.key))
        .reduce((acc, r) => acc + Number(r.total || 0), 0)
    }));
  }, [receipts]);

  // Category Breakdown for current month
  const categoryBreakdown = useMemo(() => {
    const map = {};
    currentMonthReceipts.forEach((r) => {
      map[r.category] = (map[r.category] || 0) + Number(r.total || 0);
    });
    return Object.entries(map)
      .map(([name, value]) => ({
        name,
        value,
        pct: currentTotal > 0 ? Math.round((value / currentTotal) * 100) : 0
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);
  }, [currentMonthReceipts, currentTotal]);

  // Recent Transactions (Sorted newest first)
  const recentTransactions = useMemo(() => {
    return [...receipts]
      .sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')))
      .slice(0, 4);
  }, [receipts]);

  return (
    <div className="resibo-home px-5 pt-6 pb-7 space-y-5">
      <header className="resibo-home-header space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="resibo-home-brand flex items-center gap-2.5">
            <span className="resibo-brand-icon"><Receipt className="w-5 h-5 stroke-[2]" /></span>
            <span className="resibo-wordmark">{APP_NAME}</span>
          </div>
          <div className="resibo-workspace ml-auto" role="group" aria-label="Workspace">
            <button aria-pressed={mode === 'business'} onClick={() => setMode('business')} className={mode === 'business' ? 'is-selected' : ''}><Store className="w-3.5 h-3.5" /> Shop</button>
            <button aria-pressed={mode === 'personal'} onClick={() => setMode('personal')} className={mode === 'personal' ? 'is-selected' : ''}><User className="w-3.5 h-3.5" /> Personal</button>
          </div>
        </div>
        <h1 className="resibo-page-title">{mode === 'business' ? businessName : `Hi, ${personalName.split(' ')[0]}`}</h1>
      </header>
      <section className="resibo-balance">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="resibo-balance-label">Total expenses</h2>
          <span className="resibo-month"><Calendar aria-hidden="true" className="w-3.5 h-3.5" /> {formatMonthLabel(currentMonthKey)}</span>
        </div>
        <div className="resibo-amount tabular-nums">{formatCurrency(currentTotal, currency)}</div>
        <div className="flex flex-wrap gap-x-3 gap-y-2 items-center">
          <span className="resibo-balance-meta">{currentMonthReceipts.length} {currentMonthReceipts.length === 1 ? 'receipt' : 'receipts'}</span>
          {prevTotal > 0 && <span className="resibo-change">{percentChange === 0 ? 'No change' : `${Math.abs(percentChange).toFixed(1)}% ${percentChange > 0 ? 'higher' : 'lower'}`} vs {formatMonthLabel(prevMonthKey).split(' ')[0]}</span>}
        </div>
        <p className="resibo-balance-meta mt-1">Previous month: <span className="font-semibold tabular-nums">{formatCurrency(prevTotal, currency)}</span></p>
        {(currentMonthReceipts.some(receipt => receipt.isSample) || prevMonthReceipts.some(receipt => receipt.isSample)) && (
          <p className="resibo-demo-note mt-2"><Info aria-hidden="true" className="w-3.5 h-3.5 shrink-0" /> Includes sample receipts</p>
        )}
      </section>
      <section className="flex flex-wrap gap-2" aria-label="Quick actions">
        <button onClick={onScanClick} className="resibo-quick-action resibo-quick-primary">
          <ScanLine aria-hidden="true" className="resibo-action-icon w-5 h-5" />
          <span className="font-semibold text-sm">Scan receipt</span>
        </button>
        <button onClick={onManualClick} className="resibo-quick-action">
          <Plus aria-hidden="true" className="resibo-action-icon w-5 h-5" />
          <span className="font-semibold text-sm">Manual entry</span>
        </button>
      </section>
      <div className="resibo-home-ledger">
        <section>
          <div className="flex items-center justify-between"><h2 className="resibo-section-title">Recent receipts</h2><button onClick={onViewAllReceipts} className="resibo-text-action">View all <ChevronRight className="w-4 h-4" /></button></div>
          <div className="resibo-ledger-list">
            {recentTransactions.length ? recentTransactions.map(rec => <button key={rec.id} onClick={() => onSelectReceipt(rec.id)} className="resibo-receipt-row">
              <span className="resibo-receipt-icon">{rec.source === 'manual' ? <FileText className="w-5 h-5" /> : <Receipt className="w-5 h-5" />}</span>
              <span className="flex-1 min-w-0"><span className="block font-semibold text-[13px] break-words">{rec.merchant}</span><span className={`block text-xs mt-1 ${theme.textSecondary}`}>{formatShortDate(rec.date)} · {rec.category}{rec.isSample && <span className="resibo-sample-label"> · Sample</span>}</span></span>
              <span className="text-right shrink-0"><span className="block text-[14px] font-bold tabular-nums">{formatCurrency(rec.total, currency)}</span><span className={`text-xs ${theme.textSecondary}`}>{rec.items.length} {rec.items.length === 1 ? 'item' : 'items'}</span></span>
            </button>) : <div className="p-6 text-center"><Receipt className="w-8 h-8 mx-auto mb-2 opacity-50"/><p className="font-semibold text-sm">No receipts yet</p><p className={`text-xs mt-1 ${theme.textSecondary}`}>Scan a receipt to start your archive.</p></div>}
          </div>
        </section>
        <section>
          <div className="flex min-h-[44px] items-center justify-between gap-2"><h2 className="resibo-section-title">Spending overview</h2><span className={`text-xs ${theme.textSecondary}`}>Last 3 months</span></div>
          <div className="resibo-panel p-4">
            <div className="h-[132px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyChartData} margin={{top: 6, right: 4, left: -18, bottom: 0}} barSize={35}>
                  <CartesianGrid vertical={false} stroke={darkMode ? '#304039' : '#E5E9E1'} strokeDasharray="3 4" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: darkMode ? '#A6B6AD' : '#64748B'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: darkMode ? '#A6B6AD' : '#64748B'}} />
                  <Tooltip formatter={(val) => [formatCurrency(val, currency), 'Spent']} contentStyle={{fontSize: '12px', borderRadius: '10px', backgroundColor: darkMode ? '#182622' : '#FFFFFF', border: '1px solid #B9C8BF', color: darkMode ? '#F1F5F3' : '#172521'}} />
                  <Bar dataKey="total" radius={[5,5,0,0]}>{monthlyChartData.map((m,i) => <Cell key={m.name} fill={i === monthlyChartData.length-1 ? (darkMode ? '#79D6A6' : '#115E59') : (darkMode ? '#39574B' : '#C6DED2')} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="resibo-panel-rule my-3" />
            <div className="space-y-3">
              {categoryBreakdown.length ? categoryBreakdown.map(cat => <div key={cat.name}>
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5"><span className="flex items-center gap-2 font-medium"><span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor:CATEGORY_COLORS[cat.name] || '#115E59'}} />{cat.name}</span><span className="font-semibold tabular-nums">{formatCurrency(cat.value, currency)}</span></div>
                <div className="resibo-meter"><div style={{width:`${cat.pct}%`,backgroundColor:CATEGORY_COLORS[cat.name] || '#115E59'}} /></div>
              </div>) : <p className={`text-sm ${theme.textSecondary}`}>No expenses recorded this month.</p>}
            </div>
          </div>
        </section>
      </div>
      {mode === 'business' && <button onClick={onOpenPos} className="resibo-panel w-full p-3.5 flex items-center gap-3 text-left"><span className="resibo-receipt-icon"><Layers className="w-5 h-5" /></span><span className="flex-1 min-w-0"><span className="block text-sm font-bold">Yiyo’s Corner POS</span><span className={`block text-xs mt-1 ${theme.textSecondary}`}>Map and export purchase records</span></span><ChevronRight className="w-4 h-4 opacity-60" /></button>}
    </div>
  );
}

// ============================================================================
// SCREEN 2 — RECEIPT SCANNER (CAMERA / UPLOAD / SAMPLE RECEIPTS + CROP/ROTATE)
// ============================================================================

function ReceiptScannerScreen({ mode, onBack, onUsePhoto, onReviewSample }) {
  const [flashOn, setFlashOn] = useState(false);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [showTips, setShowTips] = useState(false);
  const [previewStage, setPreviewStage] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [cropTight, setCropTight] = useState(false);
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState('');

  const activeSample = SCANNER_SAMPLE_TEMPLATES[selectedSampleIdx];
  const samplePreviewSvg = useMemo(
    () =>
      createThermalReceiptSvg(
        activeSample.merchant,
        `${activeSample.date} ${activeSample.time}`,
        activeSample.receiptNumber,
        activeSample.items,
        activeSample.total
      ),
    [activeSample]
  );

  const handleShutterCapture = () => {
    setUploadError('');
    setRotation(0);
    setCropTight(false);
    setPreviewStage({
      url: samplePreviewSvg,
      templateData: activeSample,
      isRealPhoto: false
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Choose an image file for your receipt.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setUploadError('Could not open that photo. Try another image.');
    reader.onload = () => {
      setRotation(0);
      setCropTight(false);
      setPreviewStage({
        url: reader.result,
        isRealPhoto: true
      });
    };
    reader.readAsDataURL(file);
  };

  const reviewSample = () => {
    const sample = previewStage.templateData;
    const id = Date.now();
    onReviewSample({
      ...sample,
      id: `rec-${id}`,
      mode,
      isSample: true,
      category: mode === 'personal' && sample.category === 'Ingredients' ? 'Groceries' : sample.category,
      source: 'scan',
      posExported: false,
      imageUrl: previewStage.url,
      items: sample.items.map((item, index) => ({ ...item, id: `item-${id}-${index}` }))
    });
  };

  // Post-capture Crop, Rotate & Verify Preview Screen
  if (previewStage) {
    return (
      <div className="resibo-scanner h-full flex flex-col bg-[#0B1210] text-white">
        {/* Top Bar */}
        <div className="px-4 py-3 flex items-center justify-between border-b border-white/10">
          <button
            onClick={() => setPreviewStage(null)}
            className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Retake</span>
          </button>
          <span className="text-xs font-bold tracking-wide">Adjust & Preview</span>
          <span className="text-[11px] text-[#34D399] font-semibold">
            {previewStage.isRealPhoto ? 'Photo attached' : 'Sample receipt'}
          </span>
        </div>

        {/* Receipt Image Canvas */}
        <div className="flex-1 flex items-center justify-center p-5 overflow-hidden relative">
          <div
            className={`transition-all duration-200 border-2 border-[#34D399] rounded-xl overflow-hidden bg-white shadow-2xl flex items-center justify-center ${
              cropTight ? 'w-[220px] h-[340px]' : 'w-[260px] h-[410px]'
            }`}
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <img
              src={previewStage.url}
              alt="Captured receipt preview"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Crop & Rotate Toolbar */}
        <div className="px-4 py-3 bg-[#121D1A] border-t border-white/10 space-y-3">
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setCropTight((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                cropTight
                  ? 'bg-[#34D399]/20 border-[#34D399] text-[#34D399]'
                  : 'border-white/15 text-slate-300 hover:bg-white/5'
              }`}
            >
              <Crop className="w-3.5 h-3.5" />
              <span>{cropTight ? 'Cropped Tight' : 'Auto-Crop Edges'}</span>
            </button>

            <button
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-white/15 text-slate-300 hover:bg-white/5"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate 90°</span>
            </button>
          </div>

          {previewStage.isRealPhoto && (
            <p className="text-xs leading-relaxed text-slate-300">
              This prototype does not read text from photos. Enter the details using your attached photo.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setPreviewStage(null)}
              className="py-3 rounded-xl border border-white/20 text-xs font-semibold text-white hover:bg-white/5"
            >
              Retake
            </button>
            <button
              onClick={previewStage.isRealPhoto ? () => onUsePhoto(previewStage.url) : reviewSample}
              className="py-3 rounded-xl bg-[#115E59] hover:bg-[#0F504C] border border-[#34D399]/40 text-xs font-bold text-white flex items-center justify-center gap-1.5"
            >
              <span>{previewStage.isRealPhoto ? 'Enter details' : 'Review sample'}</span>
              <ArrowRight className="w-4 h-4 text-[#34D399]" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Live Viewfinder & Sample Receipt Simulator
  return (
    <div className="resibo-scanner h-full flex flex-col bg-[#0B1210] text-white">
      {/* Top Controls */}
      <div className="px-4 py-3 flex items-center justify-between z-10">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"
          aria-label="Close scanner"
        >
          <X className="w-4 h-4" />
        </button>

        <span className="text-xs font-bold tracking-wide">Scan receipt</span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTips((prev) => !prev)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              showTips ? 'bg-[#34D399] text-[#0B1210]' : 'bg-white/10 text-white'
            }`}
            aria-label="Capture tips"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            onClick={() => setFlashOn((f) => !f)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              flashOn ? 'bg-amber-400 text-[#0B1210]' : 'bg-white/10 text-white'
            }`}
            aria-label="Toggle flash"
          >
            {flashOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible Capture Tips */}
      {showTips && (
        <div className="mx-4 mb-2 p-3 rounded-xl bg-[#16221F] border border-[#34D399]/30 text-[11px] space-y-1 text-slate-200">
          <div className="font-bold text-[#34D399] flex items-center gap-1">
            <Info className="w-3.5 h-3.5" />
            <span>Tips for a clear receipt photo</span>
          </div>
          <p>• Flatten crumpled paper receipts on a dark table.</p>
          <p>• Keep the merchant header and bottom PHP total inside the mint brackets.</p>
          <p>• Use Upload Photo for existing gallery screenshots or GCash receipts.</p>
        </div>
      )}

      {uploadError && <p role="alert" className="px-4 py-2 text-xs text-rose-200">{uploadError}</p>}

      {/* Viewfinder Frame with Mint Edge Detection Overlay */}
      <div className="resibo-viewfinder flex-1 min-h-0 relative flex flex-col items-center justify-center px-6 overflow-auto">
        {flashOn && <div className="absolute inset-0 bg-amber-100/10 pointer-events-none" />}

        {/* Simulated Receipt Inside Viewfinder */}
        <div className="resibo-scan-frame relative w-[235px] h-[320px] flex items-center justify-center">
          {/* Corner Edge Detection Brackets */}
          <div className="absolute -top-1 -left-1 w-7 h-7 border-t-[3px] border-l-[3px] border-[#34D399] rounded-tl-lg" />
          <div className="absolute -top-1 -right-1 w-7 h-7 border-t-[3px] border-r-[3px] border-[#34D399] rounded-tr-lg" />
          <div className="absolute -bottom-1 -left-1 w-7 h-7 border-b-[3px] border-l-[3px] border-[#34D399] rounded-bl-lg" />
          <div className="absolute -bottom-1 -right-1 w-7 h-7 border-b-[3px] border-r-[3px] border-[#34D399] rounded-br-lg" />

          {/* Edge Detected Badge */}
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#115E59]/90 border border-[#34D399]/50 text-[10px] font-semibold text-[#34D399] whitespace-nowrap">
            Sample receipt preview
          </div>

          <img
            src={samplePreviewSvg}
            alt="Viewfinder thermal receipt"
            className="w-[215px] h-[300px] object-contain rounded-sm opacity-95"
          />
        </div>

        {/* Simulated Sample Selector Pill */}
        <div className="mt-4 w-full max-w-[310px]">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 text-center mb-1.5 font-semibold">
            Demo receipts · or upload your own photo
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {SCANNER_SAMPLE_TEMPLATES.map((tpl, idx) => (
              <button
                key={tpl.id}
                onClick={() => setSelectedSampleIdx(idx)}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold border transition-colors ${
                  selectedSampleIdx === idx
                    ? 'bg-[#115E59] border-[#34D399] text-white'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Camera Controls: Upload Photo | Shutter | Quick Mode */}
      <div className="px-6 pt-3 pb-6 bg-[#121D1A] border-t border-white/10 flex items-center justify-between">
        {/* Upload Real Image Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center gap-1 text-slate-300 hover:text-white"
        >
          <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center">
            <Upload className="w-5 h-5 text-[#34D399]" />
          </div>
          <span className="text-[10px] font-semibold">Upload Photo</span>
        </button>

        {/* Shutter Button */}
        <button
          onClick={handleShutterCapture}
          aria-label="Capture sample receipt"
          className="w-16 h-16 rounded-full border-4 border-[#34D399] p-1 flex items-center justify-center active:scale-95 transition-transform"
        >
          <div className="w-full h-full rounded-full bg-white" />
        </button>

        {/* Sample Switch Shortcut */}
        <button
          onClick={() => setSelectedSampleIdx((i) => (i + 1) % SCANNER_SAMPLE_TEMPLATES.length)}
          className="flex flex-col items-center gap-1 text-slate-300 hover:text-white"
        >
          <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center">
            <RefreshCw className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-semibold">Next Sample</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SCREEN 4 — RECEIPT REVIEW & CORRECTION
// ============================================================================

function ReceiptReviewScreen({ draft, categories, currency, theme, darkMode, onCancel, onSave }) {
  const [merchant, setMerchant] = useState(draft.merchant || '');
  const [date, setDate] = useState(draft.date || '2026-12-06');
  const [time, setTime] = useState(draft.time || '10:00');
  const [receiptNumber, setReceiptNumber] = useState(draft.receiptNumber || '');
  const [paymentMethod, setPaymentMethod] = useState(draft.paymentMethod || 'Cash');
  const [category, setCategory] = useState(
    categories.includes(draft.category) ? draft.category : categories[0]
  );
  const [discount, setDiscount] = useState(Number(draft.discount) || 0);
  const [receiptTotal, setReceiptTotal] = useState(Number(draft.total) || 0);
  const [notes, setNotes] = useState(draft.notes || '');
  const [items, setItems] = useState(draft.items || []);
  const [imageExpanded, setImageExpanded] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const uncertainFields = draft.uncertainFields || [];

  const itemsSubtotal = useMemo(
    () => items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0),
    [items]
  );

  const expectedTotal = Math.max(0, itemsSubtotal - (Number(discount) || 0));
  const discrepancy = Math.abs(expectedTotal - Number(receiptTotal || 0));
  const hasDiscrepancy = discrepancy > 0.05;

  const handleItemChange = (id, field, value) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              [field]: field === 'qty' || field === 'unitPrice' ? Number(value) : value,
              uncertain: false
            }
          : it
      )
    );
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `it-${Date.now()}`,
        name: '',
        qty: 1,
        unit: 'pcs',
        unitPrice: 0,
        uncertain: false
      }
    ]);
  };

  const handleRemoveItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleConfirmSave = () => {
    if (!merchant.trim()) {
      setErrorMsg('Please enter the merchant or supplier name.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Please include at least one line item.');
      return;
    }
    const cleanItems = items.map((it) => ({
      id: it.id,
      name: it.name.trim() || 'Unnamed Item',
      qty: Number(it.qty) || 1,
      unit: it.unit || 'pcs',
      unitPrice: Number(it.unitPrice) || 0
    }));

    onSave({
      ...draft,
      merchant: merchant.trim(),
      date,
      time,
      receiptNumber: receiptNumber.trim(),
      paymentMethod,
      category,
      discount: Number(discount) || 0,
      total: Number(receiptTotal) || 0,
      notes: notes.trim(),
      items: cleanItems
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`px-4 py-3 border-b ${theme.border} ${theme.surface} flex items-center justify-between shrink-0`}>
        <button onClick={onCancel} className={`text-xs font-semibold flex items-center gap-1 ${theme.textSecondary}`}>
          <ChevronLeft className="w-4 h-4" />
          <span>Cancel</span>
        </button>
        <h1 className="text-base font-bold tracking-tight">Review receipt</h1>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#115E59]/10 text-[#115E59] dark:text-[#34D399]">
          Review draft
        </span>
      </div>

      {/* Scrollable Body */}
      <div className="resibo-review flex-1 overflow-y-auto no-scrollbar px-5 py-5 space-y-4">
        <div><h2 className="resibo-page-title">Check the details</h2><p className={`text-sm mt-1 ${theme.textSecondary}`}>{draft.isSample ? 'This example will be saved as a sample receipt.' : 'Review each field against the original receipt.'}</p></div>
        {/* Collapsible Receipt Thumbnail Preview */}
        {draft.imageUrl && (
          <div className={`rounded-xl border ${theme.border} ${theme.surface} overflow-hidden`}>
            <button
              onClick={() => setImageExpanded((e) => !e)}
              className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold"
            >
              <span className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#115E59] dark:text-[#34D399]" />
                <span>Original Receipt Image</span>
              </span>
              <span className="text-[11px] text-[#115E59] dark:text-[#34D399]">
                {imageExpanded ? 'Collapse' : 'Tap to inspect'}
              </span>
            </button>
            {imageExpanded && (
              <div className="p-3 bg-black/5 flex justify-center border-t border-slate-200/50">
                <img
                  src={draft.imageUrl}
                  alt="Receipt"
                  className="max-h-64 object-contain rounded shadow-xs"
                />
              </div>
            )}
          </div>
        )}

        {/* Math Verification / Discrepancy Banner */}
        {hasDiscrepancy ? (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[11px]">
                <p className="font-bold text-amber-700 dark:text-amber-300">
                  Total Mismatch ({formatCurrency(discrepancy, currency)})
                </p>
                <p className={theme.textSecondary}>
                  Items minus discount = <strong className="tabular-nums">{formatCurrency(expectedTotal, currency)}</strong>, but receipt total is{' '}
                  <strong className="tabular-nums">{formatCurrency(receiptTotal, currency)}</strong>.
                </p>
              </div>
            </div>
            <button
              onClick={() => setReceiptTotal(expectedTotal)}
              className="shrink-0 px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-[10px] font-bold"
            >
              Sync Total
            </button>
          </div>
        ) : (
          <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-[11px] text-emerald-700 dark:text-[#34D399] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Math verified: Line items match receipt total ({formatCurrency(receiptTotal, currency)}).</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {/* Merchant & Metadata Form */}
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-3`}>
          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Merchant / Supplier Name *
            </label>
            <input
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${theme.inputBg}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums ${theme.inputBg}`}
              />
            </div>
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
                Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums ${theme.inputBg}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
                Receipt / OR #
                {uncertainFields.includes('receiptNumber') && (
                  <span className="ml-1 text-amber-600 font-bold">(Check)</span>
                )}
              </label>
              <input
                type="text"
                value={receiptNumber}
                onChange={(e) => setReceiptNumber(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-xl border text-xs tabular-nums ${
                  uncertainFields.includes('receiptNumber')
                    ? 'bg-amber-50 border-amber-400 text-slate-900'
                    : theme.inputBg
                }`}
              />
            </div>
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-xl border text-xs ${theme.inputBg}`}
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-medium ${theme.inputBg}`}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Line Items Editor */}
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-2.5`}>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold">Line items ({items.length})</h3>
            <button
              onClick={handleAddItem}
              className="text-xs font-semibold text-[#115E59] dark:text-[#34D399] flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => {
              const lineTotal = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
              return (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-xl border space-y-2 ${
                    item.uncertain
                      ? 'bg-amber-500/10 border-amber-400'
                      : `${theme.border} ${theme.surfaceSubtle}`
                  }`}
                >
                  {item.uncertain && (
                    <div className="text-[10px] font-bold text-amber-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>Double-check the quantity and price</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Item name"
                      value={item.name}
                      onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                      className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${theme.inputBg}`}
                    />
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-12 gap-1.5 items-center">
                    <div className="col-span-3">
                      <label className={`block text-[9px] ${theme.textSecondary}`}>Qty</label>
                      <input
                        type="number"
                        step="any"
                        value={item.qty}
                        onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                        className={`w-full px-2 py-1 rounded-lg border text-xs tabular-nums ${theme.inputBg}`}
                      />
                    </div>
                    <div className="col-span-3">
                      <label className={`block text-[9px] ${theme.textSecondary}`}>Unit</label>
                      <select
                        value={item.unit}
                        onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                        className={`w-full px-1.5 py-1 rounded-lg border text-xs ${theme.inputBg}`}
                      >
                        {UNIT_OPTIONS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-3">
                      <label className={`block text-[9px] ${theme.textSecondary}`}>Unit ₱</label>
                      <input
                        type="number"
                        step="any"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(item.id, 'unitPrice', e.target.value)}
                        className={`w-full px-2 py-1 rounded-lg border text-xs tabular-nums ${theme.inputBg}`}
                      />
                    </div>
                    <div className="col-span-3 text-right">
                      <label className={`block text-[9px] ${theme.textSecondary}`}>Subtotal</label>
                      <div className="text-xs font-bold tabular-nums py-1">
                        {formatCurrency(lineTotal, currency)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Totals & Notes */}
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-3`}>
          <div className="flex items-center justify-between text-xs">
            <span className={theme.textSecondary}>Items Subtotal</span>
            <span className="font-semibold tabular-nums">{formatCurrency(itemsSubtotal, currency)}</span>
          </div>

          <div className="flex items-center justify-between gap-4 text-xs">
            <span className={theme.textSecondary}>Discount (₱)</span>
            <input
              type="number"
              step="any"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className={`w-28 px-2.5 py-1.5 rounded-lg border text-right text-xs tabular-nums ${theme.inputBg}`}
            />
          </div>

          <div className="flex items-center justify-between gap-4 text-xs pt-2 border-t border-slate-200/50">
            <span className="font-bold">Total Amount (₱)</span>
            <input
              type="number"
              step="any"
              value={receiptTotal}
              onChange={(e) => setReceiptTotal(e.target.value)}
              className={`w-32 px-2.5 py-1.5 rounded-lg border text-right text-sm font-bold tabular-nums text-[#115E59] dark:text-[#34D399] ${theme.inputBg}`}
            />
          </div>

          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add supplier notes or delivery remarks..."
              className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.inputBg}`}
            />
          </div>
        </div>
      </div>

      {/* Sticky Confirm Footer */}
      <div className={`p-4 border-t ${theme.border} ${theme.surface} shrink-0`}>
        <button
          onClick={handleConfirmSave}
          className="w-full py-3 rounded-xl bg-[#115E59] hover:bg-[#0F504C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
          <span>Confirm & Save Receipt ({formatCurrency(receiptTotal, currency)})</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SCREEN 5 — RECEIPT HISTORY / DIGITAL ARCHIVE
// ============================================================================

function ReceiptHistoryScreen({
  receipts,
  categories,
  currency,
  theme,
  onSelectReceipt,
  onManualClick,
  onScanClick
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPayment, setSelectedPayment] = useState('All');
  const [dateFilter, setDateFilter] = useState('All'); // 'All' | '2026-12' | '2026-11'
  const [sortBy, setSortBy] = useState('dateDesc'); // 'dateDesc' | 'amountDesc'

  // Detect potential duplicate receipts (same merchant + date + total)
  const duplicateIds = useMemo(() => {
    const seen = new Map();
    const dupes = new Set();
    receipts.forEach((r) => {
      const sig = `${r.merchant.toLowerCase().trim()}|${r.date}|${Number(r.total)}`;
      if (seen.has(sig)) {
        dupes.add(r.id);
        dupes.add(seen.get(sig));
      } else {
        seen.set(sig, r.id);
      }
    });
    return dupes;
  }, [receipts]);

  // Filter and sort receipts
  const filteredReceipts = useMemo(() => {
    return receipts
      .filter((r) => {
        if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
        if (selectedPayment !== 'All' && r.paymentMethod !== selectedPayment) return false;
        if (dateFilter !== 'All' && !r.date.startsWith(dateFilter)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const inMerchant = r.merchant.toLowerCase().includes(q);
          const inItems = r.items.some((it) => it.name.toLowerCase().includes(q));
          const inNotes = (r.notes || '').toLowerCase().includes(q);
          return inMerchant || inItems || inNotes;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amountDesc') return Number(b.total) - Number(a.total);
        return (b.date + (b.time || '')).localeCompare(a.date + (a.time || ''));
      });
  }, [receipts, selectedCategory, selectedPayment, dateFilter, searchQuery, sortBy]);

  // Group filtered receipts by YYYY-MM
  const groupedByMonth = useMemo(() => {
    const groups = {};
    filteredReceipts.forEach((r) => {
      const key = r.date.slice(0, 7);
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredReceipts]);

  return (
    <div className="resibo-screen px-5 pt-6 pb-7 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="resibo-page-title">Receipts</h1>
          <p className={`text-xs ${theme.textSecondary}`}>
            {filteredReceipts.length} record{filteredReceipts.length === 1 ? '' : 's'} stored locally
          </p>
        </div>
        <button
          onClick={onManualClick}
          className="px-3 py-1.5 rounded-xl bg-[#115E59] text-white text-xs font-semibold flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Manual</span>
        </button>
      </div>

      {/* Duplicate Warning Banner */}
      {duplicateIds.size > 0 && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Possible duplicate receipt detected ({duplicateIds.size} entries share identical merchant, date & total).
          </span>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${theme.textSecondary}`} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search merchant or item (e.g. Fresh Milk)..."
          className={`w-full pl-9 pr-8 py-2.5 rounded-xl border text-xs ${theme.inputBg}`}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filter & Sort Controls */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {/* Sort Button */}
          <button
            onClick={() => setSortBy((s) => (s === 'dateDesc' ? 'amountDesc' : 'dateDesc'))}
            className={`shrink-0 px-2.5 py-1.5 rounded-lg border ${theme.border} ${theme.surface} text-[11px] font-semibold flex items-center gap-1`}
          >
            <ArrowUpDown className="w-3 h-3 text-[#115E59] dark:text-[#34D399]" />
            <span>{sortBy === 'dateDesc' ? 'Newest' : 'Highest ₱'}</span>
          </button>

          {/* Date Filter */}
          {[
            { id: 'All', label: 'All Dates' },
            { id: '2026-12', label: 'Dec 2026' },
            { id: '2026-11', label: 'Nov 2026' }
          ].map((df) => (
            <button
              key={df.id}
              onClick={() => setDateFilter(df.id)}
              className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                dateFilter === df.id
                  ? 'bg-[#115E59] border-[#115E59] text-white'
                  : `${theme.border} ${theme.surface} ${theme.textSecondary}`
              }`}
            >
              {df.label}
            </button>
          ))}

          {/* Payment Filter Dropdown */}
          <select
            value={selectedPayment}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className={`shrink-0 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${theme.inputBg}`}
          >
            <option value="All">All Payments</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#115E59]/15 border-[#115E59] text-[#115E59] dark:text-[#34D399] font-semibold'
                  : `${theme.border} ${theme.surface} ${theme.textSecondary}`
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Monthly Grouped Receipts List */}
      {groupedByMonth.length === 0 ? (
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-8 text-center mt-4`}>
          <Receipt className={`w-9 h-9 mx-auto mb-2 ${theme.textSecondary}`} />
          <p className="text-sm font-bold">No matching receipts</p>
          <p className={`text-xs mt-1 ${theme.textSecondary}`}>
            Adjust your filters or scan a new paper receipt.
          </p>
          <button
            onClick={onScanClick}
            className="mt-4 px-4 py-2 rounded-xl bg-[#115E59] text-white text-xs font-semibold"
          >
            Scan Receipt
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByMonth.map(([monthKey, monthItems]) => {
            const monthSum = monthItems.reduce((s, r) => s + Number(r.total || 0), 0);
            return (
              <div key={monthKey} className="space-y-2">
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="text-xs font-bold text-[#64748B]">{formatMonthLabel(monthKey)}</h2>
                  <span className="text-xs font-bold tabular-nums text-[#115E59] dark:text-[#34D399]">
                    {formatCurrency(monthSum, currency)}
                  </span>
                </div>

                <div className="space-y-2">
                  {monthItems.map((rec) => {
                    const isDupe = duplicateIds.has(rec.id);
                    return (
                      <button
                        key={rec.id}
                        onClick={() => onSelectReceipt(rec.id)}
                        className={`w-full rounded-xl border ${
                          isDupe ? 'border-amber-400' : theme.border
                        } ${theme.surface} p-3 flex items-center gap-3 text-left hover:border-[#115E59] transition-colors`}
                      >
                        {/* Thumbnail Preview */}
                        <div
                          className={`w-11 h-12 rounded-lg border ${theme.border} ${theme.surfaceSubtle} overflow-hidden flex items-center justify-center shrink-0`}
                        >
                          {rec.imageUrl ? (
                            <img
                              src={rec.imageUrl}
                              alt={rec.merchant}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className={`w-4 h-4 ${theme.textSecondary}`} />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold truncate">{rec.merchant}</span>
                            {rec.isSample ? (
                              <span className="shrink-0 text-[9px] font-semibold px-1.5 py-0.2 rounded bg-slate-500/15 text-slate-500">
                                Sample
                              </span>
                            ) : (
                              <span className="shrink-0 text-[9px] font-semibold px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-[#34D399]">
                                Verified
                              </span>
                            )}
                            {isDupe && (
                              <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700">
                                Duplicate?
                              </span>
                            )}
                          </div>

                          <div className={`text-[11px] mt-0.5 flex items-center gap-1.5 ${theme.textSecondary}`}>
                            <span>{formatShortDate(rec.date)}</span>
                            <span>•</span>
                            <span>{rec.paymentMethod}</span>
                          </div>

                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#115E59]/10 text-[#115E59] dark:text-[#34D399]">
                              {rec.category}
                            </span>
                            {rec.posExported && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-[#34D399]">
                                Synced to POS
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Amount */}
                        <div className="text-right shrink-0">
                          <div className="text-xs font-bold tabular-nums">
                            {formatCurrency(rec.total, currency)}
                          </div>
                          <div className={`text-[10px] mt-0.5 ${theme.textSecondary}`}>
                            {rec.items.length} item{rec.items.length === 1 ? '' : 's'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// RECEIPT DETAIL DRAWER MODAL
// ============================================================================

function ReceiptDetailDrawer({ receipt, currency, theme, onClose, onEdit, onDelete, onExportPos }) {
  return (
    <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-[1px] flex flex-col justify-end">
      <div
        className={`max-h-[88%] rounded-t-[26px] border-t ${theme.border} ${theme.surface} flex flex-col overflow-hidden shadow-2xl animate-sheet-up`}
      >
        {/* Sheet Drag Handle */}
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-9 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Drawer Header */}
        <div className="px-4 pb-2.5 border-b border-slate-200/40 dark:border-[#1D2B27] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#115E59] dark:text-[#34D399]">
              Receipt Ledger
            </span>
            {receipt.isSample && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-500/10 text-slate-500">
                Sample
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-500/10 flex items-center justify-center active:scale-95 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold tracking-tight">{receipt.merchant}</h2>
              <p className={`text-xs mt-0.5 tabular-nums ${theme.textSecondary}`}>
                {formatShortDate(receipt.date)} {receipt.time ? `• ${receipt.time}` : ''} •{' '}
                {receipt.paymentMethod}
              </p>
              {receipt.receiptNumber && (
                <p className={`text-[11px] font-mono-code mt-1 ${theme.textSecondary}`}>
                  OR/REF: {receipt.receiptNumber}
                </p>
              )}
            </div>
            <div className="text-right">
              <div className="text-xl font-bold tabular-nums text-[#115E59] dark:text-[#34D399]">
                {formatCurrency(receipt.total, currency)}
              </div>
              <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#115E59]/10 text-[#115E59] dark:text-[#34D399] mt-0.5">
                {receipt.category}
              </span>
            </div>
          </div>

          {/* Receipt Image if available */}
          {receipt.imageUrl && (
            <div className={`rounded-xl border ${theme.border} ${theme.surfaceSubtle} p-3 flex justify-center`}>
              <img
                src={receipt.imageUrl}
                alt="Receipt scan"
                className="max-h-48 object-contain rounded shadow-xs"
              />
            </div>
          )}

          {/* Itemized Breakdown */}
          <div className={`rounded-xl border ${theme.border} overflow-hidden`}>
            <div className={`px-3 py-2 text-[11px] font-bold uppercase tracking-wider ${theme.surfaceSubtle} ${theme.textSecondary}`}>
              Itemized Breakdown ({receipt.items.length})
            </div>
            <div className="divide-y divide-slate-200/40">
              {receipt.items.map((it) => (
                <div key={it.id} className="px-3 py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold">{it.name}</div>
                    <div className={`text-[11px] tabular-nums ${theme.textSecondary}`}>
                      {it.qty} {it.unit} × {formatCurrency(it.unitPrice, currency)}
                    </div>
                  </div>
                  <div className="font-bold tabular-nums">
                    {formatCurrency(it.qty * it.unitPrice, currency)}
                  </div>
                </div>
              ))}
            </div>
            {Number(receipt.discount) > 0 && (
              <div className="px-3 py-2 border-t border-slate-200/40 flex justify-between text-xs text-emerald-600">
                <span>Discount Applied</span>
                <span className="tabular-nums">-{formatCurrency(receipt.discount, currency)}</span>
              </div>
            )}
          </div>

          {receipt.notes && (
            <div className={`p-3 rounded-xl border ${theme.border} ${theme.surfaceSubtle} text-xs`}>
              <span className={`block text-[10px] font-bold uppercase mb-0.5 ${theme.textSecondary}`}>
                Notes
              </span>
              <p>{receipt.notes}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className={`p-4 border-t ${theme.border} ${theme.surface} space-y-2.5 shrink-0`}>
          {receipt.mode === 'business' && (
            <button
              onClick={onExportPos}
              className="w-full h-11 rounded-xl bg-[#115E59]/10 hover:bg-[#115E59]/20 active:scale-[0.98] transition-all text-[#115E59] dark:text-[#34D399] font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Send to Yiyo's Corner POS Bridge</span>
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onEdit}
              className={`h-11 rounded-xl border ${theme.border} font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Receipt</span>
            </button>
            <button
              onClick={onDelete}
              className="h-11 rounded-xl bg-rose-500/10 text-rose-600 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SCREEN 6 — MANUAL EXPENSE ENTRY (PALENGKE / NO-RECEIPT PURCHASES)
// ============================================================================

function ManualExpenseScreen({ mode, categories, currency, theme, initialPhoto, onBack, onSave }) {
  const [description, setDescription] = useState('');
  const [supplier, setSupplier] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [date, setDate] = useState(initialPhoto ? '' : '2026-12-06');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState(initialPhoto ?? null);
  const [itemize, setItemize] = useState(false);
  const [items, setItems] = useState([{ id: 'm1', name: '', qty: 1, unit: 'kg', unitPrice: 0 }]);
  const [error, setError] = useState('');

  const handlePhotoAttach = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAttachmentUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const computedTotal = useMemo(() => {
    if (itemize) {
      return items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0);
    }
    return Number(amount) || 0;
  }, [itemize, items, amount]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!supplier.trim() && !description.trim()) {
      setError('Please enter a supplier or expense description.');
      return;
    }
    if (computedTotal <= 0) {
      setError('Please enter an amount greater than ₱0.');
      return;
    }

    const finalItems = itemize
      ? items.map((it, idx) => ({
          id: `mi-${Date.now()}-${idx}`,
          name: it.name.trim() || description || 'Market Purchase',
          qty: Number(it.qty) || 1,
          unit: it.unit || 'pcs',
          unitPrice: Number(it.unitPrice) || 0
        }))
      : [
          {
            id: `mi-${Date.now()}`,
            name: description.trim() || 'Direct Purchase',
            qty: 1,
            unit: 'pcs',
            unitPrice: computedTotal
          }
        ];

    onSave({
      id: `rec-manual-${Date.now()}`,
      mode,
      isSample: false,
      merchant: supplier.trim() || description.trim(),
      date,
      time: '09:00',
      receiptNumber: `MANUAL-${String(Date.now()).slice(-4)}`,
      paymentMethod,
      category,
      discount: 0,
      total: computedTotal,
      notes: notes.trim() || description.trim(),
      source: 'manual',
      posExported: false,
      imageUrl: attachmentUrl,
      items: finalItems
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className={`px-4 py-3 border-b ${theme.border} ${theme.surface} flex items-center justify-between shrink-0`}>
        <button onClick={onBack} className={`text-xs font-semibold flex items-center gap-1 ${theme.textSecondary}`}>
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="text-base font-bold tracking-tight">New expense</h1>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
          {initialPhoto ? 'Receipt photo' : 'No-OR Mode'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {initialPhoto ? (
          <details className="resibo-panel p-3">
            <summary className="cursor-pointer text-sm font-semibold">View attached receipt photo</summary>
            <img src={attachmentUrl} alt="Attached receipt" className="mt-2 max-h-72 mx-auto object-contain" />
          </details>
        ) : (
          <p className={`text-xs ${theme.textSecondary}`}>
            Ideal for wet market (<em>palengke</em>), jeepney fares, and local vendors without printed receipts.
          </p>
        )}

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-medium">
            {error}
          </div>
        )}

        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4 space-y-3`}>
          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Expense Description *
            </label>
            <input
              type="text"
              placeholder="e.g., Fresh calamansi & muscovado sugar"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.inputBg}`}
            />
          </div>

          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Supplier / Vendor *
            </label>
            <input
              type="text"
              placeholder="e.g., Naga Public Market (Aling Rosa)"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.inputBg}`}
            />
          </div>

          {!itemize && (
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
                Total Amount (₱) *
              </label>
              <input
                type="number"
                step="any"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border text-base font-bold tabular-nums text-[#115E59] dark:text-[#34D399] ${theme.inputBg}`}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-xl border text-xs ${theme.inputBg}`}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={`w-full px-2.5 py-2 rounded-xl border text-xs ${theme.inputBg}`}
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="manual-transaction-date" className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Transaction Date
            </label>
            <input
              id="manual-transaction-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs tabular-nums ${theme.inputBg}`}
            />
          </div>
        </div>

        {/* Optional Itemized Breakdown Toggle */}
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-3`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold">Itemize Purchases</div>
              <div className={`text-[11px] ${theme.textSecondary}`}>
                Track unit prices (kg, L, pcs) for price history
              </div>
            </div>
            <button
              type="button"
              onClick={() => setItemize((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                itemize ? 'bg-[#115E59]' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  itemize ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {itemize && (
            <div className="space-y-2 pt-2 border-t border-slate-200/40">
              {items.map((it) => (
                <div key={it.id} className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="text"
                    placeholder="Item"
                    value={it.name}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) => (row.id === it.id ? { ...row, name: e.target.value } : row))
                      )
                    }
                    className={`col-span-5 px-2 py-1.5 rounded-lg border text-xs ${theme.inputBg}`}
                  />
                  <input
                    type="number"
                    step="any"
                    placeholder="Qty"
                    value={it.qty}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) =>
                          row.id === it.id ? { ...row, qty: Number(e.target.value) } : row
                        )
                      )
                    }
                    className={`col-span-2 px-1.5 py-1.5 rounded-lg border text-xs tabular-nums ${theme.inputBg}`}
                  />
                  <select
                    value={it.unit}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) => (row.id === it.id ? { ...row, unit: e.target.value } : row))
                      )
                    }
                    className={`col-span-2 px-1 py-1.5 rounded-lg border text-xs ${theme.inputBg}`}
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="any"
                    placeholder="₱/unit"
                    value={it.unitPrice || ''}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row) =>
                          row.id === it.id ? { ...row, unitPrice: Number(e.target.value) } : row
                        )
                      )
                    }
                    className={`col-span-3 px-2 py-1.5 rounded-lg border text-xs tabular-nums ${theme.inputBg}`}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { id: `m-${Date.now()}`, name: '', qty: 1, unit: 'kg', unitPrice: 0 }
                  ])
                }
                className="text-xs font-semibold text-[#115E59] dark:text-[#34D399] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add another item</span>
              </button>
            </div>
          )}
        </div>

        {/* Optional Photo Attachment & Notes */}
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-3`}>
          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Optional Photo Attachment (Goods or Handwritten Note)
            </label>
            <label
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed ${theme.border} cursor-pointer text-xs font-medium`}
            >
              <Camera className="w-4 h-4 text-[#115E59] dark:text-[#34D399]" />
              <span>{attachmentUrl ? 'Photo Attached (Change)' : 'Attach Photo'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoAttach} className="hidden" />
            </label>
          </div>

          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional remarks..."
              className={`w-full px-3 py-2 rounded-xl border text-xs ${theme.inputBg}`}
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-[#115E59] hover:bg-[#0F504C] text-white font-bold text-xs shadow-sm"
        >
          Save Manual Expense ({formatCurrency(computedTotal, currency)})
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// SCREEN 7 & SCREEN 8 — ANALYTICS DASHBOARD + SUPPLIER & PRICE TRACKER
// ============================================================================

function AnalyticsAndTrackerScreen({
  subTab,
  setSubTab,
  receipts,
  currency,
  mode,
  theme,
  darkMode
}) {
  const [period, setPeriod] = useState('Monthly'); // 'Daily' | 'Weekly' | 'Monthly' | 'Yearly'

  // Spending Overview Calculations
  const totalSpent = useMemo(
    () => receipts.reduce((s, r) => s + Number(r.total || 0), 0),
    [receipts]
  );

  const avgTransaction = useMemo(
    () => (receipts.length > 0 ? totalSpent / receipts.length : 0),
    [totalSpent, receipts.length]
  );

  // Trend Chart Series based on Period Filter
  const trendSeries = useMemo(() => {
    if (period === 'Daily') {
      const days = ['Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5', 'Dec 6'];
      return days.map((d, i) => {
        const iso = `2026-12-0${i + 1}`;
        const sum = receipts
          .filter((r) => r.date === iso)
          .reduce((acc, r) => acc + Number(r.total || 0), 0);
        return { label: d, amount: sum };
      });
    }
    if (period === 'Weekly') {
      return [
        { label: 'Wk 1 Nov', amount: receipts.filter((r) => r.date >= '2026-11-01' && r.date <= '2026-11-14').reduce((s, r) => s + Number(r.total || 0), 0) },
        { label: 'Wk 3 Nov', amount: receipts.filter((r) => r.date >= '2026-11-15' && r.date <= '2026-11-30').reduce((s, r) => s + Number(r.total || 0), 0) },
        { label: 'Wk 1 Dec', amount: receipts.filter((r) => r.date >= '2026-12-01' && r.date <= '2026-12-07').reduce((s, r) => s + Number(r.total || 0), 0) }
      ];
    }
    if (period === 'Yearly') {
      const totals = new Map<string, number>();
      receipts.forEach((receipt) => {
        const year = receipt.date.slice(0, 4);
        totals.set(year, (totals.get(year) ?? 0) + Number(receipt.total || 0));
      });
      return [...totals.keys()].sort().map((year) => ({ label: year, amount: totals.get(year) }));
    }
    // Monthly default
    return [
      { label: 'Oct 2026', amount: receipts.filter((r) => r.date.startsWith('2026-10')).reduce((s, r) => s + Number(r.total || 0), 0) },
      { label: 'Nov 2026', amount: receipts.filter((r) => r.date.startsWith('2026-11')).reduce((s, r) => s + Number(r.total || 0), 0) },
      { label: 'Dec 2026', amount: receipts.filter((r) => r.date.startsWith('2026-12')).reduce((s, r) => s + Number(r.total || 0), 0) }
    ];
  }, [receipts, period]);

  // Category Breakdown
  const categoryData = useMemo(() => {
    const map = {};
    receipts.forEach((r) => {
      map[r.category] = (map[r.category] || 0) + Number(r.total || 0);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [receipts]);

  // Top Suppliers
  const topSuppliers = useMemo(() => {
    const map = {};
    receipts.forEach((r) => {
      if (!map[r.merchant]) map[r.merchant] = { name: r.merchant, total: 0, count: 0 };
      map[r.merchant].total += Number(r.total || 0);
      map[r.merchant].count += 1;
    });
    return Object.values(map)
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);
  }, [receipts]);

  // Most Frequently Purchased Items
  const frequentItems = useMemo(() => {
    const map = {};
    receipts.forEach((r) => {
      r.items.forEach((it) => {
        const key = normalizeItemKey(it.name);
        if (!map[key]) map[key] = { name: key, timesBought: 0, totalQty: 0, unit: it.unit, totalSpend: 0 };
        map[key].timesBought += 1;
        map[key].totalQty += Number(it.qty) || 0;
        map[key].totalSpend += (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
      });
    });
    return Object.values(map)
      .sort((a, b) => b.timesBought - a.timesBought || b.totalSpend - a.totalSpend)
      .slice(0, 5);
  }, [receipts]);

  // Data-driven Insight Strings derived directly from user's receipts
  const insights = useMemo(() => {
    const list = [];
    if (categoryData.length > 0) {
      const topCat = categoryData[0];
      const pct = totalSpent > 0 ? Math.round((topCat.value / totalSpent) * 100) : 0;
      list.push(
        `${topCat.name} accounts for ${pct}% (${formatCurrency(topCat.value, currency)}) of your recorded ${mode} spend.`
      );
    }
    if (topSuppliers.length > 0) {
      list.push(
        `${topSuppliers[0].name} is your top supplier across ${topSuppliers[0].count} receipt(s) totaling ${formatCurrency(topSuppliers[0].total, currency)}.`
      );
    }
    return list;
  }, [categoryData, topSuppliers, totalSpent, currency, mode]);

  return (
    <div className="resibo-screen px-5 pt-6 pb-7 space-y-4">
      <h1 className="resibo-page-title">Analytics</h1>
      {/* Top Segmented Toggle: Spending Overview vs Supplier & Price Tracker */}
      <div className={`p-1 rounded-xl border ${theme.border} ${theme.surfaceSubtle} grid grid-cols-2 gap-1`}>
        <button
          onClick={() => setSubTab('overview')}
          aria-pressed={subTab === 'overview'}
          className={`py-2 rounded-lg text-xs font-bold transition-all ${
            subTab === 'overview'
              ? 'bg-[#115E59] text-white shadow-xs'
              : `${theme.textSecondary}`
          }`}
        >
          Spending Overview
        </button>
        <button
          onClick={() => setSubTab('prices')}
          aria-pressed={subTab === 'prices'}
          className={`py-2 rounded-lg text-xs font-bold transition-all ${
            subTab === 'prices'
              ? 'bg-[#115E59] text-white shadow-xs'
              : `${theme.textSecondary}`
          }`}
        >
          Supplier Price Tracker
        </button>
      </div>

      {subTab === 'overview' ? (
        <div className="space-y-4">
          {/* Period Filter Pills */}
          <div className="flex items-center justify-between gap-1">
            {['Daily', 'Weekly', 'Monthly', 'Yearly'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                aria-pressed={period === p}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  period === p
                    ? 'bg-[#115E59]/15 border-[#115E59] text-[#115E59] dark:text-[#34D399]'
                    : `${theme.border} ${theme.surface} ${theme.textSecondary}`
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Spending Trend Area Chart */}
          <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4`}>
            <h2 className="resibo-section-title mb-3">Spending trend</h2>
            {receipts.length ? <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendSeries} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={darkMode ? '#304039' : '#E2E8F0'} />
                  <XAxis dataKey="label" padding={{ left: 22, right: 22 }} tick={{ fontSize: 11, fill: darkMode ? '#A6B6AD' : '#53635E' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: darkMode ? '#A6B6AD' : '#53635E' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val, currency), 'Spent']}
                    contentStyle={{
                      fontSize: '11px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: darkMode ? '#16221F' : '#FFFFFF',
                      color: darkMode ? '#F1F5F3' : '#172521'
                    }}
                  />
                  <Area
                    type="linear"
                    dataKey="amount"
                    stroke={darkMode ? '#79D6A6' : '#115E59'}
                    strokeWidth={2.5}
                    fill={darkMode ? '#79D6A6' : '#115E59'}
                    fillOpacity={0.14}
                    dot={{ r: 3 }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div> : <p className={`text-sm ${theme.textSecondary}`}>Your spending trend will appear here after you add a receipt.</p>}
          </div>

          {receipts.length > 0 && (
            <dl className={`px-1 divide-y ${theme.border}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5">
                <dt className={`text-xs ${theme.textSecondary}`}>Total across all receipts</dt>
                <dd className="text-sm font-semibold tabular-nums">{formatCurrency(totalSpent, currency)}</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5">
                <dt className={`text-xs ${theme.textSecondary}`}>Average across {receipts.length} {receipts.length === 1 ? 'receipt' : 'receipts'}</dt>
                <dd className="text-sm font-semibold tabular-nums">{formatCurrency(avgTransaction, currency)}</dd>
              </div>
              {topSuppliers[0] && (
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5">
                  <dt className={`text-xs ${theme.textSecondary}`}>Top supplier</dt>
                  <dd className="min-w-0 break-words text-sm font-semibold">
                    {topSuppliers[0].name} · {formatCurrency(topSuppliers[0].total, currency)}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {/* Category Breakdown */}
          <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4 space-y-3`}>
            <h2 className="text-xs font-bold">Expense Category Breakdown</h2>
            {categoryData.length === 0 ? (
              <p className={`text-xs ${theme.textSecondary}`}>No expense data available yet.</p>
            ) : (
              <div className="space-y-2.5">
                {categoryData.map((cat) => {
                  const pct = totalSpent > 0 ? Math.round((cat.value / totalSpent) * 100) : 0;
                  return (
                    <div key={cat.name}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold">{cat.name}</span>
                        <span className="tabular-nums font-bold">
                          {formatCurrency(cat.value, currency)}{' '}
                          <span className={`font-normal text-[11px] ${theme.textSecondary}`}>
                            ({pct}%)
                          </span>
                        </span>
                      </div>
                      <div className={`w-full h-2 rounded-full ${theme.surfaceSubtle} overflow-hidden`}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(pct, 5)}%`,
                            backgroundColor: CATEGORY_COLORS[cat.name] || '#115E59'
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Frequently Purchased Items */}
          <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4 space-y-2.5`}>
            <h2 className="text-xs font-bold">Most Frequently Purchased Items</h2>
            {frequentItems.length === 0 ? (
              <p className={`text-xs ${theme.textSecondary}`}>No itemized records yet.</p>
            ) : (
              <div className="divide-y divide-slate-200/40">
                {frequentItems.map((item) => (
                  <div key={item.name} className="py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold">{item.name}</span>
                      <span className={`block text-[11px] tabular-nums ${theme.textSecondary}`}>
                        Bought {item.timesBought}× • {item.totalQty} {item.unit} total
                      </span>
                    </div>
                    <span className="font-bold tabular-nums">
                      {formatCurrency(item.totalSpend, currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Data-Derived Insights */}
          {insights.length > 0 && (
            <div className={`rounded-2xl border border-[#115E59]/30 bg-[#115E59]/5 p-3.5 space-y-1.5`}>
              <div className="text-xs font-bold text-[#115E59] dark:text-[#34D399] flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Recorded Data Summary</span>
              </div>
              {insights.map((line, i) => (
                <p key={i} className="text-xs leading-relaxed">
                  • {line}
                </p>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* SCREEN 8 — SUPPLIER & PRICE TRACKING */
        <SupplierPriceTrackerView
          receipts={receipts}
          currency={currency}
          theme={theme}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

// ============================================================================
// SCREEN 8 — SUPPLIER & INGREDIENT PRICE TRACKING VIEW
// ============================================================================

function SupplierPriceTrackerView({ receipts, currency, theme, darkMode }) {
  // Build standardized unit price history across all receipts
  const trackedItemsMap = useMemo(() => {
    const map = {};
    const sortedReceipts = [...receipts].sort((a, b) => a.date.localeCompare(b.date));

    sortedReceipts.forEach((rec) => {
      rec.items.forEach((it) => {
        const key = normalizeItemKey(it.name);
        // Standardize unit price (e.g., if matcha is in g, show per 100g or per unit)
        let normalizedUnit = it.unit;
        let normalizedUnitPrice = Number(it.unitPrice) || 0;
        if (key === 'Matcha Powder' && it.unit === 'g') {
          normalizedUnit = '100g';
          normalizedUnitPrice = normalizedUnitPrice * 100;
        }

        if (!map[key]) {
          map[key] = {
            name: key,
            unit: normalizedUnit,
            entries: []
          };
        }
        map[key].entries.push({
          date: rec.date,
          shortDate: formatShortDate(rec.date).replace(', 2026', ''),
          supplier: rec.merchant,
          qty: it.qty,
          rawUnit: it.unit,
          unitPrice: Number(normalizedUnitPrice.toFixed(2))
        });
      });
    });

    return map;
  }, [receipts]);

  const itemKeys = useMemo(() => {
    const priority = [
      'Fresh Milk',
      'Coffee Powder',
      'Matcha Powder',
      'Sugar',
      'Plastic Cups',
      'Straws',
      'Vanilla Syrup'
    ];
    const available = Object.keys(trackedItemsMap);
    const ordered = priority.filter((k) => available.includes(k));
    const rest = available.filter((k) => !priority.includes(k));
    return [...ordered, ...rest];
  }, [trackedItemsMap]);

  const [selectedItemKey, setSelectedItemKey] = useState(itemKeys[0] || 'Fresh Milk');

  useEffect(() => {
    if (itemKeys.length > 0 && !itemKeys.includes(selectedItemKey)) {
      setSelectedItemKey(itemKeys[0]);
    }
  }, [itemKeys, selectedItemKey]);

  const activeSeries = trackedItemsMap[selectedItemKey];

  if (!activeSeries) {
    return (
      <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-6 text-center`}>
        <Package className={`w-8 h-8 mx-auto mb-2 ${theme.textSecondary}`} />
        <p className="text-xs font-bold">No tracked items yet</p>
        <p className={`text-[11px] mt-1 ${theme.textSecondary}`}>
          Scan or add itemized receipts to compare ingredient prices across suppliers.
        </p>
      </div>
    );
  }

  const entries = activeSeries.entries;
  const latest = entries[entries.length - 1];
  const previous = entries.length > 1 ? entries[entries.length - 2] : latest;
  const priceDiff = latest.unitPrice - previous.unitPrice;
  const pctDiff = previous.unitPrice > 0 ? (priceDiff / previous.unitPrice) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Ingredient / Supply Pill Selector */}
      <div>
        <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${theme.textSecondary}`}>
          Select Supply / Ingredient
        </label>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {itemKeys.map((key) => (
            <button
              key={key}
              onClick={() => setSelectedItemKey(key)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                selectedItemKey === key
                  ? 'bg-[#115E59] border-[#115E59] text-white'
                  : `${theme.border} ${theme.surface} ${theme.textSecondary}`
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {/* Price Comparison Summary Card */}
      <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4`}>
        <div className="flex items-start justify-between">
          <div>
            <span className={`text-[11px] font-medium ${theme.textSecondary}`}>
              Latest Unit Price (per {activeSeries.unit})
            </span>
            <div className="text-2xl font-bold tabular-nums mt-0.5">
              {formatCurrency(latest.unitPrice, currency)}
              <span className={`text-xs font-normal ${theme.textSecondary}`}>
                /{activeSeries.unit}
              </span>
            </div>
            <p className={`text-[11px] mt-1 ${theme.textSecondary}`}>
              From <strong className={theme.textPrimary}>{latest.supplier}</strong>
            </p>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                priceDiff <= 0
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-[#34D399]'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              }`}
            >
              {priceDiff > 0 ? '+' : ''}
              {formatCurrency(priceDiff, currency)} ({pctDiff >= 0 ? '+' : ''}
              {pctDiff.toFixed(1)}%)
            </span>
            <p className={`text-[11px] mt-1.5 tabular-nums ${theme.textSecondary}`}>
              Prev: {formatCurrency(previous.unitPrice, currency)}/{activeSeries.unit}
            </p>
          </div>
        </div>
      </div>

      {/* Price Trend Line Chart */}
      <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4`}>
        <h3 className="text-xs font-bold mb-3">
          Unit Price History (₱ per {activeSeries.unit})
        </h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={entries} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#243430' : '#E2E8F0'} />
              <XAxis dataKey="shortDate" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip
                formatter={(val) => [`${formatCurrency(val, currency)} / ${activeSeries.unit}`, 'Unit Price']}
                contentStyle={{
                  fontSize: '11px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: darkMode ? '#16221F' : '#FFFFFF',
                  color: darkMode ? '#F1F5F3' : '#172521'
                }}
              />
              <Line
                type="monotone"
                dataKey="unitPrice"
                stroke="#115E59"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#34D399', stroke: '#115E59', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Purchase History Table by Supplier */}
      <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4 space-y-2.5`}>
        <h3 className="text-xs font-bold">Supplier Purchase History</h3>
        <div className="divide-y divide-slate-200/40">
          {[...entries].reverse().map((ent, i) => (
            <div key={i} className="py-2.5 flex items-center justify-between text-xs">
              <div className="min-w-0 pr-2">
                <div className="font-semibold truncate">{ent.supplier}</div>
                <div className={`text-[11px] tabular-nums ${theme.textSecondary}`}>
                  {formatShortDate(ent.date)} • Bought {ent.qty} {ent.rawUnit}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-bold tabular-nums text-[#115E59] dark:text-[#34D399]">
                  {formatCurrency(ent.unitPrice, currency)}/{activeSeries.unit}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SCREEN 9 — POS INTEGRATION MODULE (YIYO'S CORNER POS OFFLINE BRIDGE)
// ============================================================================

function PosIntegrationScreen({
  receipts,
  posCatalog,
  setPosCatalog,
  posMappings,
  setPosMappings,
  posSchemaKeys,
  setPosSchemaKeys,
  preselectedIds,
  currency,
  theme,
  showToast,
  onBack,
  onMarkExported
}) {
  const [selectedIds, setSelectedIds] = useState(() =>
    preselectedIds.length > 0
      ? preselectedIds
      : receipts.filter((r) => !r.posExported).slice(0, 2).map((r) => r.id)
  );
  const [exportType, setExportType] = useState('restock'); // 'restock' | 'expense'
  const [previewFormat, setPreviewFormat] = useState('json'); // 'json' | 'csv'

  // Inline "+ Add POS Inventory Item" State
  const [showAddSkuForm, setShowAddSkuForm] = useState(false);
  const [newSkuCode, setNewSkuCode] = useState('');
  const [newSkuName, setNewSkuName] = useState('');
  const [newSkuUnit, setNewSkuUnit] = useState('pc');
  const [newSkuCategory, setNewSkuCategory] = useState('Ingredients');

  // Configurable Schema Keys Drawer / Panel State
  const [showSchemaMapper, setShowSchemaMapper] = useState(false);
  const [enabledSchemaFields, setEnabledSchemaFields] = useState(() =>
    Object.keys(DEFAULT_POS_SCHEMA_KEYS).reduce((acc, k) => ({ ...acc, [k]: true }), {})
  );

  // Android Capacitor Share Intent Modal & Receiver Snippet Modal State
  const [shareSheetBatch, setShareSheetBatch] = useState(null);
  const [showReceiverCode, setShowReceiverCode] = useState(false);

  const batchId = useMemo(
    () => `YCP-BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${selectedIds.length}`,
    [selectedIds.length]
  );

  // Smart SKU auto-suggestion based on item name keywords
  const suggestPosSkuForItem = (itemKey) => {
    const existing = posMappings[itemKey];
    if (existing && posCatalog.some((p) => p.sku === existing.sku)) {
      return existing;
    }
    const lower = itemKey.toLowerCase();
    const match = posCatalog.find((p) => {
      const pLower = p.name.toLowerCase();
      if (lower.includes('milk') && pLower.includes('milk')) return true;
      if (lower.includes('coffee') && pLower.includes('coffee')) return true;
      if (lower.includes('matcha') && pLower.includes('matcha')) return true;
      if (lower.includes('sugar') && pLower.includes('sugar')) return true;
      if (lower.includes('cup') && pLower.includes('cup')) return true;
      if (lower.includes('straw') && pLower.includes('straw')) return true;
      if (lower.includes('syrup') && pLower.includes('syrup')) return true;
      return false;
    });
    return {
      sku: match ? match.sku : posCatalog[0]?.sku || 'INV-CUSTOM-01',
      multiplier: existing?.multiplier || 1
    };
  };

  const toggleReceiptSelection = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectedReceipts = useMemo(
    () => receipts.filter((r) => selectedIds.includes(r.id)),
    [receipts, selectedIds]
  );

  // Extract unique items across selected receipts for POS SKU mapping
  const uniqueItemsToMap = useMemo(() => {
    const map = {};
    selectedReceipts.forEach((r) => {
      r.items.forEach((it) => {
        const key = normalizeItemKey(it.name);
        if (!map[key]) {
          map[key] = {
            key,
            sampleUnit: it.unit,
            totalQty: 0,
            totalCost: 0
          };
        }
        map[key].totalQty += Number(it.qty) || 0;
        map[key].totalCost += (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
      });
    });
    return Object.values(map);
  }, [selectedReceipts]);

  const handleMappingChange = (itemKey, sku) => {
    setPosMappings((prev) => ({
      ...prev,
      [itemKey]: { ...(prev[itemKey] || { multiplier: 1 }), sku }
    }));
  };

  const handleMultiplierChange = (itemKey, mult) => {
    setPosMappings((prev) => ({
      ...prev,
      [itemKey]: { ...suggestPosSkuForItem(itemKey), multiplier: Number(mult) || 1 }
    }));
  };

  const handleAddCustomPosItem = (e) => {
    e.preventDefault();
    if (!newSkuName.trim()) return;
    const formattedSku =
      newSkuCode.trim().toUpperCase() ||
      `INV-${newSkuName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)}-${posCatalog.length + 1}`;

    if (posCatalog.some((p) => p.sku === formattedSku)) {
      showToast('SKU code already exists in POS catalog', 'info');
      return;
    }

    const created = {
      sku: formattedSku,
      name: newSkuName.trim(),
      baseUnit: newSkuUnit,
      category: newSkuCategory
    };
    setPosCatalog((prev) => [created, ...prev]);
    setNewSkuCode('');
    setNewSkuName('');
    setShowAddSkuForm(false);
    showToast(`Added ${created.sku} to POS Catalog`);
  };

  // Build structured export payload using customizable POS schema keys
  const exportPayload = useMemo(() => {
    if (exportType === 'expense') {
      return selectedReceipts.map((r) => ({
        sourceApp: 'Resibo',
        targetPos: "Yiyo's Corner POS",
        recordType: 'EXPENSE_ENTRY',
        [posSchemaKeys.syncBatchId || 'syncBatchId']: batchId,
        [posSchemaKeys.receiptRef || 'receiptRef']: r.receiptNumber || r.id,
        [posSchemaKeys.supplier || 'supplier']: r.merchant,
        [posSchemaKeys.transactionDate || 'transactionDate']: r.date,
        [posSchemaKeys.category || 'category']: r.category,
        paymentMethod: r.paymentMethod,
        [posSchemaKeys.totalCost || 'totalCost']: Number(r.total)
      }));
    }

    // Ingredient Restocking Records mapped to exact POS schema keys
    const rows = [];
    selectedReceipts.forEach((r) => {
      r.items.forEach((it) => {
        const key = normalizeItemKey(it.name);
        const mapping = suggestPosSkuForItem(key);
        const posItem = posCatalog.find((p) => p.sku === mapping.sku);
        const convertedQty = Number(((Number(it.qty) || 0) * (mapping.multiplier || 1)).toFixed(3));
        const lineTotalCost = Number(((Number(it.qty) || 0) * (Number(it.unitPrice) || 0)).toFixed(2));
        const convertedUnitCost =
          convertedQty > 0 ? Number((lineTotalCost / convertedQty).toFixed(2)) : Number(it.unitPrice) || 0;

        const rawRecord = {
          sku: mapping.sku,
          itemName: posItem ? posItem.name : it.name,
          category: posItem ? posItem.category : r.category,
          restockQty: convertedQty,
          unit: posItem ? posItem.baseUnit : it.unit,
          unitCost: convertedUnitCost,
          totalCost: lineTotalCost,
          supplier: r.merchant,
          receiptRef: r.receiptNumber || r.id,
          transactionDate: r.date,
          syncBatchId: batchId
        };

        const mappedRow = {};
        Object.entries(rawRecord).forEach(([canonicalKey, val]) => {
          if (enabledSchemaFields[canonicalKey]) {
            const customKey = (posSchemaKeys[canonicalKey] || canonicalKey).trim() || canonicalKey;
            mappedRow[customKey] = val;
          }
        });
        rows.push(mappedRow);
      });
    });
    return rows;
  }, [
    selectedReceipts,
    exportType,
    posMappings,
    posCatalog,
    posSchemaKeys,
    enabledSchemaFields,
    batchId
  ]);

  const fullEnvelopeJson = useMemo(
    () =>
      JSON.stringify(
        {
          schemaVersion: '1.0',
          source: 'Resibo',
          target: "Yiyo's Corner POS",
          exportType: exportType === 'restock' ? 'INVENTORY_RESTOCK' : 'EXPENSE_ENTRY',
          batchId,
          generatedAt: '2026-12-06T09:41:00+08:00',
          itemCount: exportPayload.length,
          items: exportPayload
        },
        null,
        2
      ),
    [exportPayload, exportType, batchId]
  );

  const csvPreviewString = useMemo(() => {
    if (exportPayload.length === 0) return 'No records selected.';
    const headers = Object.keys(exportPayload[0]);
    const lines = [
      headers.join(','),
      ...exportPayload.map((row) =>
        headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
      )
    ];
    return lines.join('\n');
  }, [exportPayload]);

  const handleDownloadExport = (format) => {
    if (exportPayload.length === 0) return;
    if (format === 'json') {
      triggerFileDownload(
        fullEnvelopeJson,
        `yiyos-pos-${exportType}-${batchId.toLowerCase()}.json`,
        'application/json'
      );
    } else {
      triggerFileDownload(
        csvPreviewString,
        `yiyos-pos-${exportType}-${batchId.toLowerCase()}.csv`,
        'text/csv;charset=utf-8;'
      );
    }
    onMarkExported(selectedIds, batchId);
  };

  const handleTriggerAndroidShare = () => {
    if (exportPayload.length === 0) return;
    const encodedSummary = encodeURIComponent(
      JSON.stringify({ batchId, count: exportPayload.length, items: exportPayload.slice(0, 3) })
    );
    setShareSheetBatch({
      deepLink: `yiyospos://import-restock?batch=${batchId}&items=${exportPayload.length}&payload=${encodedSummary.slice(0, 72)}...`,
      fileName: `yiyos-pos-${exportType}-${batchId.toLowerCase()}.json`,
      itemCount: exportPayload.length
    });
  };

  const receiverTsSnippet = `// Yiyo's Corner POS (Android / Capacitor) — Restock Batch Importer
export interface ResiboRestockItem {
  ${posSchemaKeys.sku || 'sku'}: string;
  ${posSchemaKeys.itemName || 'itemName'}: string;
  ${posSchemaKeys.category || 'category'}: string;
  ${posSchemaKeys.restockQty || 'restockQty'}: number;
  ${posSchemaKeys.unit || 'unit'}: string;
  ${posSchemaKeys.unitCost || 'unitCost'}: number;
  ${posSchemaKeys.totalCost || 'totalCost'}: number;
  ${posSchemaKeys.supplier || 'supplier'}: string;
  ${posSchemaKeys.receiptRef || 'receiptRef'}: string;
  ${posSchemaKeys.transactionDate || 'transactionDate'}: string;
  ${posSchemaKeys.syncBatchId || 'syncBatchId'}: string;
}

export async function applyResiboRestockBatch(
  batch: { batchId: string; items: ResiboRestockItem[] },
  db: { hasBatch: (id: string) => Promise<boolean>; incrementStock: (item: ResiboRestockItem) => Promise<void>; markBatchImported: (id: string) => Promise<void> }
) {
  // 1. Idempotency guard — prevent duplicate stock inflation
  if (await db.hasBatch(batch.batchId)) {
    throw new Error(\`Batch \${batch.batchId} was already imported.\`);
  }
  // 2. Safely increment existing stock & recalculate weighted average cost
  for (const row of batch.items) {
    await db.incrementStock(row);
  }
  await db.markBatchImported(batch.batchId);
}`;

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className={`px-4 py-3 border-b ${theme.border} ${theme.surface} flex items-center justify-between shrink-0`}>
        <button onClick={onBack} className={`text-xs font-semibold flex items-center gap-1 ${theme.textSecondary}`}>
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="text-sm font-bold">Yiyo's Corner POS Bridge</h1>
        <button
          onClick={() => setShowReceiverCode(true)}
          className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[#115E59]/10 text-[#115E59] dark:text-[#34D399] flex items-center gap-1"
        >
          <Code2 className="w-3 h-3" />
          <span>POS Code</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Integration Notice Banner */}
        <div className={`rounded-xl border ${theme.border} ${theme.surface} p-3 flex items-start gap-2.5`}>
          <ShieldCheck className="w-4 h-4 text-[#115E59] dark:text-[#34D399] shrink-0 mt-0.5" />
          <p className={`text-[11px] leading-relaxed ${theme.textSecondary}`}>
            <strong className={theme.textPrimary}>Non-Destructive Offline Bridge:</strong> Maps verified receipts to{' '}
            <strong className={theme.textPrimary}>Yiyo's Corner POS</strong> SKUs and exports an idempotent batch file without mutating live POS storage.
          </p>
        </div>

        {/* Export Record Type Selector */}
        <div className={`p-1 rounded-xl border ${theme.border} ${theme.surfaceSubtle} grid grid-cols-2 gap-1`}>
          <button
            onClick={() => setExportType('restock')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              exportType === 'restock' ? 'bg-[#115E59] text-white' : theme.textSecondary
            }`}
          >
            Ingredient Restocking
          </button>
          <button
            onClick={() => setExportType('expense')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              exportType === 'expense' ? 'bg-[#115E59] text-white' : theme.textSecondary
            }`}
          >
            Expense Records
          </button>
        </div>

        {/* Step 1: Select Verified Business Receipts */}
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-2`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold">1. Select Verified Receipts ({selectedIds.length})</h2>
            <button
              onClick={() =>
                setSelectedIds(
                  selectedIds.length === receipts.length ? [] : receipts.map((r) => r.id)
                )
              }
              className="text-[11px] font-semibold text-[#115E59] dark:text-[#34D399]"
            >
              {selectedIds.length === receipts.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-0.5">
            {receipts.map((r) => {
              const checked = selectedIds.includes(r.id);
              return (
                <button
                  key={r.id}
                  onClick={() => toggleReceiptSelection(r.id)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-left flex items-center justify-between text-xs transition-colors ${
                    checked
                      ? 'border-[#115E59] bg-[#115E59]/10'
                      : `${theme.border} ${theme.surfaceSubtle}`
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                        checked ? 'bg-[#115E59] text-white' : 'border border-slate-400'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="font-semibold truncate">{r.merchant}</span>
                    {r.posExported && (
                      <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-[#34D399]">
                        Synced
                      </span>
                    )}
                  </div>
                  <span className="font-bold tabular-nums shrink-0 ml-2">
                    {formatCurrency(r.total, currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: POS SKU Catalog & Unit Conversion Mapping */}
        {exportType === 'restock' && (
          <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-2.5`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold">2. POS SKU & Unit Conversion</h2>
              <button
                onClick={() => setShowAddSkuForm((v) => !v)}
                className="text-[11px] font-bold text-[#115E59] dark:text-[#34D399] flex items-center gap-0.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add POS Item</span>
              </button>
            </div>

            {/* Inline "+ Add POS Inventory Item" Form */}
            {showAddSkuForm && (
              <form
                onSubmit={handleAddCustomPosItem}
                className={`p-2.5 rounded-xl border border-[#115E59]/40 ${theme.surfaceSubtle} space-y-2`}
              >
                <div className="text-[11px] font-bold text-[#115E59] dark:text-[#34D399]">
                  New Yiyo's Corner POS Inventory SKU
                </div>
                <div className="grid grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    placeholder="SKU (e.g. INV-ICE-5KG)"
                    value={newSkuCode}
                    onChange={(e) => setNewSkuCode(e.target.value)}
                    className={`col-span-5 px-2 py-1.5 rounded-lg border text-[11px] uppercase ${theme.inputBg}`}
                  />
                  <input
                    type="text"
                    placeholder="POS Item Name *"
                    value={newSkuName}
                    onChange={(e) => setNewSkuName(e.target.value)}
                    className={`col-span-7 px-2 py-1.5 rounded-lg border text-[11px] ${theme.inputBg}`}
                  />
                </div>
                <div className="grid grid-cols-12 gap-1.5 items-center">
                  <select
                    value={newSkuUnit}
                    onChange={(e) => setNewSkuUnit(e.target.value)}
                    className={`col-span-4 px-2 py-1.5 rounded-lg border text-[11px] ${theme.inputBg}`}
                  >
                    {['pc', 'L', 'mL', 'kg', 'g', 'bottle', 'pack', 'box'].map((u) => (
                      <option key={u} value={u}>
                        Unit: {u}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Category"
                    value={newSkuCategory}
                    onChange={(e) => setNewSkuCategory(e.target.value)}
                    className={`col-span-5 px-2 py-1.5 rounded-lg border text-[11px] ${theme.inputBg}`}
                  />
                  <button
                    type="submit"
                    className="col-span-3 py-1.5 rounded-lg bg-[#115E59] text-white text-[11px] font-bold"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            {uniqueItemsToMap.length === 0 ? (
              <p className={`text-xs ${theme.textSecondary}`}>
                Select at least one receipt above to map purchased items.
              </p>
            ) : (
              <div className="space-y-2.5">
                {uniqueItemsToMap.map((uItem) => {
                  const currentMap = suggestPosSkuForItem(uItem.key);
                  const matchedPos = posCatalog.find((p) => p.sku === currentMap.sku);
                  const convertedQty = Number((uItem.totalQty * (currentMap.multiplier || 1)).toFixed(2));
                  const unitCost = convertedQty > 0 ? uItem.totalCost / convertedQty : 0;

                  return (
                    <div
                      key={uItem.key}
                      className={`p-2.5 rounded-xl border ${theme.border} ${theme.surfaceSubtle} space-y-1.5`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold">{uItem.key}</span>
                        <span className={`text-[10px] tabular-nums ${theme.textSecondary}`}>
                          Receipt: {uItem.totalQty} {uItem.sampleUnit} ({formatCurrency(uItem.totalCost, currency)})
                        </span>
                      </div>

                      <div className="grid grid-cols-12 gap-1.5 items-center">
                        <select
                          value={currentMap.sku}
                          onChange={(e) => handleMappingChange(uItem.key, e.target.value)}
                          className={`col-span-8 px-2 py-1.5 rounded-lg border text-[11px] font-medium ${theme.inputBg}`}
                        >
                          {posCatalog.map((pos) => (
                            <option key={pos.sku} value={pos.sku}>
                              {pos.sku} • {pos.name}
                            </option>
                          ))}
                        </select>
                        <div className="col-span-4 flex items-center gap-1">
                          <span className="text-[10px] text-slate-500">×</span>
                          <input
                            type="number"
                            step="any"
                            value={currentMap.multiplier}
                            onChange={(e) => handleMultiplierChange(uItem.key, e.target.value)}
                            title="Unit conversion factor (e.g., 100 for 1 pack = 100 pcs)"
                            className={`w-full px-1.5 py-1.5 rounded-lg border text-[11px] tabular-nums text-center ${theme.inputBg}`}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] pt-0.5 text-[#115E59] dark:text-[#34D399] font-semibold tabular-nums">
                        <span>
                          POS Stock: +{convertedQty} {matchedPos?.baseUnit || uItem.sampleUnit}
                        </span>
                        <span>
                          Unit Cost: {formatCurrency(unitCost, currency)}/{matchedPos?.baseUnit || uItem.sampleUnit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Configurable Schema Mapper & Live Payload Preview */}
        <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-3.5 space-y-2.5`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold">3. Export Schema & Batch Preview</h2>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowSchemaMapper((s) => !s)}
                className={`px-2 py-1 rounded-lg border ${theme.border} text-[10px] font-bold flex items-center gap-1 ${
                  showSchemaMapper ? 'bg-[#115E59]/10 text-[#115E59] dark:text-[#34D399]' : theme.textSecondary
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Keys</span>
              </button>
              <div className="flex gap-1">
                <button
                  onClick={() => setPreviewFormat('json')}
                  className={`px-2 py-1 rounded text-[10px] font-bold ${
                    previewFormat === 'json' ? 'bg-[#115E59] text-white' : theme.textSecondary
                  }`}
                >
                  JSON
                </button>
                <button
                  onClick={() => setPreviewFormat('csv')}
                  className={`px-2 py-1 rounded text-[10px] font-bold ${
                    previewFormat === 'csv' ? 'bg-[#115E59] text-white' : theme.textSecondary
                  }`}
                >
                  CSV
                </button>
              </div>
            </div>
          </div>

          {/* Customizable JSON Key Mapper */}
          {showSchemaMapper && (
            <div className={`p-2.5 rounded-xl border ${theme.border} ${theme.surfaceSubtle} space-y-1.5`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Customize Yiyo's POS JSON Field Names
                </span>
                <button
                  onClick={() => setPosSchemaKeys(DEFAULT_POS_SCHEMA_KEYS)}
                  className="text-[10px] font-semibold text-[#115E59] dark:text-[#34D399]"
                >
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                {Object.keys(DEFAULT_POS_SCHEMA_KEYS).map((canonicalKey) => (
                  <div key={canonicalKey} className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={Boolean(enabledSchemaFields[canonicalKey])}
                      onChange={(e) =>
                        setEnabledSchemaFields((prev) => ({
                          ...prev,
                          [canonicalKey]: e.target.checked
                        }))
                      }
                      className="accent-[#115E59]"
                    />
                    <input
                      type="text"
                      value={posSchemaKeys[canonicalKey] || ''}
                      onChange={(e) =>
                        setPosSchemaKeys((prev) => ({
                          ...prev,
                          [canonicalKey]: e.target.value
                        }))
                      }
                      className={`w-full px-1.5 py-1 rounded border text-[10px] font-mono ${theme.inputBg}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          <pre className="p-3 rounded-xl bg-[#0B1210] text-[#34D399] font-mono-code text-[10px] overflow-x-auto max-h-36 leading-relaxed">
            {previewFormat === 'json' ? fullEnvelopeJson : csvPreviewString}
          </pre>

          {/* Primary Android Share Intent + File Downloads */}
          <button
            onClick={handleTriggerAndroidShare}
            disabled={exportPayload.length === 0}
            className="w-full h-11 px-3 rounded-xl bg-[#115E59] hover:bg-[#0E4F4B] active:scale-[0.98] transition-all disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4 text-[#34D399]" />
            <span>Send via Android Share Intent (Capacitor)</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handleDownloadExport('json')}
              disabled={exportPayload.length === 0}
              className={`h-10 px-3 rounded-xl border ${theme.border} active:scale-[0.98] transition-transform disabled:opacity-40 font-bold text-xs flex items-center justify-center gap-1.5`}
            >
              <FileJson className="w-3.5 h-3.5 text-[#115E59] dark:text-[#34D399]" />
              <span>Download .JSON</span>
            </button>
            <button
              onClick={() => handleDownloadExport('csv')}
              disabled={exportPayload.length === 0}
              className={`h-10 px-3 rounded-xl border ${theme.border} active:scale-[0.98] transition-transform disabled:opacity-40 font-bold text-xs flex items-center justify-center gap-1.5`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#115E59] dark:text-[#34D399]" />
              <span>Download .CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Simulated Android Capacitor Share Sheet Modal */}
      {shareSheetBatch && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex flex-col justify-end">
          <div className={`rounded-t-[26px] border-t ${theme.border} ${theme.surface} p-4 pb-6 space-y-3.5 shadow-2xl animate-sheet-up`}>
            <div className="w-9 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto" />
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#115E59] dark:text-[#34D399]">
                  Android Share / Deep-Link Handoff
                </span>
                <h3 className="text-sm font-bold font-mono-code mt-0.5">{shareSheetBatch.fileName}</h3>
              </div>
              <button
                onClick={() => setShareSheetBatch(null)}
                className="w-8 h-8 rounded-full bg-slate-500/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-2.5 rounded-xl border ${theme.border} ${theme.surfaceSubtle} space-y-1`}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">CAPACITOR INTENT URI</div>
              <div className="font-mono-code text-[10px] break-all text-[#115E59] dark:text-[#34D399]">
                {shareSheetBatch.deepLink}
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  onMarkExported(selectedIds, batchId);
                  setShareSheetBatch(null);
                }}
                className="w-full p-3 rounded-xl border border-[#115E59] bg-[#115E59]/10 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#115E59] text-white flex items-center justify-center font-bold text-xs">
                    YC
                  </div>
                  <div>
                    <div className="text-xs font-bold">Yiyo's Corner POS (Android)</div>
                    <div className={`text-[10px] ${theme.textSecondary}`}>
                      Import {shareSheetBatch.itemCount} restock item(s) & mark Synced
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#115E59] dark:text-[#34D399]" />
              </button>

              <button
                onClick={() => {
                  handleDownloadExport('json');
                  setShareSheetBatch(null);
                }}
                className={`w-full p-2.5 rounded-xl border ${theme.border} text-xs font-semibold flex items-center justify-center gap-1.5`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save JSON File to Device Downloads</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Copy-Pasteable POS Receiver TypeScript Snippet Drawer */}
      {showReceiverCode && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex flex-col justify-end">
          <div className={`max-h-[85%] rounded-t-[26px] border-t ${theme.border} ${theme.surface} flex flex-col overflow-hidden shadow-2xl animate-sheet-up`}>
            <div className="pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-9 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
            <div className="px-4 pb-2.5 border-b border-slate-200/40 dark:border-[#1D2B27] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[#115E59] dark:text-[#34D399]" />
                <span className="text-xs font-bold">Yiyo's Corner POS Receiver (TypeScript)</span>
              </div>
              <button
                onClick={() => setShowReceiverCode(false)}
                className="w-8 h-8 rounded-full bg-slate-500/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto no-scrollbar space-y-3">
              <p className={`text-[11px] leading-relaxed ${theme.textSecondary}`}>
                Drop this TypeScript helper into <strong>Yiyo's Corner POS</strong> to import {APP_NAME} JSON batches with batch-ID duplicate protection.
              </p>
              <pre className="p-3 rounded-xl bg-[#0B1210] text-[#34D399] font-mono-code text-[10px] overflow-x-auto leading-relaxed">
                {receiverTsSnippet}
              </pre>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(receiverTsSnippet);
                  showToast('TypeScript receiver snippet copied');
                  setShowReceiverCode(false);
                }}
                className="w-full h-11 rounded-xl bg-[#115E59] text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
              >
                <Copy className="w-3.5 h-3.5 text-[#34D399]" />
                <span>Copy TypeScript Receiver Code</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SCREEN 10 — SETTINGS & PREFERENCES
// ============================================================================

function SettingsScreen({
  mode,
  setMode,
  businessName,
  setBusinessName,
  personalName,
  setPersonalName,
  currency,
  setCurrency,
  darkMode,
  setDarkMode,
  businessCategories,
  setBusinessCategories,
  personalCategories,
  setPersonalCategories,
  receipts,
  theme,
  onOpenPos,
  onResetDemo,
  onClearAll,
  showToast
}) {
  const [newCategory, setNewCategory] = useState('');
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);

  const activeCategories = mode === 'business' ? businessCategories : personalCategories;
  const setActiveCategories = mode === 'business' ? setBusinessCategories : setPersonalCategories;

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (activeCategories.includes(trimmed)) {
      showToast('Category already exists', 'info');
      return;
    }
    setActiveCategories([...activeCategories, trimmed]);
    setNewCategory('');
    showToast(`Added "${trimmed}" category`);
  };

  const handleExportAllJson = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), receipts }, null, 2);
    triggerFileDownload(payload, 'resibo-full-backup-2026.json', 'application/json');
    showToast('Full JSON backup downloaded');
  };

  const handleExportAllCsv = () => {
    const headers = ['ID', 'Mode', 'Date', 'Merchant', 'Category', 'Payment', 'Total_PHP', 'Notes'];
    const rows = receipts.map((r) =>
      [r.id, r.mode, r.date, r.merchant, r.category, r.paymentMethod, r.total, r.notes || '']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    triggerFileDownload([headers.join(','), ...rows].join('\n'), 'resibo-expenses-2026.csv', 'text/csv');
    showToast('All expenses exported as CSV');
  };

  return (
    <div className="resibo-screen px-5 pt-6 pb-8 space-y-4">
      <div>
        <h1 className="resibo-page-title">Settings</h1>
        <p className={`text-xs ${theme.textSecondary}`}>
          Workspace mode, POS integration, and offline storage
        </p>
      </div>

      {/* Account Mode Switcher */}
      <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4 space-y-3`}>
        <div className="text-xs font-bold">Active Workspace Mode</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setMode('business')}
            className={`p-3 rounded-xl border text-left transition-all ${
              mode === 'business'
                ? 'border-[#115E59] bg-[#115E59]/10'
                : `${theme.border} ${theme.surfaceSubtle}`
            }`}
          >
            <Store className="w-4 h-4 text-[#115E59] dark:text-[#34D399] mb-1.5" />
            <div className="text-xs font-bold">Business / Shop</div>
            <div className={`text-[10px] ${theme.textSecondary}`}>Café, Sari-sari & SME</div>
          </button>

          <button
            onClick={() => setMode('personal')}
            className={`p-3 rounded-xl border text-left transition-all ${
              mode === 'personal'
                ? 'border-[#115E59] bg-[#115E59]/10'
                : `${theme.border} ${theme.surfaceSubtle}`
            }`}
          >
            <User className="w-4 h-4 text-[#115E59] dark:text-[#34D399] mb-1.5" />
            <div className="text-xs font-bold">Personal</div>
            <div className={`text-[10px] ${theme.textSecondary}`}>Household & Student</div>
          </button>
        </div>

        {/* Business / Profile Name */}
        <div>
          <label className={`block text-[11px] font-semibold mb-1 ${theme.textSecondary}`}>
            {mode === 'business' ? 'Business / Store Name' : 'Your Display Name'}
          </label>
          <input
            type="text"
            value={mode === 'business' ? businessName : personalName}
            onChange={(e) =>
              mode === 'business'
                ? setBusinessName(e.target.value)
                : setPersonalName(e.target.value)
            }
            className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${theme.inputBg}`}
          />
        </div>

        {/* Currency Preference */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-medium">Currency Preference</span>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${theme.inputBg}`}
          >
            <option value="PHP">PHP (₱) — Philippine Peso</option>
            <option value="USD">USD ($) — US Dollar</option>
          </select>
        </div>
      </div>

      {/* Yiyo's Corner POS Integration Card */}
      <button
        onClick={onOpenPos}
        className={`w-full rounded-2xl border border-[#115E59]/40 ${theme.surface} p-4 flex items-center justify-between text-left`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#115E59] text-white flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#34D399]" />
          </div>
          <div>
            <div className="text-xs font-bold flex items-center gap-1.5">
              <span>Yiyo's Corner POS Integration</span>
            </div>
            <p className={`text-[11px] mt-0.5 ${theme.textSecondary}`}>
              Map items & export CSV/JSON restock files
            </p>
          </div>
        </div>
        <ChevronRight className={`w-4 h-4 ${theme.textSecondary}`} />
      </button>

      {/* Appearance & Categories */}
      <div className={`rounded-2xl border ${theme.border} ${theme.surface} divide-y divide-slate-200/40`}>
        {/* Light / Dark Appearance */}
        <div className="p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {darkMode ? (
              <Moon className="w-4 h-4 text-[#34D399]" />
            ) : (
              <Sun className="w-4 h-4 text-[#115E59]" />
            )}
            <div>
              <div className="text-xs font-bold">Appearance</div>
              <div className={`text-[11px] ${theme.textSecondary}`}>
                {darkMode ? 'Dark Slate Mode' : 'Warm Off-White Light Mode'}
              </div>
            </div>
          </div>
          <button
            onClick={() => setDarkMode((d) => !d)}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
              darkMode ? 'bg-[#115E59]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                darkMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Expense Categories Manager */}
        <div className="p-3.5">
          <button
            onClick={() => setShowCategoriesModal((s) => !s)}
            className="w-full flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <Tag className="w-4 h-4 text-[#115E59] dark:text-[#34D399]" />
              <div>
                <div className="text-xs font-bold">Expense Categories</div>
                <div className={`text-[11px] ${theme.textSecondary}`}>
                  {activeCategories.length} active categories for {mode} mode
                </div>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                showCategoriesModal ? 'rotate-180' : ''
              } ${theme.textSecondary}`}
            />
          </button>

          {showCategoriesModal && (
            <div className="mt-3 pt-3 border-t border-slate-200/40 space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {activeCategories.map((cat) => (
                  <span
                    key={cat}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${theme.border} ${theme.surfaceSubtle}`}
                  >
                    {cat}
                  </span>
                ))}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="New category name..."
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${theme.inputBg}`}
                />
                <button
                  onClick={handleAddCategory}
                  className="px-3 py-1.5 rounded-lg bg-[#115E59] text-white text-xs font-semibold"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Local Data Management, Backup & Export */}
      <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4 space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold">Offline Data & Export</h2>
          <span className={`text-[11px] tabular-nums ${theme.textSecondary}`}>
            {receipts.length} stored records
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleExportAllCsv}
            className={`py-2 px-3 rounded-xl border ${theme.border} text-xs font-semibold flex items-center justify-center gap-1.5`}
          >
            <Download className="w-3.5 h-3.5 text-[#115E59] dark:text-[#34D399]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportAllJson}
            className={`py-2 px-3 rounded-xl border ${theme.border} text-xs font-semibold flex items-center justify-center gap-1.5`}
          >
            <FileJson className="w-3.5 h-3.5 text-[#115E59] dark:text-[#34D399]" />
            <span>Backup JSON</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={onResetDemo}
            className={`py-2 px-3 rounded-xl border ${theme.border} text-[11px] font-semibold text-amber-600`}
          >
            Reset Sample Data
          </button>
          <button
            onClick={onClearAll}
            className="py-2 px-3 rounded-xl bg-rose-500/10 text-[11px] font-semibold text-rose-600"
          >
            Clear All Records
          </button>
        </div>
      </div>

      <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-4 space-y-2`}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#115E59] text-white flex items-center justify-center font-bold text-xs">
            <Receipt aria-hidden="true" className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold">{APP_NAME}</div>
            <div className={`text-[10px] ${theme.textSecondary}`}>
              Receipts &amp; expenses
            </div>
          </div>
        </div>
        <p className={`text-[11px] leading-relaxed ${theme.textSecondary}`}>
          Privacy-first: All scanned receipt images and financial records are stored locally on your device without mandatory cloud uploads.
        </p>
      </div>
    </div>
  );
}
