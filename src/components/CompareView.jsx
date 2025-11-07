import { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import {
  formatCurrency,
  getWeekInfo,
  getMonthInfo,
  groupByPeriod,
  getCategoryTotals
} from '../utils/helpers';

Chart.register(...registerables);

function CompareView({ transactions }) {
  const [compareWeek1, setCompareWeek1] = useState('');
  const [compareWeek2, setCompareWeek2] = useState('');
  const [compareMonth1, setCompareMonth1] = useState('');
  const [compareMonth2, setCompareMonth2] = useState('');
  const [weekComparisonResults, setWeekComparisonResults] = useState(null);
  const [monthComparisonResults, setMonthComparisonResults] = useState(null);

  const reductionChartRef = useRef(null);
  const reductionChartInstance = useRef(null);

  const weekGroups = groupByPeriod(transactions, 'week');
  const monthGroups = groupByPeriod(transactions, 'month');
  const weekKeys = Object.keys(weekGroups).sort().reverse();
  const monthKeys = Object.keys(monthGroups).sort().reverse();

  useEffect(() => {
    if (weekKeys.length >= 2) {
      setCompareWeek1(weekKeys[1]);
      setCompareWeek2(weekKeys[0]);
    }
    if (monthKeys.length >= 2) {
      setCompareMonth1(monthKeys[1]);
      setCompareMonth2(monthKeys[0]);
    }
  }, [weekKeys.length, monthKeys.length]);

  useEffect(() => {
    updateReductionChart();
    return () => {
      if (reductionChartInstance.current) reductionChartInstance.current.destroy();
    };
  }, [transactions]);

  const updateReductionChart = () => {
    const sortedWeeks = Object.keys(weekGroups).sort();
    if (sortedWeeks.length < 2) return;

    const labels = sortedWeeks.map(key => {
      const [year, week] = key.split('-W');
      return `W${parseInt(week)}`;
    });

    const data = sortedWeeks.map(key => {
      return weekGroups[key].reduce((sum, t) => sum + t.amount, 0);
    });

    if (reductionChartInstance.current) {
      reductionChartInstance.current.destroy();
    }

    if (reductionChartRef.current) {
      reductionChartInstance.current = new Chart(reductionChartRef.current, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Weekly Spending Trend',
            data: data,
            borderColor: '#1e3c72',
            backgroundColor: 'rgba(30, 60, 114, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 4,
            pointBackgroundColor: '#1e3c72'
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

  const handleCompareWeeks = () => {
    const week1Trans = weekGroups[compareWeek1] || [];
    const week2Trans = weekGroups[compareWeek2] || [];

    if (week1Trans.length === 0 || week2Trans.length === 0) {
      alert('Please select valid weeks to compare');
      return;
    }

    const week1Total = week1Trans.reduce((sum, t) => sum + t.amount, 0);
    const week2Total = week2Trans.reduce((sum, t) => sum + t.amount, 0);
    const difference = week2Total - week1Total;
    const percentChange = ((difference / week1Total) * 100).toFixed(1);

    const week1Info = getWeekInfo(week1Trans[0].date);
    const week2Info = getWeekInfo(week2Trans[0].date);

    const week1Categories = getCategoryTotals(week1Trans);
    const week2Categories = getCategoryTotals(week2Trans);

    setWeekComparisonResults({
      week1Info,
      week2Info,
      week1Total,
      week2Total,
      week1Count: week1Trans.length,
      week2Count: week2Trans.length,
      difference,
      percentChange,
      week1Categories,
      week2Categories
    });
  };

  const handleCompareMonths = () => {
    const month1Trans = monthGroups[compareMonth1] || [];
    const month2Trans = monthGroups[compareMonth2] || [];

    if (month1Trans.length === 0 || month2Trans.length === 0) {
      alert('Please select valid months to compare');
      return;
    }

    const month1Total = month1Trans.reduce((sum, t) => sum + t.amount, 0);
    const month2Total = month2Trans.reduce((sum, t) => sum + t.amount, 0);
    const difference = month2Total - month1Total;
    const percentChange = ((difference / month1Total) * 100).toFixed(1);

    const month1Info = getMonthInfo(month1Trans[0].date);
    const month2Info = getMonthInfo(month2Trans[0].date);

    const month1Categories = getCategoryTotals(month1Trans);
    const month2Categories = getCategoryTotals(month2Trans);

    setMonthComparisonResults({
      month1Info,
      month2Info,
      month1Total,
      month2Total,
      month1Count: month1Trans.length,
      month2Count: month2Trans.length,
      difference,
      percentChange,
      month1Categories,
      month2Categories
    });
  };

  return (
    <div className="tab-content active">
      <h2>Compare Periods</h2>

      <div className="comparison-section">
        <h3>Week-to-Week Comparison</h3>
        <div className="week-selector">
          <label>Compare:</label>
          <select value={compareWeek1} onChange={(e) => setCompareWeek1(e.target.value)}>
            {weekKeys.map(key => {
              const sample = weekGroups[key][0];
              const info = getWeekInfo(sample.date);
              return <option key={key} value={key}>{info.label}</option>;
            })}
          </select>
          <span>vs</span>
          <select value={compareWeek2} onChange={(e) => setCompareWeek2(e.target.value)}>
            {weekKeys.map(key => {
              const sample = weekGroups[key][0];
              const info = getWeekInfo(sample.date);
              return <option key={key} value={key}>{info.label}</option>;
            })}
          </select>
          <button className="btn-primary" onClick={handleCompareWeeks}>Compare</button>
        </div>

        {weekComparisonResults && (
          <div>
            <div className="comparison-grid">
              <div className="comparison-card">
                <h4>{weekComparisonResults.week1Info.label}</h4>
                <div className="comparison-value">{formatCurrency(weekComparisonResults.week1Total)}</div>
                <p>{weekComparisonResults.week1Count} transactions</p>
              </div>
              <div className="comparison-card">
                <h4>{weekComparisonResults.week2Info.label}</h4>
                <div className="comparison-value">{formatCurrency(weekComparisonResults.week2Total)}</div>
                <p>{weekComparisonResults.week2Count} transactions</p>
                <div className={`change-indicator ${weekComparisonResults.difference < 0 ? 'positive' : 'negative'}`}>
                  {weekComparisonResults.difference < 0 ? '↓' : '↑'} {formatCurrency(Math.abs(weekComparisonResults.difference))} ({Math.abs(weekComparisonResults.percentChange)}%)
                </div>
              </div>
            </div>

            {weekComparisonResults.difference < 0 ? (
              <div className="alert alert-success">
                Great job! You reduced spending by {formatCurrency(Math.abs(weekComparisonResults.difference))} this week!
              </div>
            ) : weekComparisonResults.difference > 0 ? (
              <div className="alert alert-warning">
                Spending increased by {formatCurrency(weekComparisonResults.difference)} this week. Review your categories to find areas to reduce.
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="comparison-section">
        <h3>Month-to-Month Comparison</h3>
        <div className="week-selector">
          <label>Compare:</label>
          <select value={compareMonth1} onChange={(e) => setCompareMonth1(e.target.value)}>
            {monthKeys.map(key => {
              const sample = monthGroups[key][0];
              const info = getMonthInfo(sample.date);
              return <option key={key} value={key}>{info.label}</option>;
            })}
          </select>
          <span>vs</span>
          <select value={compareMonth2} onChange={(e) => setCompareMonth2(e.target.value)}>
            {monthKeys.map(key => {
              const sample = monthGroups[key][0];
              const info = getMonthInfo(sample.date);
              return <option key={key} value={key}>{info.label}</option>;
            })}
          </select>
          <button className="btn-primary" onClick={handleCompareMonths}>Compare</button>
        </div>

        {monthComparisonResults && (
          <div>
            <div className="comparison-grid">
              <div className="comparison-card">
                <h4>{monthComparisonResults.month1Info.label}</h4>
                <div className="comparison-value">{formatCurrency(monthComparisonResults.month1Total)}</div>
                <p>{monthComparisonResults.month1Count} transactions</p>
              </div>
              <div className="comparison-card">
                <h4>{monthComparisonResults.month2Info.label}</h4>
                <div className="comparison-value">{formatCurrency(monthComparisonResults.month2Total)}</div>
                <p>{monthComparisonResults.month2Count} transactions</p>
                <div className={`change-indicator ${monthComparisonResults.difference < 0 ? 'positive' : 'negative'}`}>
                  {monthComparisonResults.difference < 0 ? '↓' : '↑'} {formatCurrency(Math.abs(monthComparisonResults.difference))} ({Math.abs(monthComparisonResults.percentChange)}%)
                </div>
              </div>
            </div>

            {monthComparisonResults.difference < 0 ? (
              <div className="alert alert-success">
                Excellent! You reduced spending by {formatCurrency(Math.abs(monthComparisonResults.difference))} this month!
              </div>
            ) : monthComparisonResults.difference > 0 ? (
              <div className="alert alert-warning">
                Spending increased by {formatCurrency(monthComparisonResults.difference)} this month. Consider reviewing your spending patterns.
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="chart-container">
        <h3>Spending Reduction Progress</h3>
        <canvas ref={reductionChartRef}></canvas>
      </div>
    </div>
  );
}

export default CompareView;
