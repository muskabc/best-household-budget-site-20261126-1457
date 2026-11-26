// The ledger: one household's money for the year to November 2026.
// All amounts are US dollars. Categories carry a colour used across every chart.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Two adults, two children (9 and 13), one dog',
  home: '3-bed house, mortgage since 2021',
  updated: '26 November 2026',
  monthLabel: 'November 2026',
};

export const CATEGORIES = [
  { id: 'housing',   label: 'Housing',        color: '#2f5d50', budget: 2150, blurb: 'Mortgage, insurance, property tax' },
  { id: 'groceries', label: 'Groceries',      color: '#7a9e43', budget: 820,  blurb: 'Food and household staples' },
  { id: 'transport', label: 'Transport',      color: '#c98a2d', budget: 460,  blurb: 'Car, fuel, transit passes' },
  { id: 'utilities', label: 'Utilities',      color: '#4a7fa5', budget: 340,  blurb: 'Electric, gas, water, internet' },
  { id: 'dining',    label: 'Dining out',     color: '#b0526b', budget: 260,  blurb: 'Restaurants, coffee, takeaway' },
  { id: 'health',    label: 'Health',         color: '#6b7fb8', budget: 240,  blurb: 'Premiums, pharmacy, dentist' },
  { id: 'kids',      label: 'Children',       color: '#d97b4f', budget: 380,  blurb: 'School, clubs, clothes, childcare' },
  { id: 'leisure',   label: 'Leisure',        color: '#8a6bb8', budget: 200,  blurb: 'Streaming, books, days out' },
  { id: 'pets',      label: 'Pets',           color: '#a08b57', budget: 90,   blurb: 'Dog food, vet, insurance' },
  { id: 'other',     label: 'Everything else', color: '#8c8c8c', budget: 220, blurb: 'Gifts, repairs, the unplanned' },
];

// Twelve months of income and spending, December 2025 to November 2026.
// `spend` is keyed by category id; `income` lists each earner plus extras.
export const MONTHS = [
  { label: 'Dec 2025', income: { ana: 4180, marco: 3650, extra: 420 }, spend: { housing: 2130, groceries: 905, transport: 512, utilities: 388, dining: 341, health: 262, kids: 512, leisure: 288, pets: 96, other: 402 } },
  { label: 'Jan 2026', income: { ana: 4180, marco: 3650, extra: 0 },   spend: { housing: 2142, groceries: 798, transport: 401, utilities: 402, dining: 188, health: 240, kids: 336, leisure: 142, pets: 88, other: 196 } },
  { label: 'Feb 2026', income: { ana: 4180, marco: 3650, extra: 150 }, spend: { housing: 2142, groceries: 764, transport: 388, utilities: 371, dining: 205, health: 198, kids: 318, leisure: 156, pets: 92, other: 172 } },
  { label: 'Mar 2026', income: { ana: 4260, marco: 3650, extra: 0 },   spend: { housing: 2142, groceries: 812, transport: 445, utilities: 318, dining: 232, health: 226, kids: 402, leisure: 178, pets: 240, other: 388 } },
  { label: 'Apr 2026', income: { ana: 4260, marco: 3720, extra: 890 }, spend: { housing: 2150, groceries: 838, transport: 472, utilities: 286, dining: 254, health: 214, kids: 366, leisure: 196, pets: 84, other: 214 } },
  { label: 'May 2026', income: { ana: 4260, marco: 3720, extra: 0 },   spend: { housing: 2150, groceries: 856, transport: 488, utilities: 262, dining: 268, health: 232, kids: 388, leisure: 214, pets: 88, other: 246 } },
  { label: 'Jun 2026', income: { ana: 4260, marco: 3720, extra: 240 }, spend: { housing: 2150, groceries: 884, transport: 536, utilities: 248, dining: 296, health: 206, kids: 612, leisure: 342, pets: 94, other: 318 } },
  { label: 'Jul 2026', income: { ana: 4260, marco: 3720, extra: 0 },   spend: { housing: 2150, groceries: 912, transport: 598, utilities: 292, dining: 352, health: 218, kids: 548, leisure: 486, pets: 176, other: 264 } },
  { label: 'Aug 2026', income: { ana: 4260, marco: 3720, extra: 310 }, spend: { housing: 2150, groceries: 896, transport: 564, utilities: 308, dining: 318, health: 246, kids: 476, leisure: 398, pets: 86, other: 228 } },
  { label: 'Sep 2026', income: { ana: 4340, marco: 3720, extra: 0 },   spend: { housing: 2158, groceries: 848, transport: 502, utilities: 276, dining: 244, health: 268, kids: 524, leisure: 188, pets: 90, other: 204 } },
  { label: 'Oct 2026', income: { ana: 4340, marco: 3800, extra: 120 }, spend: { housing: 2158, groceries: 862, transport: 486, utilities: 302, dining: 276, health: 224, kids: 398, leisure: 212, pets: 98, other: 356 } },
  { label: 'Nov 2026', income: { ana: 4340, marco: 3800, extra: 0 },   spend: { housing: 2158, groceries: 741, transport: 402, utilities: 326, dining: 198, health: 212, kids: 344, leisure: 164, pets: 86, other: 178 } },
];

// November 2026, line by line. Negative amounts are money out.
export const TRANSACTIONS = [
  { date: '2026-11-01', label: 'Mortgage payment', category: 'housing', amount: -1842.00, account: 'Joint checking' },
  { date: '2026-11-01', label: 'Ana — salary', category: 'income', amount: 4340.00, account: 'Joint checking' },
  { date: '2026-11-02', label: 'Marco — salary', category: 'income', amount: 3800.00, account: 'Joint checking' },
  { date: '2026-11-02', label: 'Market Basket — weekly shop', category: 'groceries', amount: -186.42, account: 'Joint checking' },
  { date: '2026-11-03', label: 'Electricity — October usage', category: 'utilities', amount: -118.60, account: 'Joint checking' },
  { date: '2026-11-03', label: 'Transit passes (2 adults)', category: 'transport', amount: -156.00, account: 'Marco card' },
  { date: '2026-11-04', label: 'Pharmacy — prescriptions', category: 'health', amount: -42.18, account: 'Ana card' },
  { date: '2026-11-05', label: 'School lunch account top-up', category: 'kids', amount: -80.00, account: 'Joint checking' },
  { date: '2026-11-05', label: 'Coffee shop — Saturday', category: 'dining', amount: -24.50, account: 'Ana card' },
  { date: '2026-11-06', label: 'Fuel — one tank', category: 'transport', amount: -58.30, account: 'Marco card' },
  { date: '2026-11-07', label: 'Market Basket — weekly shop', category: 'groceries', amount: -172.85, account: 'Joint checking' },
  { date: '2026-11-08', label: 'Home insurance (monthly)', category: 'housing', amount: -142.00, account: 'Joint checking' },
  { date: '2026-11-08', label: 'Property tax escrow', category: 'housing', amount: -174.00, account: 'Joint checking' },
  { date: '2026-11-09', label: 'Internet — fibre 300', category: 'utilities', amount: -64.99, account: 'Joint checking' },
  { date: '2026-11-10', label: 'Streaming bundle', category: 'leisure', amount: -27.98, account: 'Ana card' },
  { date: '2026-11-10', label: 'Dog food — 12 kg bag', category: 'pets', amount: -54.20, account: 'Joint checking' },
  { date: '2026-11-11', label: 'Dentist — check-up, Sofia', category: 'health', amount: -95.00, account: 'Ana card' },
  { date: '2026-11-12', label: 'Farmers market', category: 'groceries', amount: -63.40, account: 'Cash' },
  { date: '2026-11-12', label: 'Gas heating', category: 'utilities', amount: -88.35, account: 'Joint checking' },
  { date: '2026-11-13', label: 'Takeaway — noodle night', category: 'dining', amount: -46.80, account: 'Marco card' },
  { date: '2026-11-14', label: 'Market Basket — weekly shop', category: 'groceries', amount: -181.20, account: 'Joint checking' },
  { date: '2026-11-15', label: 'Car insurance (monthly)', category: 'transport', amount: -132.50, account: 'Joint checking' },
  { date: '2026-11-15', label: 'After-school club — November', category: 'kids', amount: -120.00, account: 'Joint checking' },
  { date: '2026-11-16', label: 'Water & sewer', category: 'utilities', amount: -54.10, account: 'Joint checking' },
  { date: '2026-11-16', label: 'Birthday gift — nephew', category: 'other', amount: -45.00, account: 'Ana card' },
  { date: '2026-11-17', label: 'Health premium — family plan', category: 'health', amount: -74.82, account: 'Joint checking' },
  { date: '2026-11-18', label: 'Books — two paperbacks', category: 'leisure', amount: -31.98, account: 'Marco card' },
  { date: '2026-11-18', label: 'Winter coats — both children', category: 'kids', amount: -144.00, account: 'Ana card' },
  { date: '2026-11-19', label: 'Market Basket — midweek top-up', category: 'groceries', amount: -97.55, account: 'Joint checking' },
  { date: '2026-11-20', label: 'Restaurant — anniversary dinner', category: 'dining', amount: -126.70, account: 'Ana card' },
  { date: '2026-11-20', label: 'Pet insurance (monthly)', category: 'pets', amount: -31.80, account: 'Joint checking' },
  { date: '2026-11-21', label: 'Museum family pass (annual)', category: 'leisure', amount: -104.04, account: 'Marco card' },
  { date: '2026-11-22', label: 'Plumber — tap repair', category: 'other', amount: -133.00, account: 'Joint checking' },
  { date: '2026-11-23', label: 'Fuel — half tank', category: 'transport', amount: -55.20, account: 'Marco card' },
  { date: '2026-11-24', label: 'Market Basket — weekly shop', category: 'groceries', amount: -39.98, account: 'Joint checking' },
  { date: '2026-11-25', label: 'Transfer to emergency fund', category: 'savings', amount: -600.00, account: 'Joint checking' },
  { date: '2026-11-25', label: 'Transfer to holiday fund', category: 'savings', amount: -250.00, account: 'Joint checking' },
];

export const GOALS = [
  { id: 'emergency', label: 'Emergency fund', target: 15000, saved: 11240, monthly: 600, note: 'Six months of essentials, kept in an instant-access account.' },
  { id: 'holiday', label: 'Summer holiday 2027', target: 4200, saved: 1650, monthly: 250, note: 'Two weeks by the sea, booked for July.' },
  { id: 'car', label: 'Replacement car', target: 9000, saved: 2875, monthly: 200, note: 'The current car is 11 years old; target purchase spring 2028.' },
  { id: 'kitchen', label: 'Kitchen refit', target: 12000, saved: 980, monthly: 150, note: 'New cabinets and worktops, planned for 2028.' },
  { id: 'college', label: 'Children’s future fund', target: 25000, saved: 6410, monthly: 300, note: 'A long pot for whatever they choose at 18.' },
];

export const BILLS = [
  { label: 'Mortgage', category: 'housing', amount: 1842.00, day: 1, method: 'Direct debit' },
  { label: 'Ana salary in', category: 'income', amount: -4340.00, day: 1, method: 'Payroll' },
  { label: 'Marco salary in', category: 'income', amount: -3800.00, day: 2, method: 'Payroll' },
  { label: 'Electricity', category: 'utilities', amount: 118.60, day: 3, method: 'Direct debit' },
  { label: 'Transit passes', category: 'transport', amount: 156.00, day: 3, method: 'Card' },
  { label: 'Home insurance', category: 'housing', amount: 142.00, day: 8, method: 'Direct debit' },
  { label: 'Property tax escrow', category: 'housing', amount: 174.00, day: 8, method: 'Direct debit' },
  { label: 'Internet — fibre 300', category: 'utilities', amount: 64.99, day: 9, method: 'Direct debit' },
  { label: 'Streaming bundle', category: 'leisure', amount: 27.98, day: 10, method: 'Card' },
  { label: 'Gas heating', category: 'utilities', amount: 88.35, day: 12, method: 'Direct debit' },
  { label: 'Car insurance', category: 'transport', amount: 132.50, day: 15, method: 'Direct debit' },
  { label: 'After-school club', category: 'kids', amount: 120.00, day: 15, method: 'Direct debit' },
  { label: 'Water & sewer', category: 'utilities', amount: 54.10, day: 16, method: 'Direct debit' },
  { label: 'Health premium', category: 'health', amount: 74.82, day: 17, method: 'Direct debit' },
  { label: 'Pet insurance', category: 'pets', amount: 31.80, day: 20, method: 'Direct debit' },
  { label: 'Savings transfers', category: 'savings', amount: 850.00, day: 25, method: 'Standing order' },
];

export const ACCOUNTS = [
  { label: 'Joint checking', balance: 3842.16, note: 'Day-to-day spending' },
  { label: 'Emergency fund', balance: 11240.00, note: 'Instant access, 3.1% AER' },
  { label: 'Holiday fund', balance: 1650.00, note: 'July 2027 trip' },
  { label: 'Car & kitchen pot', balance: 3855.00, note: 'Two goals, one account' },
  { label: 'Children’s future fund', balance: 6410.00, note: 'Long-term savings' },
  { label: 'Cash in the house', balance: 65.00, note: 'The market envelope' },
];
