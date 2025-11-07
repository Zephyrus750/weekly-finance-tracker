import { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import {
  formatCurrency,
  getFortnightInfo,
  groupByPeriod,
  getCategoryTotals,
  categoryColors
} from '../utils/helpers';

Chart.register(...registerables);

function FortnightlyView({ transactions }) {
  const [selectedFortnight, setSelectedFortnight] = useState('');
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const fortnightGroups = groupByPeriod(transactions, 'fortnight');
  const fortnightKeys = Object.keys(fortnightGroups).sort().reverse();

  useEffect(() => {
    if (fortnightKeys.length > 0 && !selectedFortnight) {
      setSelectedFortnight(fortnightKeys[0]);
    }
  }, [fortnightKeys.length]);

  useEffect(() => {
    if (selectedFortnight && fortnightGroups[selectedFortnight]) {
      updateChart();
    }
    return () => {
      if (chartInstance.current) chartInstance.current.destroy();
    };
  }, [selectedFortnight, transactions]);

  const updateChart = () => {
    const fortnightTransactions = fortnightGroups[selectedFortnight] || [];
    if (fortnightTransactions.length === 0) return;

    const categoryTotals = getCategoryTotals(fortnightTransactions);
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const colors = categories.map(c => categoryColors[c] || categoryColors['Other']);

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    if (chartRef.current) {
      chartInstance.current = new Chart(chartRef.current, {
        type: 'pie',
        data: {
          labels: categories,
          datasets: [{
            data: amounts,
            backgroundColor: colors,
            borderWidth: 2,
            borderColor: '#fff'
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'right'
            }
          }
        }
      });
    }
  };

  if (fortnightKeys.length === 0) {
    return (
      <div className="tab-content active">
        <h2>Fortnightly Analysis</h2>
        <p style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
          No data available. Add some transactions to get started!
        </p>
      </div>
    );
  }

  const fortnightTransactions = fortnightGroups[selectedFortnight] || [];
  const total = fortnightTransactions.reduce((sum, t) => sum + t.amount, 0);
  const count = fortnightTransactions.length;
  const dailyAvg = total / 14;
  const categoryTotals = getCategoryTotals(fortnightTransactions);
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="tab-content active">
      <h2>Fortnightly Analysis</h2>

      <div className="week-selector">
        <label>Select Fortnight:</label>
        <select
          value={selectedFortnight}
          onChange={(e) => setSelectedFortnight(e.target.value)}
        >
          {fortnightKeys.map(key => {
            const sample = fortnightGroups[key][0];
            const info = getFortnightInfo(sample.date);
            return (
              <option key={key} value={key}>
                {info.label}
              </option>
            );
          })}
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Fortnight Total</h4>
          <div className="value">{formatCurrency(total)}</div>
        </div>
        <div className="stat-card secondary">
          <h4>Transactions</h4>
          <div className="value">{count}</div>
        </div>
        <div className="stat-card tertiary">
          <h4>Daily Average</h4>
          <div className="value">{formatCurrency(dailyAvg)}</div>
        </div>
        <div className="stat-card quaternary">
          <h4>Top Category</h4>
          <div className="value" style={{ fontSize: '1.3em' }}>
            {topCategory ? topCategory[0] : '-'}
          </div>
        </div>
      </div>

      <div className="chart-container">
        <h3>Category Breakdown</h3>
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
}

export default FortnightlyView;
