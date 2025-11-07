import { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import {
  formatCurrency,
  getWeekInfo,
  groupByPeriod,
  getCategoryTotals,
  categoryColors,
  calculateDailyAverage,
  getBudgetStatus,
  getWeekStartEnd
} from '../utils/helpers';

Chart.register(...registerables);

function WeeklyView({ transactions, weeklyBudget, setWeeklyBudget }) {
  const [selectedWeek, setSelectedWeek] = useState('');
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const dailyChartRef = useRef(null);
  const dailyChartInstance = useRef(null);

  const weekGroups = groupByPeriod(transactions, 'week');
  const weekKeys = Object.keys(weekGroups).sort().reverse();

  useEffect(() => {
    if (weekKeys.length > 0 && !selectedWeek) {
      setSelectedWeek(weekKeys[0]);
    }
  }, [weekKeys.length]);

  useEffect(() => {
    if (selectedWeek && weekGroups[selectedWeek]) {
      updateCharts();
    }
    return () => {
      if (chartInstance.current) chartInstance.current.destroy();
      if (dailyChartInstance.current) dailyChartInstance.current.destroy();
    };
  }, [selectedWeek, transactions]);

  const updateCharts = () => {
    const weekTransactions = weekGroups[selectedWeek] || [];
    if (weekTransactions.length === 0) return;

    // Category Chart
    const categoryTotals = getCategoryTotals(weekTransactions);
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
            },
            tooltip: {
              callbacks: {
                label: function (context) {
                  return `${context.label}: ${formatCurrency(context.parsed)}`;
                }
              }
            }
          }
        }
      });
    }

    // Daily breakdown chart
    const dailyTotals = {};
    const weekStart = getWeekStartEnd(weekTransactions[0].date);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // Initialize all days with 0
    days.forEach(day => dailyTotals[day] = 0);

    // Aggregate by day
    weekTransactions.forEach(t => {
      const date = new Date(t.date);
      const dayIndex = date.getDay();
      const dayName = days[dayIndex === 0 ? 6 : dayIndex - 1]; // Adjust Sunday to be last
      dailyTotals[dayName] += t.amount;
    });

    if (dailyChartInstance.current) {
      dailyChartInstance.current.destroy();
    }

    if (dailyChartRef.current) {
      dailyChartInstance.current = new Chart(dailyChartRef.current, {
        type: 'bar',
        data: {
          labels: days,
          datasets: [{
            label: 'Daily Spending',
            data: days.map(day => dailyTotals[day]),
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

  if (weekKeys.length === 0) {
    return (
      <div className="tab-content active">
        <h2>Weekly Analysis</h2>
        <p style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
          No data available. Add some transactions to get started!
        </p>
      </div>
    );
  }

  const weekTransactions = weekGroups[selectedWeek] || [];
  const total = weekTransactions.reduce((sum, t) => sum + t.amount, 0);
  const count = weekTransactions.length;
  const avg = count > 0 ? total / count : 0;
  const dailyAvg = calculateDailyAverage(weekTransactions);
  const categoryTotals = getCategoryTotals(weekTransactions);
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const budgetStatus = getBudgetStatus(total, weeklyBudget);

  const sorted = [...weekTransactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="tab-content active">
      <h2>Weekly Analysis</h2>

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
      </div>

      <div className="week-selector">
        <label>Select Week:</label>
        <select value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)}>
          {weekKeys.map(key => {
            const sample = weekGroups[key][0];
            const info = getWeekInfo(sample.date);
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
          <h4>Week Total</h4>
          <div className="value">{formatCurrency(total)}</div>
          <div style={{ marginTop: '10px', fontSize: '0.9em' }}>
            Budget: {formatCurrency(weeklyBudget)}
          </div>
          <div style={{
            marginTop: '10px',
            height: '10px',
            background: 'rgba(255,255,255,0.3)',
            borderRadius: '5px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min((total / weeklyBudget) * 100, 100)}%`,
              background: 'white',
              transition: 'width 0.3s'
            }}></div>
          </div>
        </div>
        <div className="stat-card secondary">
          <h4>Transactions</h4>
          <div className="value">{count}</div>
        </div>
        <div className="stat-card tertiary">
          <h4>Average per Transaction</h4>
          <div className="value">{formatCurrency(avg)}</div>
        </div>
        <div className="stat-card quaternary">
          <h4>Daily Average</h4>
          <div className="value">{formatCurrency(dailyAvg)}</div>
        </div>
      </div>

      {total > weeklyBudget ? (
        <div className="alert alert-warning">
          You've exceeded your weekly budget by {formatCurrency(total - weeklyBudget)}.
          Consider reviewing your spending in the top categories.
        </div>
      ) : (
        <div className="alert alert-success">
          Great job! You're {formatCurrency(weeklyBudget - total)} under budget this week.
        </div>
      )}

      <div className="chart-container">
        <h3>Category Breakdown</h3>
        <canvas ref={chartRef}></canvas>
      </div>

      <div className="chart-container">
        <h3>Daily Spending Breakdown</h3>
        <canvas ref={dailyChartRef}></canvas>
      </div>

      <div className="chart-container">
        <h3>Category Insights</h3>
        {topCategory && (
          <div>
            <p style={{ marginBottom: '15px' }}>
              <strong>Top Category:</strong> {topCategory[0]} ({formatCurrency(topCategory[1])})
            </p>
            <div>
              {Object.entries(categoryTotals)
                .sort((a, b) => b[1] - a[1])
                .map(([category, amount]) => (
                  <div key={category} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span>{category}</span>
                      <span>{formatCurrency(amount)} ({((amount / total) * 100).toFixed(1)}%)</span>
                    </div>
                    <div style={{
                      height: '8px',
                      background: '#e0e0e0',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${(amount / total) * 100}%`,
                        background: categoryColors[category],
                        transition: 'width 0.3s'
                      }}></div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      <div className="chart-container">
        <h3>Transactions This Week</h3>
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
            {sorted.map((t, index) => (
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default WeeklyView;
