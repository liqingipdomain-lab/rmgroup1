import React, { useState, useEffect } from 'react';
import type { LogEntry } from '@/types';
import { simplifyUserAgent } from '@/utils/logParser';
import { getIspInfo } from '@/services/api';
import clsx from 'clsx';
import { User, Globe, Bot, AlertOctagon } from 'lucide-react';

interface LogTableProps {
  entries: LogEntry[];
  isLoading: boolean;
  ipCounts: Record<string, number>;
}

const ITEMS_PER_PAGE = 50;

export const LogTable: React.FC<LogTableProps> = ({ entries, isLoading, ipCounts }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [ispCache, setIspCache] = useState<Record<string, string>>({});

  const totalPages = Math.ceil(entries.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentEntries = entries.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Fetch ISPs for current page entries
  useEffect(() => {
    const fetchIsps = async () => {
      const ipsToFetch = currentEntries
        .map(e => e.ip)
        .filter(ip => !ispCache[ip]);
      
      const uniqueIps = Array.from(new Set(ipsToFetch));
      
      for (const ip of uniqueIps) {
        // Simple sequential fetch to avoid overwhelming backend/API limits
        // In a real app, use a queue or batching
        getIspInfo(ip).then(isp => {
          setIspCache(prev => ({ ...prev, [ip]: isp }));
        });
      }
    };

    if (currentEntries.length > 0) {
      fetchIsps();
    }
  }, [currentEntries, ispCache]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
        <p className="text-gray-500">Loading log data...</p>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-gray-50 p-4 rounded-full mb-4">
          <Globe className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-gray-500 text-lg font-medium">No logs found matching your criteria</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">IP Address / ISP</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User Type</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Frequency</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {currentEntries.map((entry, idx) => {
              const isHighFreq = ipCounts[entry.ip] > 50; // or use entry.isScan logic from parser
              const isp = ispCache[entry.ip] || 'Resolving...';
              
              return (
                <tr 
                  key={`${entry.ip}-${entry.datetime}-${idx}`}
                  className={clsx(
                    "hover:bg-gray-50/80 transition-colors",
                    isHighFreq && "bg-red-50/30"
                  )}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                    {entry.datetime}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className={clsx("text-sm font-medium font-mono", isHighFreq ? "text-danger" : "text-gray-900")}>
                        {entry.ip}
                        {isHighFreq && <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded">High Freq</span>}
                      </span>
                      <span className="text-xs text-gray-500 mt-0.5">{isp}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {entry.isRealUser ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100">
                        <User className="w-3 h-3 mr-1" />
                        Real User
                      </span>
                    ) : entry.isScan ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                        <AlertOctagon className="w-3 h-3 mr-1" />
                        Scanner
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                        <Bot className="w-3 h-3 mr-1" />
                        Bot
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 max-w-xs truncate" title={entry.userAgent}>
                    {simplifyUserAgent(entry.userAgent)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {ipCounts[entry.ip] || 1}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50/50">
        <div className="text-sm text-gray-500">
          Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(startIndex + ITEMS_PER_PAGE, entries.length)}</span> of <span className="font-medium">{entries.length}</span> results
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
