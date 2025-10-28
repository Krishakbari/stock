import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function StockCompoundCalculator() {
  const [principal, setPrincipal] = useState(500000);
  const [gainRate, setGainRate] = useState(3);
  const [lossRate, setLossRate] = useState(3);
  const [years, setYears] = useState(4);

  const calculations = useMemo(() => {
    const results = [];
    let amount = principal;
    const months = years * 12;
    const monthlyGainRate = gainRate / 100;
    const monthlyLossRate = lossRate / 100;

    for (let month = 0; month <= months; month++) {
      const cyclePosition = month % 4; // 4 month cycle: 3 gain + 1 loss
      const isLossMonth = cyclePosition === 3 && month > 0;
      
      results.push({
        month: month,
        amount: Math.round(amount),
        type: month === 0 ? 'start' : (isLossMonth ? 'loss' : 'gain'),
        change: 0
      });
      
      if (month < months) {
        const previousAmount = amount;
        if ((month + 1) % 4 === 0) {
          // Loss month (every 4th month)
          amount = amount * (1 - monthlyLossRate);
        } else {
          // Gain month
          amount = amount * (1 + monthlyGainRate);
        }
        results[results.length - 1].change = amount - previousAmount;
      }
    }

    return results;
  }, [principal, gainRate, lossRate, years]);

  const finalAmount = calculations.length > 0 ? calculations[calculations.length - 1].amount : principal;
  const totalGain = finalAmount - principal;
  const percentageGain = ((totalGain / principal) * 100).toFixed(2);

  const chartData = calculations;

  // Calculate statistics
  const gainMonths = calculations.filter(c => c.type === 'gain').length;
  const lossMonths = calculations.filter(c => c.type === 'loss').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Stock Investment Calculator
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Pattern: 3 months gain → 1 month loss (repeating)
        </p>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Principal Amount (₹)
              </label>
              <input
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gain Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={gainRate}
                onChange={(e) => setGainRate(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loss Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={lossRate}
                onChange={(e) => setLossRate(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Period (Years)
              </label>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Initial Amount</p>
              <p className="text-2xl font-bold text-blue-600">
                ₹{principal.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Final Amount</p>
              <p className="text-2xl font-bold text-green-600">
                ₹{finalAmount.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Gain/Loss</p>
              <p className={`text-2xl font-bold ${totalGain >= 0 ? 'text-purple-600' : 'text-red-600'}`}>
                ₹{totalGain.toLocaleString('en-IN')}
              </p>
              <p className={`text-sm mt-1 ${totalGain >= 0 ? 'text-purple-500' : 'text-red-500'}`}>
                ({percentageGain}%)
              </p>
            </div>
            <div className="bg-amber-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Pattern Stats</p>
              <p className="text-lg font-semibold text-amber-700">
                {gainMonths} Gain | {lossMonths} Loss
              </p>
              <p className="text-xs text-amber-600 mt-1">
                Total: {years * 12} months
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Growth Chart</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="month" 
                  label={{ value: 'Month', position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  tickFormatter={(value) => `₹${(value/100000).toFixed(1)}L`}
                  label={{ value: 'Amount', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`}
                  labelFormatter={(label) => `Month ${label}`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Amount"
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    if (payload.type === 'loss') {
                      return <circle cx={cx} cy={cy} r={4} fill="#ef4444" />;
                    } else if (payload.type === 'gain') {
                      return <circle cx={cx} cy={cy} r={3} fill="#10b981" />;
                    }
                    return null;
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Gain Month</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Loss Month</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 overflow-auto" style={{ maxHeight: '500px' }}>
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Month-by-Month Breakdown</h2>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Month</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-700">Type</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-700">Amount (₹)</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-700">Change (₹)</th>
              </tr>
            </thead>
            <tbody>
              {calculations.map((calc, idx) => (
                <tr 
                  key={idx} 
                  className={
                    calc.type === 'loss' ? 'bg-red-50' : 
                    calc.type === 'gain' ? 'bg-green-50' : 
                    'bg-blue-50'
                  }
                >
                  <td className="px-4 py-2 text-gray-800 font-medium">
                    {calc.month === 0 ? 'Start' : `Month ${calc.month}`}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {calc.type === 'start' ? (
                      <span className="text-blue-600 font-semibold">●</span>
                    ) : calc.type === 'loss' ? (
                      <span className="text-red-600 font-semibold">▼ Loss</span>
                    ) : (
                      <span className="text-green-600 font-semibold">▲ Gain</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-gray-900">
                    {calc.amount.toLocaleString('en-IN')}
                  </td>
                  <td className={`px-4 py-2 text-right font-medium ${
                    calc.change > 0 ? 'text-green-600' : 
                    calc.change < 0 ? 'text-red-600' : 
                    'text-gray-400'
                  }`}>
                    {calc.change === 0 ? '-' : 
                     calc.change > 0 ? `+${Math.round(calc.change).toLocaleString('en-IN')}` :
                     Math.round(calc.change).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}