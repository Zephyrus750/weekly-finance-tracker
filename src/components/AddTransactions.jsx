import { useState } from 'react';
import { categorizeTransaction, parseDate, formatDate } from '../utils/helpers';

function AddTransactions({ onAddTransaction, onAddBulkTransactions }) {
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualAmount, setManualAmount] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  const [manualCategory, setManualCategory] = useState('');
  const [bulkPasteData, setBulkPasteData] = useState('');

  const categories = [
    'Auto-detect',
    'Groceries',
    'Dining',
    'Entertainment',
    'Transport',
    'Shopping',
    'Bills',
    'Healthcare',
    'Personal',
    'Other'
  ];

  const handleAddManualTransaction = () => {
    if (!manualDate || !manualAmount || !manualDescription) {
      alert('Please fill in all required fields');
      return;
    }

    const category = manualCategory || categorizeTransaction(manualDescription);

    onAddTransaction({
      date: manualDate,
      amount: parseFloat(manualAmount),
      description: manualDescription,
      category: category,
      balance: 0
    });

    // Clear form
    setManualAmount('');
    setManualDescription('');
    setManualCategory('');
    setManualDate(new Date().toISOString().split('T')[0]);

    alert('Transaction added successfully!');
  };

  const handleProcessBulkPaste = () => {
    if (!bulkPasteData.trim()) {
      alert('Please paste some data first');
      return;
    }

    const lines = bulkPasteData.split('\n');
    let addedCount = 0;
    const newTransactions = [];

    for (const line of lines) {
      if (!line.trim()) continue;

      try {
        const matches = line.match(/(?:"[^"]*"|[^,])+/g);
        if (!matches || matches.length < 3) continue;

        const dateStr = matches[0].replace(/"/g, '').trim();
        const amountStr = matches[1].replace(/"/g, '').replace(/[+$,]/g, '').trim();
        const description = matches[2].replace(/"/g, '').trim();

        const date = formatDate(parseDate(dateStr));
        const amount = Math.abs(parseFloat(amountStr));

        if (date && amount && description) {
          const category = categorizeTransaction(description);

          newTransactions.push({
            date: date,
            amount: amount,
            description: description,
            category: category,
            balance: 0
          });

          addedCount++;
        }
      } catch (e) {
        console.error('Error parsing line:', line, e);
      }
    }

    if (addedCount > 0) {
      onAddBulkTransactions(newTransactions);
      setBulkPasteData('');
      alert(`Successfully added ${addedCount} transactions!`);
    } else {
      alert('No valid transactions found in the pasted data');
    }
  };

  const handleProcessCSVFile = () => {
    const fileInput = document.getElementById('csvFileInput');
    const file = fileInput.files[0];

    if (!file) {
      alert('Please select a CSV file first');
      return;
    }

    const reader = new FileReader();

    reader.onload = function (e) {
      setBulkPasteData(e.target.result);
      setTimeout(() => handleProcessBulkPaste(), 100);
      fileInput.value = '';
    };

    reader.readAsText(file);
  };

  return (
    <div className="tab-content active">
      <h2>Add Transactions</h2>

      <div className="input-section">
        <h3>Manual Entry</h3>
        <div className="form-group">
          <label htmlFor="manualDate">Date:</label>
          <input
            type="date"
            id="manualDate"
            value={manualDate}
            onChange={(e) => setManualDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="manualAmount">Amount (AUD):</label>
          <input
            type="number"
            id="manualAmount"
            step="0.01"
            placeholder="30.12"
            value={manualAmount}
            onChange={(e) => setManualAmount(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="manualDescription">Description:</label>
          <input
            type="text"
            id="manualDescription"
            placeholder="BURSWOOD NOMINEES LTD BURSWOOD WA AUS"
            value={manualDescription}
            onChange={(e) => setManualDescription(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="manualCategory">Category (Optional - will auto-categorize if blank):</label>
          <select
            id="manualCategory"
            value={manualCategory}
            onChange={(e) => setManualCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat === 'Auto-detect' ? '' : cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <button className="btn-primary" onClick={handleAddManualTransaction}>
          Add Transaction
        </button>
      </div>

      <div className="input-section">
        <h3>Bulk Paste</h3>
        <p style={{ color: '#666', marginBottom: '10px' }}>
          Paste transactions in CSV format: Date,Amount,Description,Balance
        </p>
        <p style={{ color: '#999', fontSize: '0.9em', marginBottom: '15px' }}>
          Example: 30/08/2025,"-30.12","BURSWOOD NOMINEES LTD","+1396.30"
        </p>
        <div className="form-group">
          <textarea
            id="bulkPasteData"
            placeholder="Paste your CSV data here..."
            value={bulkPasteData}
            onChange={(e) => setBulkPasteData(e.target.value)}
          ></textarea>
        </div>
        <button className="btn-primary" onClick={handleProcessBulkPaste}>
          Process Bulk Data
        </button>
      </div>

      <div className="input-section">
        <h3>CSV File Upload</h3>
        <p style={{ color: '#666', marginBottom: '10px' }}>
          Upload a CSV file with columns: Date, Amount, Description, Balance
        </p>
        <div className="form-group">
          <input
            type="file"
            id="csvFileInput"
            accept=".csv"
            style={{ padding: '10px' }}
          />
        </div>
        <button className="btn-primary" onClick={handleProcessCSVFile}>
          Upload & Process CSV
        </button>
      </div>
    </div>
  );
}

export default AddTransactions;
