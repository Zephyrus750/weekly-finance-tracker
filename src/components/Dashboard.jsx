import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import {
  formatCurrency,
  getWeekInfo,
  getMonthInfo,
  groupByPeriod,
  getCategoryTotals,
  categoryColors,
  getCurrentWeekTransactions,
  getBudgetStatus
} from '../utils/helpers';

Chart.register(...registerables);

function Dashboard({ transactions, weeklyBudget, setWeeklyBudget }) {
  const categoryChartRef = useRef(null);
  const trendChartRef = useRef(null);
  const categoryChartInstance = useRef(null);
  const trendChartInstance = useRef(null);

  useEffect(() => {
    updateCharts();
    return () => {
      if (categoryChartInstance.current) categoryChartInstance.current.destroy();
      if (trendChartInstance.current) trendChartInstance.current.destroy();
    };
  }, [transactions]);

  const updateCharts = () => {
    if (transactions.length === 0) return;

    // Category Chart
    const categoryTotals = getCategoryTotals(transactions);
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const colors = categories.map(c => categoryColors[c] || categoryColors['Other']);

    if (categoryChartInstance.current) {
      categoryChartInstance.current.destroy();
    }

    if (categoryChartRef.current) {
      categoryChartInstance.current = new Chart(categoryChartRef.current, {
        type: 'doughnut',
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
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: 'right'
            },
            tooltip: {
              callbacks: {
                label: function (context) {
                  const label = context.label || '';
                  const value = formatCurrency(context.parsed);
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const percentage = ((context.parsed / total) * 100).toFixed(1);
                  return `${label}: ${value} (${percentage}%)`;
                }
              }
            }
          }
        }
      });
    }

    // Trend Chart
    const weekGroups = groupByPeriod(transactions, 'week');
    const sortedWeeks = Object.keys(weekGroups).sort();
    const last8Weeks = sortedWeeks.slice(-8);

    const labels = last8Weeks.map(key => {
      const [year, week] = key.split('-W');
      return `Week ${parseInt(week)}`;
    });

    const data = last8Weeks.map(key => {
      return weekGroups[key].reduce((sum, t) => sum + t.amount, 0);
    });

    if (trendChartInstance.current) {
      trendChartInstance.current.destroy();
    }

    if (trendChartRef.current) {
      trendChartInstance.current = new Chart(trendChartRef.current, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Weekly Spending',
            data: data,
            borderColor: '#1e3c72',
            backgroundColor: 'rgba(30, 60, 114, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 5,
            pointHoverRadius: 7
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              callbacks: {
                label: function (context) {
                  return 'Spent: ' + formatCurrency(context.parsed.y);
                }
              }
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

  const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0);

  const currentWeekTransactions = getCurrentWeekTransactions(transactions);
  const thisWeekSpent = currentWeekTransactions.reduce((sum, t) => sum + t.amount, 0);

  const thisMonth = getMonthInfo(new Date()).label;
  const thisMonthTransactions = transactions.filter(t => getMonthInfo(t.date).label === thisMonth);
  const thisMonthSpent = thisMonthTransactions.reduce((sum, t) => sum + t.amount, 0);

  const weeks = Object.keys(groupByPeriod(transactions, 'week')).length;
  const avgWeekly = weeks > 0 ? totalSpent / weeks : 0;

  const recent = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 10);

  const budgetStatus = getBudgetStatus(thisWeekSpent, weeklyBudget);

  return (
    <div className="tab-content active">
      <h2>Financial Overview</h2>

      <div className="input-section">
        <h3>Weekly Budget</h3>
        <div className="form-group">
          <label htmlFor="weeklyBudgetInput">Set Your Weekly Budget (AUD):</label>
          <input
            type="number"
            id="weeklyBudgetInput"
            value={weeklyBudget}
            onChange={(e) => setWeeklyBudget(Number(e.target.value))}
            step="10"
            min="0"
          />
        </div>
        <div style={{ marginTop: '10px' }}>
          <strong>This Week's Progress:</strong> {formatCurrency(thisWeekSpent)} / {formatCurrency(weeklyBudget)}
          <div style={{
            marginTop: '10px',
            height: '20px',
            background: '#e0e0e0',
            borderRadius: '10px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min((thisWeekSpent / weeklyBudget) * 100, 100)}%`,
              background: budgetStatus.color,
              transition: 'width 0.3s'
            }}></div>
          </div>
          <p style={{ marginTop: '5px', color: budgetStatus.color, fontWeight: 600 }}>
            {budgetStatus.status === 'over' && 'Over budget!'}
            {budgetStatus.status === 'warning' && 'Approaching budget limit'}
            {budgetStatus.status === 'good' && 'Within budget'}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Total Spent (All Time)</h4>
          <div className="value">{formatCurrency(totalSpent)}</div>
        </div>
        <div className="stat-card secondary">
          <h4>This Week</h4>
          <div className="value">{formatCurrency(thisWeekSpent)}</div>
        </div>
        <div className="stat-card tertiary">
          <h4>This Month</h4>
          <div className="value">{formatCurrency(thisMonthSpent)}</div>
        </div>
        <div className="stat-card quaternary">
          <h4>Average Weekly</h4>
          <div className="value">{formatCurrency(avgWeekly)}</div>
        </div>
      </div>

      {transactions.length > 0 && (
        <>
          <div className="chart-container">
            <h3>Spending by Category</h3>
            <canvas ref={categoryChartRef}></canvas>
          </div>

          <div className="chart-container">
            <h3>Spending Trend (Last 8 Weeks)</h3>
            <canvas ref={trendChartRef}></canvas>
          </div>
        </>
      )}

      <div className="chart-container">
        <h3>Recent Transactions</h3>
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {recent.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: '#999' }}>
                  No transactions yet. Add some to get started!
                </td>
              </tr>
            ) : (
              recent.map((t, index) => (
                <tr key={index}>
                  <td>{new Date(t.date).toLocaleDateString('en-AU')}</td>
                  <td>{t.description}</td>
                  <td>
                    <span
                      className="category-badge"
                      style={{
                        background: `${categoryColors[t.category]}20`,
                        color: categoryColors[t.category]
                      }}
                    >
                      {t.category}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(t.amount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
