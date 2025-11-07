// Category keywords for auto-categorization
export const categoryKeywords = {
  'Groceries': ['woolworths', 'coles', 'iga', 'aldi', 'supermarket', 'grocery', 'produce', 'market'],
  'Dining': ['restaurant', 'cafe', 'coffee', 'mcdonald', 'kfc', 'subway', 'pizza', 'takeaway', 'uber eats', 'menulog', 'deliveroo', 'hungry jack', 'domino'],
  'Entertainment': ['cinema', 'movie', 'netflix', 'spotify', 'steam', 'playstation', 'xbox', 'disney', 'event', 'concert', 'theatre', 'ticket'],
  'Transport': ['fuel', 'petrol', 'gas', 'uber', 'taxi', 'parking', 'toll', 'transit', 'transport', 'bp', 'shell', 'caltex', 'ampol'],
  'Shopping': ['amazon', 'ebay', 'kmart', 'target', 'big w', 'myer', 'david jones', 'jb hi-fi', 'harvey norman', 'bunnings', 'officeworks'],
  'Bills': ['electricity', 'gas', 'water', 'internet', 'phone', 'mobile', 'telstra', 'optus', 'vodafone', 'insurance', 'council'],
  'Healthcare': ['pharmacy', 'chemist', 'medical', 'doctor', 'dental', 'health', 'hospital', 'physio'],
  'Personal': ['haircut', 'barber', 'salon', 'beauty', 'gym', 'fitness'],
};

// Category colors
export const categoryColors = {
  'Groceries': '#27ae60',
  'Dining': '#e74c3c',
  'Entertainment': '#3498db',
  'Transport': '#9b59b6',
  'Shopping': '#f39c12',
  'Bills': '#e67e22',
  'Healthcare': '#e91e63',
  'Personal': '#16a085',
  'Other': '#95a5a6'
};

// Auto-categorize transaction
export function categorizeTransaction(description) {
  const desc = description.toLowerCase();

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    for (const keyword of keywords) {
      if (desc.includes(keyword)) {
        return category;
      }
    }
  }

  return 'Other';
}

// Parse date from DD/MM/YYYY format
export function parseDate(dateStr) {
  if (dateStr.includes('/')) {
    const parts = dateStr.split('/');
    return new Date(parts[2], parts[1] - 1, parts[0]);
  }
  return new Date(dateStr);
}

// Format date to YYYY-MM-DD
export function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Format currency
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD'
  }).format(Math.abs(amount));
}

// Get week number and year
export function getWeekInfo(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return {
    year: d.getFullYear(),
    week: weekNo,
    label: `Week ${weekNo}, ${d.getFullYear()}`
  };
}

// Get fortnight info
export function getFortnightInfo(date) {
  const weekInfo = getWeekInfo(date);
  const fortnightNo = Math.ceil(weekInfo.week / 2);
  return {
    year: weekInfo.year,
    fortnight: fortnightNo,
    label: `Fortnight ${fortnightNo}, ${weekInfo.year}`
  };
}

// Get month info
export function getMonthInfo(date) {
  const d = new Date(date);
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`
  };
}

// Group transactions by period
export function groupByPeriod(transactions, periodType) {
  const groups = {};

  transactions.forEach(t => {
    let key;
    if (periodType === 'week') {
      const info = getWeekInfo(t.date);
      key = `${info.year}-W${String(info.week).padStart(2, '0')}`;
    } else if (periodType === 'fortnight') {
      const info = getFortnightInfo(t.date);
      key = `${info.year}-F${String(info.fortnight).padStart(2, '0')}`;
    } else if (periodType === 'month') {
      const info = getMonthInfo(t.date);
      key = `${info.year}-${String(info.month).padStart(2, '0')}`;
    }

    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(t);
  });

  return groups;
}

// Calculate category totals
export function getCategoryTotals(transactions) {
  const totals = {};
  transactions.forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });
  return totals;
}

// Get start and end of week
export function getWeekStartEnd(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  const monday = new Date(d.setDate(diff));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    start: formatDate(monday),
    end: formatDate(sunday)
  };
}

// Get transactions for current week
export function getCurrentWeekTransactions(transactions) {
  const today = new Date();
  const currentWeekInfo = getWeekInfo(today);
  return transactions.filter(t => {
    const tWeekInfo = getWeekInfo(t.date);
    return tWeekInfo.week === currentWeekInfo.week && tWeekInfo.year === currentWeekInfo.year;
  });
}

// Calculate daily average for a week
export function calculateDailyAverage(transactions) {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  return total / 7;
}

// Get budget status
export function getBudgetStatus(spent, budget) {
  const percentage = (spent / budget) * 100;
  if (percentage >= 100) return { status: 'over', color: '#dc3545' };
  if (percentage >= 80) return { status: 'warning', color: '#f39c12' };
  return { status: 'good', color: '#27ae60' };
}
