import React from 'react';
import { Search } from 'lucide-react';
import clsx from 'clsx';

interface FilterBarProps {
  dateFilter: 'today' | 'yesterday' | 'all';
  setDateFilter: (val: 'today' | 'yesterday' | 'all') => void;
  userTypeFilter: 'real' | 'all' | 'bot' | 'scan';
  setUserTypeFilter: (val: 'real' | 'all' | 'bot' | 'scan') => void;
  filterHighFreq: boolean;
  setFilterHighFreq: (val: boolean) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  refreshInterval: number;
  setRefreshInterval: (val: number) => void;
  onRefresh: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  dateFilter, setDateFilter,
  userTypeFilter, setUserTypeFilter,
  filterHighFreq, setFilterHighFreq,
  searchQuery, setSearchQuery,
  refreshInterval, setRefreshInterval,
  onRefresh
}) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:space-x-4">
      
      {/* Left Group */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Date Filter */}
        <div className="flex items-center space-x-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
          <button
            onClick={() => setDateFilter('today')}
            className={clsx(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
              dateFilter === 'today' ? "bg-white text-primary shadow-sm ring-1 ring-black/5" : "text-gray-600 hover:text-gray-900"
            )}
          >
            Today
          </button>
          <button
            onClick={() => setDateFilter('yesterday')}
            className={clsx(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
              dateFilter === 'yesterday' ? "bg-white text-primary shadow-sm ring-1 ring-black/5" : "text-gray-600 hover:text-gray-900"
            )}
          >
            Yesterday
          </button>
          <button
            onClick={() => setDateFilter('all')}
            className={clsx(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
              dateFilter === 'all' ? "bg-white text-primary shadow-sm ring-1 ring-black/5" : "text-gray-600 hover:text-gray-900"
            )}
          >
            All
          </button>
        </div>

        {/* User Type */}
        <div className="flex items-center space-x-2">
          <select
            value={userTypeFilter}
            onChange={(e) => setUserTypeFilter(e.target.value as any)}
            className="block w-full pl-3 pr-10 py-2 text-sm border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-gray-50 border"
          >
            <option value="real">Real Users Only</option>
            <option value="all">All Traffic</option>
            <option value="bot">Bots Only</option>
            <option value="scan">Scanners Only</option>
          </select>
        </div>

        {/* High Freq Toggle */}
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filterHighFreq}
            onChange={(e) => setFilterHighFreq(e.target.checked)}
            className="form-checkbox h-4 w-4 text-primary rounded border-gray-300 focus:ring-primary"
          />
          <span className="text-sm text-gray-700 select-none">Hide High Freq</span>
        </label>
      </div>

      {/* Right Group */}
      <div className="flex items-center space-x-3 flex-1 justify-end">
        {/* Search */}
        <div className="relative max-w-xs w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
            placeholder="Search IP..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Refresh */}
        <div className="flex items-center space-x-2">
          <select
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(Number(e.target.value))}
            className="block w-full pl-3 pr-10 py-2 text-sm border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-gray-50 border"
          >
            <option value="5">5s</option>
            <option value="10">10s</option>
            <option value="30">30s</option>
            <option value="60">1m</option>
          </select>
          <button
            onClick={onRefresh}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
};
