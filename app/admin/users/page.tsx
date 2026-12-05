'use client';

import React, { useEffect, useState } from 'react';
import { formatShortDate } from '@/app/lib/adminLabels';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, CheckCircle, Clock } from 'lucide-react';

interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified?: boolean;
  accountStatus: string;
  caseCount: number;
  createdAt?: string;
  lastLoginAt?: string;
}

export default function AdminCitizensPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const url = search ? `/api/admin/users?search=${encodeURIComponent(search)}` : '/api/admin/users';
        const res = await fetch(url);
        if (res.ok && !cancelled) {
          const data = await res.json();
          setUsers(data.users || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [search]);

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    const actionWord = nextStatus === 'suspended' ? 'suspend' : 'reactivate';

    if (!confirm(`Are you sure you want to ${actionWord} this account?`)) return;

    try {
      setUpdatingId(userId);
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Action failed');
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, accountStatus: nextStatus } : u))
      );
    } catch {
      alert('Unable to update account status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = users.filter((u) => {
    if (statusFilter !== 'all' && u.accountStatus !== statusFilter) return false;
    return true;
  });

  const activeCount = users.filter((u) => u.accountStatus === 'active').length;
  const suspendedCount = users.filter((u) => u.accountStatus === 'suspended').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717]">Citizens</h1>
        <p className="text-xs sm:text-sm text-[#737373] mt-1">
          Directory of registered citizens and their account status.
        </p>
      </div>

      {/* Filter & Search */}
      <Card className="p-3.5 sm:p-4 rounded-2xl border-[#E5E5E5] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={statusFilter === 'all' ? 'default' : 'secondary'}
            onClick={() => setStatusFilter('all')}
            className="min-h-[36px] rounded-lg text-xs font-semibold"
          >
            All ({users.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={statusFilter === 'active' ? 'default' : 'secondary'}
            onClick={() => setStatusFilter('active')}
            className="min-h-[36px] rounded-lg text-xs font-semibold"
          >
            Active ({activeCount})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={statusFilter === 'suspended' ? 'default' : 'secondary'}
            onClick={() => setStatusFilter('suspended')}
            className="min-h-[36px] rounded-lg text-xs font-semibold"
          >
            Suspended ({suspendedCount})
          </Button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none z-10" />
          <Input
            noTransliterate
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-[40px] h-10 pl-9 pr-3 text-sm sm:text-xs bg-[#F9FAFB] border-[#E5E5E5] rounded-xl"
          />
        </div>
      </Card>

      {/* Citizens List */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#737373]">
            <span className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin inline-block mb-2" />
            <p>Loading citizens...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#737373]">No citizens found.</div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-[#E5E5E5] md:hidden">
              {filtered.map((u) => (
                <div key={u.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171717] truncate">{u.name}</p>
                      <p className="text-xs text-[#737373] truncate">{u.email}</p>
                    </div>
                    <Badge
                      variant={u.accountStatus === 'suspended' ? 'destructive' : 'success'}
                      className="shrink-0 rounded-full text-[10px] uppercase tracking-wider"
                    >
                      {u.accountStatus || 'active'}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#525252]">
                    <span>
                      Complaints: <strong className="text-[#171717]">{u.caseCount}</strong>
                    </span>
                    <span>Joined {formatShortDate(u.createdAt)}</span>
                    {u.emailVerified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle size={12} /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Clock size={12} /> Pending
                      </span>
                    )}
                  </div>

                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(u.id, u.accountStatus)}
                      disabled={updatingId === u.id}
                      className={`w-full min-h-[40px] px-3 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                        u.accountStatus === 'suspended'
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-white hover:bg-red-50 text-red-600 border border-red-200'
                      }`}
                    >
                      {updatingId === u.id
                        ? 'Updating...'
                        : u.accountStatus === 'suspended'
                        ? 'Reactivate Account'
                        : 'Suspend Account'}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F9FAFB] text-[#737373] uppercase tracking-wider text-[10px] border-b border-[#E5E5E5]">
                  <tr>
                    <th className="py-3 px-4">Citizen</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Complaints</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4">Last Sign-in</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3.5 px-4 font-semibold text-[#171717]">
                        <div>{u.name}</div>
                        <div className="text-[11px] font-normal text-[#737373]">{u.email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                            u.role === 'admin'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {u.emailVerified ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                            <CheckCircle size={12} /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-700">
                            <Clock size={12} /> Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                            u.accountStatus === 'suspended'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {u.accountStatus || 'active'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#171717] tabular-nums">
                        {u.caseCount}
                      </td>
                      <td className="py-3.5 px-4 text-[#737373] text-[11px] whitespace-nowrap">
                        {formatShortDate(u.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-[#737373] text-[11px] whitespace-nowrap">
                        {u.lastLoginAt ? formatShortDate(u.lastLoginAt) : 'Never'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u.id, u.accountStatus)}
                            disabled={updatingId === u.id}
                            className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                              u.accountStatus === 'suspended'
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-white hover:bg-red-50 text-red-600 border border-red-200'
                            }`}
                          >
                            {updatingId === u.id
                              ? '...'
                              : u.accountStatus === 'suspended'
                              ? 'Reactivate'
                              : 'Suspend'}
                          </button>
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
