'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { formatActivityAction, formatDateTime, formatShortDate } from '@/app/lib/adminLabels';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  FolderOpen,
  FileText,
  CheckCircle,
  Clock,
  Activity,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

interface AdminCaseSummary {
  _id: string;
  caseTitle?: string;
  caseType?: string;
  completionPercentage?: number;
  updatedAt?: string;
}

interface AdminActivitySummary {
  _id: string;
  action?: string;
  timestamp?: string;
  userName?: string;
  userEmail?: string;
}

interface AdminDashboardData {
  stats?: {
    totalUsers: number;
    totalCases: number;
    draftCases: number;
    completedCases: number;
    casesToday: number;
    activeUsers: number;
  };
  recentCases?: AdminCaseSummary[];
  recentActivity?: AdminActivitySummary[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/dashboard');
      if (res.ok) {
        const json: AdminDashboardData = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load overview:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const res = await fetch('/api/admin/dashboard');
        if (res.ok && !cancelled) {
          const json: AdminDashboardData = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error('Failed to load overview:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    void loadDashboard();
  };

  if (loading) {
    return (
      <div className="p-12 sm:p-16 text-center text-sm text-[#737373]">
        <span className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin inline-block mb-2" />
        <p>Loading overview...</p>
      </div>
    );
  }

  const stats = data?.stats || {
    totalUsers: 0,
    totalCases: 0,
    draftCases: 0,
    completedCases: 0,
    casesToday: 0,
    activeUsers: 0,
  };

  const recentCases = data?.recentCases || [];
  const recentActivity = data?.recentActivity || [];

  const metricCards = [
    {
      label: 'Registered Citizens',
      value: stats.totalUsers,
      icon: Users,
      tone: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Total Complaints',
      value: stats.totalCases,
      icon: FolderOpen,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'In Progress',
      value: stats.draftCases,
      icon: FileText,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Completed',
      value: stats.completedCases,
      icon: CheckCircle,
      tone: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Filed Today',
      value: stats.casesToday,
      icon: Clock,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Active Accounts',
      value: stats.activeUsers,
      icon: Activity,
      tone: 'bg-neutral-100 text-neutral-800',
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717]">
            Admin Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#737373] mt-1">
            Summary of citizen registrations, complaint filings, and recent activity.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          className="self-start sm:self-auto min-h-[40px] rounded-xl text-xs font-semibold text-[#525252]"
        >
          <RefreshCw size={14} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              className="rounded-2xl border-[#E7E5E4] shadow-none hover:border-[#D6D3D1] transition-all duration-200 ease-out motion-reduce:transition-none"
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.tone}`}>
                    <Icon size={16} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#141413] tabular-nums">{card.value}</div>
                <div className="text-xs text-[#57534E] mt-1">{card.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Complaints + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Complaints */}
        <div className="lg:col-span-2 bg-white border border-[#E5E5E5] rounded-2xl shadow-xs overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#171717]">Recent Complaints</h2>
              <p className="text-xs text-[#737373]">Latest consumer disputes drafted by citizens</p>
            </div>
            <Link
              href="/admin/cases"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {recentCases.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#737373]">No complaints filed yet.</div>
          ) : (
            <>
              {/* Mobile Card List */}
              <div className="divide-y divide-[#E5E5E5] md:hidden">
                {recentCases.map((c) => (
                  <div key={c._id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171717] truncate">
                          {c.caseTitle || 'Untitled Complaint'}
                        </p>
                        <p className="text-xs text-[#737373] mt-0.5">
                          {c.caseType || 'Consumer Dispute'} · Updated {formatShortDate(c.updatedAt)}
                        </p>
                      </div>
                      <Badge variant="success" className="shrink-0 rounded-full tabular-nums">
                        {c.completionPercentage || 12}%
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${c.completionPercentage || 12}%` }}
                        />
                      </div>
                      <Link
                        href={`/admin/cases/${c._id}`}
                        className="shrink-0 px-3 py-1.5 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-semibold"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F9FAFB] text-[#737373] uppercase tracking-wider text-[10px] border-b border-[#E5E5E5]">
                    <tr>
                      <th className="py-3 px-5">Complaint Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Progress</th>
                      <th className="py-3 px-4">Updated</th>
                      <th className="py-3 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {recentCases.map((c) => (
                      <tr key={c._id} className="hover:bg-[#F9FAFB]">
                        <td className="py-3.5 px-5 font-semibold text-[#171717]">
                          <div className="truncate max-w-[260px]">
                            {c.caseTitle || 'Untitled Complaint'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#525252]">
                          {c.caseType || 'Consumer Dispute'}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-600 rounded-full"
                                style={{ width: `${c.completionPercentage || 12}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-medium text-[#525252] tabular-nums">
                              {c.completionPercentage || 12}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#737373] whitespace-nowrap">
                          {formatShortDate(c.updatedAt)}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <Link
                            href={`/admin/cases/${c._id}`}
                            className="inline-flex px-3 py-1.5 bg-neutral-900 hover:bg-black text-white rounded-lg text-[11px] font-semibold"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 sm:px-5 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#171717]">Recent Activity</h2>
              <p className="text-xs text-[#737373]">Latest sign-ins and complaint updates</p>
            </div>
            <Link
              href="/admin/activity"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <span>All</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-[#E5E5E5] flex-1">
            {recentActivity.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#737373]">No recent activity yet.</div>
            ) : (
              recentActivity.slice(0, 6).map((log) => (
                <div key={log._id} className="px-4 sm:px-5 py-3.5 hover:bg-[#F9FAFB]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#171717]">
                      {formatActivityAction(log.action)}
                    </span>
                    <span className="text-[11px] text-[#737373] whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-[#737373] truncate mt-0.5">
                    {log.userName || log.userEmail || 'Citizen'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
