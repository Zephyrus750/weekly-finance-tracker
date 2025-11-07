import { formatCurrency } from '../utils/helpers';

function DataManagement({ transactions, onClearData }) {
  const exportData = () => {
    if (transactions.length === 0) {
      alert('No data to export');
      return;
    }

    let csv = 'Date,Amount,Description,Category,Balance\n';

    transactions.forEach(t => {
      csv += `"${t.date}","${t.amount}","${t.description}","${t.category}","${t.balance}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-tracker-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getDataStats = () => {
    if (transactions.length === 0) {
      return <p style={{ color: '#999' }}>No data yet. Start adding transactions!</p>;
    }

    const totalTransactions = transactions.length;
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    const avgTransaction = totalAmount / totalTransactions;

    const dates = transactions.map(t => new Date(t.date));
    const oldestDate = new Date(Math.min(...dates));
    const newestDate = new Date(Math.max(...dates));

    const categories = [...new Set(transactions.map(t => t.category))];

    return (
      <div style={{ display: 'grid', gap: '15px' }}>
        <p><strong>Total Transactions:</strong> {totalTransactions}</p>
        <p><strong>Total Amount:</strong> {formatCurrency(totalAmount)}</p>
        <p><strong>Average Transaction:</strong> {formatCurrency(avgTransaction)}</p>
        <p><strong>Date Range:</strong> {oldestDate.toLocaleDateString('en-AU')} to {newestDate.toLocaleDateString('en-AU')}</p>
        <p><strong>Categories Used:</strong> {categories.length}</p>
        <p><strong>Categories:</strong> {categories.join(', ')}</p>
      </div>
    );
  };

  return (
    <div className="tab-content active">
      <h2>Manage Your Data</h2>

      <div className="input-section">
        <h3>Export Data</h3>
        <p style={{ color: '#666', marginBottom: '15px' }}>
          Download all your transactions as a CSV file for backup or analysis in other tools.
        </p>
        <button className="btn-primary" onClick={exportData}>
          Export to CSV
        </button>
      </div>

      <div className="input-section">
        <h3>Statistics</h3>
        {getDataStats()}
      </div>

      <div className="input-section">
        <h3>Danger Zone</h3>
        <p style={{ color: '#dc3545', marginBottom: '15px' }}>
          Warning: This action cannot be undone!
        </p>
        <button className="btn-danger" onClick={onClearData}>
          Clear All Data
        </button>
      </div>
    </div>
  );
}

export default DataManagement;
