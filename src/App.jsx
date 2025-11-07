import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import Dashboard from './components/Dashboard';
import AddTransactions from './components/AddTransactions';
import WeeklyView from './components/WeeklyView';
import FortnightlyView from './components/FortnightlyView';
import MonthlyView from './components/MonthlyView';
import CompareView from './components/CompareView';
import DataManagement from './components/DataManagement';

function App() {
  const [transactions, setTransactions] = useLocalStorage('financeTrackerData', []);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [weeklyBudget, setWeeklyBudget] = useLocalStorage('weeklyBudget', 500);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'input', label: 'Add Transactions' },
    { id: 'weekly', label: 'Weekly View' },
    { id: 'fortnightly', label: 'Fortnightly View' },
    { id: 'monthly', label: 'Monthly View' },
    { id: 'compare', label: 'Compare Periods' },
    { id: 'data', label: 'Manage Data' },
  ];

  const addTransaction = (transaction) => {
    setTransactions([...transactions, transaction]);
  };

  const addBulkTransactions = (newTransactions) => {
    setTransactions([...transactions, ...newTransactions]);
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to delete ALL transaction data? This cannot be undone!')) {
      if (window.confirm(`This will permanently delete ${transactions.length} transactions. Continue?`)) {
        setTransactions([]);
        alert('All data has been cleared');
      }
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Weekly Finance Tracker</h1>
        <p>Track, Compare, and Optimize Your Weekly Spending</p>
      </div>

      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="content">
        {activeTab === 'dashboard' && (
          <Dashboard
            transactions={transactions}
            weeklyBudget={weeklyBudget}
            setWeeklyBudget={setWeeklyBudget}
          />
        )}
        {activeTab === 'input' && (
          <AddTransactions
            onAddTransaction={addTransaction}
            onAddBulkTransactions={addBulkTransactions}
          />
        )}
        {activeTab === 'weekly' && (
          <WeeklyView
            transactions={transactions}
            weeklyBudget={weeklyBudget}
            setWeeklyBudget={setWeeklyBudget}
          />
        )}
        {activeTab === 'fortnightly' && (
          <FortnightlyView transactions={transactions} />
        )}
        {activeTab === 'monthly' && (
          <MonthlyView transactions={transactions} />
        )}
        {activeTab === 'compare' && (
          <CompareView transactions={transactions} />
        )}
        {activeTab === 'data' && (
          <DataManagement
            transactions={transactions}
            onClearData={clearAllData}
          />
        )}
      </div>
    </div>
  );
}

export default App;
