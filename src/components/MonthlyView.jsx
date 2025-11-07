import { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import {
  formatCurrency,
  getMonthInfo,
  getWeekInfo,
  groupByPeriod,
  getCategoryTotals,
  categoryColors
} from '../utils/helpers';

Chart.register(...registerables);

function MonthlyView({ transactions }) {
  const [selectedMonth, setSelectedMonth] = useState('');
  const categoryChartRef = useRef(null);
  const weeklyChartRef = useRef(null);
  const categoryChartInstance = useRef(null);
  const weeklyChartInstance = useRef(null);

  const monthGroups = groupByPeriod(transactions, 'month');
  const monthKeys = Object.keys(monthGroups).sort().reverse();

  useEffect(() => {
    if (monthKeys.length > 0 && !selectedMonth) {
      setSelectedMonth(monthKeys[0]);
    }
  }, [monthKeys.length]);

  useEffect(() => {
    if (selectedMonth && monthGroups[selectedMonth]) {
      updateCharts();
    }
    return () => {
      if (categoryChartInstance.current) categoryChartInstance.current.destroy();
      if (weeklyChartInstance.current) weeklyChartInstance.current.destroy();
    };
  }, [selectedMonth, transactions]);

  const updateCharts = () => {
    const monthTransactions = monthGroups[selectedMonth] || [];
    if (monthTransactions.length === 0) return;

    // Category Chart
    const categoryTotals = getCategoryTotals(monthTransactions);
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const colors = categories.map(c => categoryColors[c] || categoryColors['Other']);

    if (categoryChartInstance.current) {
      categoryChartInstance.current.destroy();
    }

    if (categoryChartRef.current) {
      categoryChartInstance.current = new Chart(categoryChartRef.current, {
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

    // Weekly trend within month
    const weekGroups = {};
    monthTransactions.forEach(t => {
      const weekInfo = getWeekInfo(t.date);
      const key = weekInfo.label;
      if (!weekGroups[key]) {
        weekGroups[key] = [];
      }
      weekGroups[key].push(t);
    });

    const weekLabels = Object.keys(weekGroups).sort();
    const weekTotals = weekLabels.map(label => {
      return weekGroups[label].reduce((sum, t) => sum + t.amount, 0);
    });

    if (weeklyChartInstance.current) {
      weeklyChartInstance.current.destroy();
    }

    if (weeklyChartRef.current) {
      weeklyChartInstance.current = new Chart(weeklyChartRef.current, {
        type: 'bar',
        data: {
          labels: weekLabels,
          datasets: [{
            label: 'Weekly Spending',
            data: weekTotals,
            backgroundColor: '#1e3c72',
            borderRadius: 8
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function (value) {
                  return '$' + value.toFixed(0);
                }
              }
            }
          }
        }
      });
    }
  };

  if (monthKeys.length === 0) {
    return (
      <div className="tab-content active">
        <h2>Monthly Analysis</h2>
        <p style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
          No data available. Add some transactions to get started!
        </p>
      </div>
    );
  }

  const monthTransactions = monthGroups[selectedMonth] || [];
  const total = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
  const count = monthTransactions.length;
  const dailyAvg = total / 30;
  const categoryTotals = getCategoryTotals(monthTransactions);
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="tab-content active">
      <h2>Monthly Analysis</h2>

      <div className="week-selector">
        <label>Select Month:</label>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          {monthKeys.map(key => {
            const sample = monthGroups[key][0];
            const info = getMonthInfo(sample.date);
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
          <h4>Month Total</h4>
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
        <canvas ref={categoryChartRef}></canvas>
      </div>

      <div className="chart-container">
        <h3>Weekly Trend</h3>
        <canvas ref={weeklyChartRef}></canvas>
      </div>
    </div>
  );
}

export default MonthlyView;
