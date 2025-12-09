import React, { useState, useEffect } from 'react';
import { getLogFiles, getLogContent } from '@/services/api';
import type { LogFile, LogEntry } from '@/types';
import { parseLogContent, analyzeLogs } from '@/utils/logParser';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

type Tab = 'daily' | 'monthly';

export const Stats: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('daily');
  const [logFiles, setLogFiles] = useState<LogFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Stats Data
  const [dailyStats, setDailyStats] = useState<any[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<any[]>([]);
  
  // Date selection for Daily view (which shows per-file stats for a specific date)
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));

  // Month selection for Monthly view
  const [selectedMonth, setSelectedMonth] = useState<string>(format(new Date(), 'yyyy-MM'));

  useEffect(() => {
    getLogFiles().then(setLogFiles);
  }, []);

  const fetchStats = async () => {
    setIsLoading(true);
    setProgress(0);
    const total = logFiles.length;
    let completed = 0;
    
    const results: any[] = [];
    const concurrency = 3;
    
    // Helper to process a batch
    const processFile = async (file: LogFile) => {
      try {
        const data = await getLogContent(file.id);
        const entries = parseLogContent(data.content);
        return { file, entries };
      } catch (e) {
        return { file, entries: [] };
      } finally {
        completed++;
        setProgress(Math.round((completed / total) * 100));
      }
    };

    // Run in batches
    for (let i = 0; i < logFiles.length; i += concurrency) {
      const batch = logFiles.slice(i, i + concurrency);
      const batchResults = await Promise.all(batch.map(processFile));
      results.push(...batchResults);
    }

    // Process results based on active tab
    if (activeTab === 'daily') {
      const dailyData = results.map(({ file, entries }) => {
        const dayEntries = (entries as LogEntry[]).filter(e => e.isoDate === selectedDate);
        const stats = analyzeLogs(dayEntries);
        return {
          id: file.id,
          label: file.label,
          total: stats.total,
          real: stats.realUserCount,
          bot: stats.total - stats.realUserCount,
          uniqueReal: stats.uniqueRealIps,
          lastUpdate: dayEntries.length > 0 ? dayEntries[0].datetime : '--'
        };
      }).sort((a, b) => b.total - a.total);
      setDailyStats(dailyData);
    } else {
      // Monthly Aggregation
      const monthlyData = results.map(({ file, entries }) => {
        const monthEntries = (entries as LogEntry[]).filter(e => e.isoDate.startsWith(selectedMonth));
        const stats = analyzeLogs(monthEntries);
        return {
          id: file.id,
          label: file.label,
          total: stats.total,
          real: stats.realUserCount,
          bot: stats.total - stats.realUserCount,
          uniqueReal: stats.uniqueRealIps,
        };
      }).sort((a, b) => b.total - a.total);
      setMonthlyStats(monthlyData);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    if (logFiles.length > 0) {
      fetchStats();
    }
  }, [logFiles, activeTab, selectedDate, selectedMonth]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Traffic Statistics</h2>
          <p className="text-gray-500">Aggregated views across all log files</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="bg-gray-100 p-1 rounded-lg flex space-x-1">
            <button
              onClick={() => setActiveTab('daily')}
              className={clsx(
                "px-4 py-2 text-sm font-medium rounded-md transition-all",
                activeTab === 'daily' ? "bg-white text-primary shadow-sm" : "text-gray-600 hover:text-gray-900"
              )}
            >
              Daily Report
            </button>
            <button
              onClick={() => setActiveTab('monthly')}
              className={clsx(
                "px-4 py-2 text-sm font-medium rounded-md transition-all",
                activeTab === 'monthly' ? "bg-white text-primary shadow-sm" : "text-gray-600 hover:text-gray-900"
              )}
            >
              Monthly Report
            </button>
          </div>
          
          <button 
            onClick={fetchStats}
            disabled={isLoading}
            className="p-2 text-gray-600 hover:text-primary hover:bg-blue-50 rounded-full transition-colors"
          >
            <RefreshCw className={clsx("w-5 h-5", isLoading && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
        <Calendar className="w-5 h-5 text-gray-400" />
        {activeTab === 'daily' ? (
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
          />
        ) : (
          <input 
            type="month" 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
          />
        )}
      </div>

      {/* Loading Bar */}
      {isLoading && (
        <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-primary h-1.5 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }} 
          />
        </div>
      )}

      {/* Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Traffic Overview</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={activeTab === 'daily' ? dailyStats : monthlyStats}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" hide />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="real" name="Real Users" fill="#14B8A6" stackId="a" />
            <Bar dataKey="bot" name="Bots/Scanners" fill="#9CA3AF" stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Log File</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Visits</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Real Users</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bots/Scanners</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unique IPs (Real)</th>
              {activeTab === 'daily' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Update</th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {(activeTab === 'daily' ? dailyStats : monthlyStats).map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{row.label}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{row.total}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-teal-600 font-semibold">{row.real}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{row.bot}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-teal-600">{row.uniqueReal}</td>
                {activeTab === 'daily' && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{row.lastUpdate}</td>
                )}
              </tr>
            ))}
            {(!isLoading && (activeTab === 'daily' ? dailyStats : monthlyStats).length === 0) && (
               <tr>
                 <td colSpan={6} className="px-6 py-12 text-center text-gray-500">No data available for the selected period</td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
