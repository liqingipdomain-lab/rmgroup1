import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getLogFiles, getLogContent } from '@/services/api';
import type { LogFile, LogEntry } from '@/types';
import { parseLogContent, analyzeLogs } from '@/utils/logParser';
import { StatsCards } from '@/components/StatsCards';
import { FilterBar } from '@/components/FilterBar';
import { LogTable } from '@/components/LogTable';
import { format, subDays } from 'date-fns';

export const Dashboard: React.FC = () => {
  const [logFiles, setLogFiles] = useState<LogFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string>('');
  
  const [rawEntries, setRawEntries] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('--:--:--');
  const [lastHash, setLastHash] = useState<string>('');

  // Filters
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday' | 'all'>('today');
  const [userTypeFilter, setUserTypeFilter] = useState<'real' | 'all' | 'bot' | 'scan'>('real');
  const [filterHighFreq, setFilterHighFreq] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(10);

  // Load log files
  useEffect(() => {
    getLogFiles().then(files => {
      setLogFiles(files);
      if (files.length > 0 && !selectedFileId) {
        setSelectedFileId(files[0].id);
      }
    }).catch(console.error);
  }, []);

  // Fetch log content
  const fetchLog = useCallback(async (force = false) => {
    if (!selectedFileId) return;
    
    if (force) setIsLoading(true);
    
    try {
      const data = await getLogContent(selectedFileId);
      
      if (data.hash === lastHash && !force) {
        setLastUpdate(new Date().toLocaleTimeString());
        return;
      }

      const parsed = parseLogContent(data.content);
      setRawEntries(parsed);
      setLastHash(data.hash);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch (error) {
      console.error("Failed to load log:", error);
    } finally {
      if (force) setIsLoading(false);
    }
  }, [selectedFileId, lastHash]);

  // Initial load and periodic refresh
  useEffect(() => {
    fetchLog(true);
    const timer = setInterval(() => fetchLog(false), refreshInterval * 1000);
    return () => clearInterval(timer);
  }, [selectedFileId, refreshInterval]); // fetchLog dependency omitted to avoid loop, but selectedFileId changes should trigger

  // Filter Logic
  const filteredData = useMemo(() => {
    let result = rawEntries;
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

    // Date Filter
    if (dateFilter === 'today') {
      result = result.filter(e => e.isoDate === today);
    } else if (dateFilter === 'yesterday') {
      result = result.filter(e => e.isoDate === yesterday);
    }

    // High Freq Filter - Pre-calculation
    // We need to know high freq IPs based on the WHOLE dataset (or filtered dataset?)
    // The original logic calculates high freq based on the processed entries (after parsing)
    // Here rawEntries already contains isScan based on global frequency
    if (filterHighFreq) {
      result = result.filter(e => !e.isScan);
    }

    // User Type Filter
    if (userTypeFilter === 'real') {
      result = result.filter(e => e.isRealUser);
    } else if (userTypeFilter === 'bot') {
      result = result.filter(e => e.isBot);
    } else if (userTypeFilter === 'scan') {
      result = result.filter(e => e.isScan);
    }

    // Search
    if (searchQuery) {
      result = result.filter(e => e.ip.includes(searchQuery));
    }

    return result;
  }, [rawEntries, dateFilter, userTypeFilter, filterHighFreq, searchQuery]);

  const stats = useMemo(() => analyzeLogs(filteredData), [filteredData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Traffic Monitor</h2>
          <p className="text-gray-500">Real-time traffic analysis and filtering</p>
        </div>
        <div className="flex items-center space-x-2">
           <label className="text-sm font-medium text-gray-700">Log File:</label>
           <select 
             className="block w-64 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-white border"
             value={selectedFileId}
             onChange={(e) => {
               setSelectedFileId(e.target.value);
               setLastHash(''); // Reset hash to force reload
             }}
           >
             {logFiles.map(f => (
               <option key={f.id} value={f.id}>{f.label}</option>
             ))}
           </select>
        </div>
      </div>

      <StatsCards stats={stats} lastUpdate={lastUpdate} />

      <FilterBar
        dateFilter={dateFilter} setDateFilter={setDateFilter}
        userTypeFilter={userTypeFilter} setUserTypeFilter={setUserTypeFilter}
        filterHighFreq={filterHighFreq} setFilterHighFreq={setFilterHighFreq}
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        refreshInterval={refreshInterval} setRefreshInterval={setRefreshInterval}
        onRefresh={() => fetchLog(true)}
      />

      <LogTable 
        entries={filteredData} 
        isLoading={isLoading} 
        ipCounts={stats.ipCount} 
      />
    </div>
  );
};
