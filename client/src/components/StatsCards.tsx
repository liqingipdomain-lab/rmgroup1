import React from 'react';
import { Users, UserCheck, Activity, AlertTriangle, Clock } from 'lucide-react';
import type { LogStats } from '@/types';

interface StatsCardsProps {
  stats: LogStats;
  lastUpdate: string;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats, lastUpdate }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Requests</p>
          <Activity className="w-4 h-4 text-accent" />
        </div>
        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Real Users</p>
          <UserCheck className="w-4 h-4 text-real" />
        </div>
        <p className="text-2xl font-bold text-real">{stats.realUserCount}</p>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Unique Real IPs</p>
          <Users className="w-4 h-4 text-real" />
        </div>
        <p className="text-2xl font-bold text-real">{stats.uniqueRealIps}</p>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">High Freq IPs</p>
          <AlertTriangle className="w-4 h-4 text-danger" />
        </div>
        <p className="text-2xl font-bold text-danger">{stats.highfreqIpCount}</p>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Last Update</p>
          <Clock className="w-4 h-4 text-primary" />
        </div>
        <p className="text-lg font-medium text-gray-700">{lastUpdate}</p>
      </div>
    </div>
  );
};
