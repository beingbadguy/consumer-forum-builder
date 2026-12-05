'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatShortDate } from '@/app/lib/adminLabels';
import { Input } from '@/components/ui/input';
import { Search, FileText } from 'lucide-react';

interface AdminDocumentItem {
  _id: string;
  originalFileName?: string;
  fileType?: string;
  fileSize?: number;
  ownerName?: string;
  ownerEmail?: string;
  caseId?: string;
  caseTitle?: string;
  uploadedAt?: string;
}

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<AdminDocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/documents');
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const filtered = documents.filter((d) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      d.originalFileName?.toLowerCase().includes(s) ||
      d.ownerName?.toLowerCase().includes(s) ||
      d.caseTitle?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717]">Documents</h1>
        <p className="text-xs sm:text-sm text-[#737373] mt-1">
          Supporting evidence, bills, and annexures uploaded by citizens.
        </p>
      </div>

      {/* Search */}
      <div className="p-3.5 sm:p-4 bg-white border border-[#E5E5E5] rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none z-10" />
          <Input
            noTransliterate
            type="text"
            placeholder="Search file name, citizen, or complaint..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-[40px] h-10 pl-9 pr-3 text-sm sm:text-xs bg-[#F9FAFB] border-[#E5E5E5] rounded-xl"
          />
        </div>
        <span className="text-xs text-[#737373]">Total: {documents.length} files</span>
      </div>

      {/* Documents List */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#737373]">
            <span className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin inline-block mb-2" />
            <p>Loading documents...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#737373]">No documents found.</div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-[#E5E5E5] md:hidden">
              {filtered.map((d) => (
                <div key={d._id} className="p-4 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <FileText size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#171717] truncate">
                        {d.originalFileName}
                      </p>
                      <p className="text-xs text-[#737373] mt-0.5">
                        {d.ownerName} · {(d.fileType || 'PDF').toUpperCase()} ·{' '}
                        {Math.round((d.fileSize || 1024) / 1024)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <Link
                      href={`/admin/cases/${d.caseId}`}
                      className="text-emerald-700 font-medium truncate"
                    >
                      {d.caseTitle || 'View complaint'}
                    </Link>
                    <span className="text-[#737373] shrink-0">{formatShortDate(d.uploadedAt)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F9FAFB] text-[#737373] uppercase tracking-wider text-[10px] border-b border-[#E5E5E5]">
                  <tr>
                    <th className="py-3 px-4">File Name</th>
                    <th className="py-3 px-4">Format</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Citizen</th>
                    <th className="py-3 px-4">Complaint</th>
                    <th className="py-3 px-4">Uploaded</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {filtered.map((d) => (
                    <tr key={d._id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3.5 px-4 font-semibold text-[#171717]">
                        <div className="flex items-center gap-2">
                          <FileText size={14} className="text-emerald-600 shrink-0" />
                          <span className="truncate max-w-[220px]">{d.originalFileName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#737373] text-[11px] uppercase">
                        {d.fileType || 'PDF'}
                      </td>
                      <td className="py-3.5 px-4 text-[#737373] text-[11px] tabular-nums">
                        {Math.round((d.fileSize || 1024) / 1024)} KB
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#171717]">{d.ownerName}</div>
                        <div className="text-[11px] text-[#737373]">{d.ownerEmail}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/admin/cases/${d.caseId}`}
                          className="text-emerald-700 hover:underline font-medium text-[11px] truncate max-w-[180px] block"
                        >
                          {d.caseTitle}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-[#737373] text-[11px] whitespace-nowrap">
                        {formatShortDate(d.uploadedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/admin/cases/${d.caseId}`}
                          className="inline-flex px-2.5 py-1 bg-white border border-[#E5E5E5] hover:bg-[#F9FAFB] text-[#171717] font-semibold text-[11px] rounded-lg"
                        >
                          Open Case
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
    </div>
  );
}
