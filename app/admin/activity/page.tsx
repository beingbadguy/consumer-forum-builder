'use client';

import React, { useEffect, useState } from 'react';
import { formatActivityAction, formatDateTime } from '@/app/lib/adminLabels';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, RefreshCw } from 'lucide-react';

interface AdminActivityItem {
  _id: string;
  action?: string;
  timestamp?: string;
  userName?: string;
  userEmail?: string;
}

export default function AdminActivityPage() {
  const [logs, setLogs] = useState<AdminActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/activity');
      if (res.ok) {
        const data = await res.json();
        setLogs(data.activity || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter((l) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      formatActivityAction(l.action).toLowerCase().includes(s) ||
      l.action?.toLowerCase().includes(s) ||
      l.userEmail?.toLowerCase().includes(s) ||
      l.userName?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717]">Activity</h1>
          <p className="text-xs sm:text-sm text-[#737373] mt-1">
            Recent sign-ins, registrations, and complaint updates.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={fetchLogs}
          className="self-start sm:self-auto min-h-[40px] rounded-xl text-xs font-semibold text-[#525252]"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Search */}
      <div className="p-3.5 sm:p-4 bg-white border border-[#E5E5E5] rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none z-10" />
          <Input
            noTransliterate
            type="text"
            placeholder="Search activity, name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-[40px] h-10 pl-9 pr-3 text-sm sm:text-xs bg-[#F9FAFB] border-[#E5E5E5] rounded-xl"
          />
        </div>
        <span className="text-xs text-[#737373] tabular-nums">{filtered.length} entries</span>
      </div>

      {/* Activity List */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#737373]">
            <span className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin inline-block mb-2" />
            <p>Loading recent activity...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#737373]">No activity recorded yet.</div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-[#E5E5E5] md:hidden">
              {filtered.map((log) => (
                <div key={log._id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#171717]">
                      {formatActivityAction(log.action)}
                    </span>
                    <span className="text-[11px] text-[#737373] whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-[#525252] truncate">
                    {log.userName || log.userEmail || 'Citizen'}
                  </p>
                  {log.userEmail && log.userName && (
                    <p className="text-[11px] text-[#737373] truncate">{log.userEmail}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F9FAFB] text-[#737373] uppercase tracking-wider text-[10px] border-b border-[#E5E5E5]">
                  <tr>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Event</th>
                    <th className="py-3 px-4">Person</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {filtered.map((log) => (
                    <tr key={log._id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3 px-4 text-[#737373] text-[11px] whitespace-nowrap">
                        {formatDateTime(log.timestamp)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary" className="rounded-full text-[11px] font-semibold">
                          {formatActivityAction(log.action)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#171717]">
                          {log.userName || log.userEmail || 'Citizen'}
                        </div>
                        {log.userEmail && (
                          <div className="text-[11px] text-[#737373]">{log.userEmail}</div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
