'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { exportToDocx } from '@/app/lib/docxExport';
import type { ComplaintFormData } from '@/app/types/complaint';
import { formatShortDate } from '@/app/lib/adminLabels';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Download } from 'lucide-react';

interface AdminCaseItem {
  _id: string;
  caseTitle?: string;
  caseType?: string;
  userName?: string;
  userEmail?: string;
  currentStep?: number;
  completionPercentage?: number;
  caseStatus?: string;
  lastSavedAt?: string;
  updatedAt?: string;
  formData: ComplaintFormData;
}

export default function AdminAllCasesPage() {
  const [cases, setCases] = useState<AdminCaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const url = search ? `/api/admin/cases?search=${encodeURIComponent(search)}` : '/api/admin/cases';
        const res = await fetch(url);
        if (res.ok && !cancelled) {
          const data = await res.json();
          setCases(data.cases || []);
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

  const handleDownloadDocx = async (caseItem: AdminCaseItem) => {
    try {
      setDownloadingId(caseItem._id);
      const filename = `Consumer_Complaint_${caseItem.caseType || 'Filing'}_${caseItem._id}.docx`;
      await exportToDocx(caseItem.formData, filename);
    } catch {
      alert('Unable to generate the Word document right now.');
    } finally {
      setDownloadingId(null);
    }
  };

  const filtered = cases.filter((c) => {
    if (statusFilter !== 'all' && c.caseStatus !== statusFilter) return false;
    return true;
  });

  const draftCount = cases.filter((c) => c.caseStatus === 'draft').length;
  const completedCount = cases.filter(
    (c) => c.caseStatus === 'completed' || (c.completionPercentage ?? 0) >= 90
  ).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717]">Complaints</h1>
        <p className="text-xs sm:text-sm text-[#737373] mt-1">
          Consumer disputes drafted by citizens across District, State, and National Commissions.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="p-3.5 sm:p-4 bg-white border border-[#E5E5E5] rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={statusFilter === 'all' ? 'default' : 'secondary'}
            onClick={() => setStatusFilter('all')}
            className="min-h-[36px] rounded-lg text-xs font-semibold"
          >
            All ({cases.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={statusFilter === 'draft' ? 'default' : 'secondary'}
            onClick={() => setStatusFilter('draft')}
            className="min-h-[36px] rounded-lg text-xs font-semibold"
          >
            In Progress ({draftCount})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={statusFilter === 'completed' ? 'default' : 'secondary'}
            onClick={() => setStatusFilter('completed')}
            className="min-h-[36px] rounded-lg text-xs font-semibold"
          >
            Completed ({completedCount})
          </Button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none z-10" />
          <Input
            noTransliterate
            type="text"
            placeholder="Search title or citizen..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-[40px] h-10 pl-9 pr-3 text-sm sm:text-xs bg-[#F9FAFB] border-[#E5E5E5] rounded-xl"
          />
        </div>
      </div>

      {/* Cases List */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#737373]">
            <span className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin inline-block mb-2" />
            <p>Loading complaints...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#737373]">No complaints found.</div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-[#E5E5E5] md:hidden">
              {filtered.map((c) => (
                <div key={c._id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171717] truncate">
                        {c.caseTitle || 'Untitled Complaint'}
                      </p>
                      <p className="text-xs text-[#737373] truncate mt-0.5">
                        {c.userName} · {c.caseType || 'Consumer Dispute'}
                      </p>
                    </div>
                    <Badge variant="success" className="shrink-0 rounded-full text-[10px] uppercase tracking-wider">
                      {c.caseStatus === 'draft' ? 'In Progress' : c.caseStatus}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#525252]">
                    <span>Step {c.currentStep || 1} of 8</span>
                    <span>Saved {formatShortDate(c.lastSavedAt || c.updatedAt)}</span>
                  </div>

                  <div className="w-full h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${c.completionPercentage || 12}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleDownloadDocx(c)}
                      disabled={downloadingId === c._id}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[#E5E5E5] text-xs font-semibold text-[#171717] hover:bg-[#F5F5F5] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download size={14} className="text-blue-600" />
                      <span>Word</span>
                    </button>
                    <Link
                      href={`/admin/cases/${c._id}`}
                      className="flex-1 min-h-[40px] px-3 py-2 bg-neutral-900 hover:bg-black text-white font-semibold rounded-xl text-xs flex items-center justify-center"
                    >
                      View Details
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
                    <th className="py-3 px-4">Complaint</th>
                    <th className="py-3 px-4">Citizen</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Step</th>
                    <th className="py-3 px-4">Progress</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Last Saved</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {filtered.map((c) => (
                    <tr key={c._id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3.5 px-4 font-semibold text-[#171717]">
                        <div className="truncate max-w-[240px]">
                          {c.caseTitle || 'Untitled Complaint'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#171717]">{c.userName}</div>
                        <div className="text-[11px] text-[#737373]">{c.userEmail}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[#525252]">{c.caseType}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#171717]">
                        Step {c.currentStep || 1}/8
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="w-20">
                          <div className="text-[11px] text-[#525252] mb-1 tabular-nums">
                            {c.completionPercentage || 12}%
                          </div>
                          <div className="w-full h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full"
                              style={{ width: `${c.completionPercentage || 12}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {c.caseStatus === 'draft' ? 'In Progress' : c.caseStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#737373] text-[11px] whitespace-nowrap">
                        {formatShortDate(c.lastSavedAt || c.updatedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadDocx(c)}
                            disabled={downloadingId === c._id}
                            className="p-2 rounded-lg border border-[#E5E5E5] text-[#737373] hover:text-[#171717] hover:bg-white cursor-pointer"
                            title="Download Word (.docx)"
                            aria-label="Download Word document"
                          >
                            <Download size={14} className="text-blue-600" />
                          </button>
                          <Link
                            href={`/admin/cases/${c._id}`}
                            className="px-3 py-1.5 bg-neutral-900 hover:bg-black text-white font-semibold rounded-lg text-[11px]"
                          >
                            View
                          </Link>
                        </div>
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
