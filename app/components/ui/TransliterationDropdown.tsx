'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppLanguage } from '@/app/lib/translations';

export interface TransliterationDropdownProps {
  anchorEl: HTMLInputElement | HTMLTextAreaElement | null;
  isOpen: boolean;
  suggestions: string[];
  highlightedIndex: number;
  activeToken: string;
  typingMode: AppLanguage;
  lastReversible?: { original: string; converted: string } | null;
  onSelectSuggestion: (suggestion: string) => void;
  onHighlightIndex: (index: number) => void;
  onToggleTypingMode: () => void;
  onRevertLast: () => void;
  onClose: () => void;
}

export const TransliterationDropdown: React.FC<TransliterationDropdownProps> = ({
  anchorEl,
  isOpen,
  suggestions,
  highlightedIndex,
  activeToken,
  typingMode,
  lastReversible,
  onSelectSuggestion,
  onHighlightIndex,
  onToggleTypingMode,
  onRevertLast,
  onClose,
}) => {
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    openAbove: boolean;
  } | null>(null);

  useEffect(() => {
    if (!anchorEl || (!isOpen && !lastReversible)) {
      return;
    }

    const updatePosition = () => {
      const rect = anchorEl.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      const openAbove = spaceBelow < 160 && rect.top > 160;
      const width = Math.min(Math.max(rect.width, 280), 440);
      const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);

      setCoords({
        top: openAbove ? rect.top - 6 : rect.bottom + 6,
        left,
        width,
        openAbove,
      });
    };

    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [anchorEl, isOpen, lastReversible, suggestions.length]);

  const showBar = Boolean(anchorEl && coords && (isOpen && suggestions.length > 0 || lastReversible));
  if (!showBar || typeof document === 'undefined' || !coords) {
    return null;
  }

  return createPortal(
    <div
      role="listbox"
      aria-label="Hindi transliteration suggestions"
      style={{
        position: 'fixed',
        top: coords.openAbove ? undefined : coords.top,
        bottom: coords.openAbove ? window.innerHeight - coords.top : undefined,
        left: coords.left,
        width: coords.width,
        zIndex: 9999,
      }}
      onMouseDown={(e) => {
        // Prevent input blur when interacting with dropdown
        e.preventDefault();
      }}
      className="rounded-xl border border-[#D4D4D8] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.12)] overflow-hidden select-none"
    >
      {/* Suggestion Candidates */}
      {isOpen && suggestions.length > 0 && (
        <div className="p-1.5 flex flex-wrap gap-1 border-b border-[#F0F0F0] bg-white">
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === highlightedIndex;
            const isLatinOption = /^[a-zA-Z0-9.\-_]+$/.test(item);
            return (
              <button
                key={`${item}-${idx}`}
                type="button"
                role="option"
                aria-selected={isHighlighted}
                onMouseEnter={() => onHighlightIndex(idx)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelectSuggestion(item);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs sm:text-sm transition-colors cursor-pointer ${
                  isHighlighted
                    ? 'bg-[#111111] text-white font-semibold'
                    : 'bg-[#F7F7F8] text-[#111111] hover:bg-[#EAEAEF]'
                }`}
              >
                <span
                  className={`text-[10px] font-mono ${
                    isHighlighted ? 'text-neutral-300' : 'text-[#888888]'
                  }`}
                >
                  {idx + 1}.
                </span>
                <span>{item}</span>
                {isLatinOption && (
                  <span
                    className={`text-[9px] uppercase px-1 rounded ${
                      isHighlighted ? 'bg-white/20 text-white' : 'bg-[#E5E5E5] text-[#555555]'
                    }`}
                  >
                    EN
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Control Footer: Language Toggle + Revert + Keyboard Hints */}
      <div className="px-2.5 py-1.5 bg-[#FAFAFA] flex items-center justify-between gap-2 text-[10.5px] text-[#666666]">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              onToggleTypingMode();
            }}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold border transition-colors cursor-pointer ${
              typingMode === 'hi'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                : 'bg-neutral-100 text-neutral-800 border-neutral-300 hover:bg-neutral-200'
            }`}
            title="Toggle Hindi / English typing (Ctrl+G or Alt+H)"
          >
            <span>{typingMode === 'hi' ? 'अ हिंदी' : 'A EN'}</span>
          </button>

          {lastReversible && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onRevertLast();
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-medium truncate max-w-[160px] cursor-pointer"
              title="Revert last transliteration (Alt+Z)"
            >
              <span>↩</span>
              <span className="truncate">{lastReversible.original}</span>
            </button>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0 text-[10px] text-[#888888]">
          {isOpen && activeToken ? (
            <>
              <span>Space: accept</span>
              <span>↑↓: choose</span>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onClose();
                }}
                className="hover:text-[#111111] cursor-pointer"
              >
                Esc
              </button>
            </>
          ) : (
            <span>Ctrl+G: EN/हिं</span>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
