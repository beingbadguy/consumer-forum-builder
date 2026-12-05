'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  cleanMixedScript,
  fetchGoogleTransliterationSuggestions,
  getTransliterationSuggestionsSync,
  isEnglishSentence,
  translateEnglishSentence,
  transliterateFullText,
} from './transliteration';

export interface UseHinglishTransliterationOptions {
  disabled?: boolean;
  noTransliterate?: boolean;
  type?: string;
  onValueChange?: (value: string) => void;
}

interface ReversibleRecord {
  original: string;
  converted: string;
  startIndex: number;
}

const TOKEN_BEFORE_CURSOR_RE = /([a-zA-Z][a-zA-Z.\-]*)$/;

export function useHinglishTransliteration({
  disabled = false,
  noTransliterate = false,
  type = 'text',
  onValueChange,
}: UseHinglishTransliterationOptions = {}) {
  const { language, typingMode, toggleTypingMode } = useLanguage();

  const isExcludedType =
    type === 'email' ||
    type === 'tel' ||
    type === 'number' ||
    type === 'password' ||
    type === 'date' ||
    type === 'file';

  const isFeatureSupported = language === 'hi' && !disabled && !noTransliterate && !isExcludedType;
  const isEnabled = isFeatureSupported && typingMode === 'hi';

  const elementRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const prevValueRef = useRef<string>('');
  const prefetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [activeToken, setActiveToken] = useState('');
  const [lastReversible, setLastReversible] = useState<ReversibleRecord | null>(null);

  const activeTokenStartRef = useRef<number>(0);

  // Clean up timers & pending fetches on unmount
  useEffect(() => {
    return () => {
      if (prefetchTimerRef.current) clearTimeout(prefetchTimerRef.current);
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const effectiveDropdownOpen = isEnabled && isDropdownOpen;

  /**
   * Programmatically updates an input/textarea value so both controlled and
   * uncontrolled React components receive the update with cursor preserved.
   */
  const triggerInputChange = useCallback(
    (element: HTMLInputElement | HTMLTextAreaElement, newValue: string, newCursorPos?: number) => {
      const targetPos = newCursorPos !== undefined ? newCursorPos : element.selectionStart;

      const valueSetter = Object.getOwnPropertyDescriptor(
        element instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype,
        'value'
      )?.set;

      if (valueSetter) {
        valueSetter.call(element, newValue);
      } else {
        element.value = newValue;
      }

      prevValueRef.current = newValue;
      element.dispatchEvent(new Event('input', { bubbles: true }));

      if (targetPos !== null && targetPos !== undefined) {
        requestAnimationFrame(() => {
          if (document.activeElement === element) {
            element.setSelectionRange(targetPos, targetPos);
          }
        });
      }

      if (onValueChange) {
        onValueChange(newValue);
      }
    },
    [onValueChange]
  );

  const closeDropdown = useCallback(() => {
    setIsDropdownOpen(false);
    setSuggestions([]);
    setHighlightedIndex(0);
    setActiveToken('');
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  /**
   * Computes local suggestions immediately and optionally enriches with Google Input Tools
   * (debounced, cancellable, zero flickering).
   */
  const updateSuggestionsForCursor = useCallback(
    (element: HTMLInputElement | HTMLTextAreaElement, value: string, cursorPos: number) => {
      if (!isEnabled) {
        closeDropdown();
        return;
      }

      const textBeforeCursor = value.slice(0, cursorPos);
      const match = textBeforeCursor.match(TOKEN_BEFORE_CURSOR_RE);

      if (!match) {
        closeDropdown();
        return;
      }

      const token = match[1];
      const startIndex = cursorPos - token.length;
      const prevContext = textBeforeCursor.slice(0, startIndex);

      const { suggestions: syncSuggestions } = getTransliterationSuggestionsSync(token, prevContext);

      if (syncSuggestions.length === 0) {
        closeDropdown();
        return;
      }

      activeTokenStartRef.current = startIndex;
      setActiveToken(token);
      setSuggestions(syncSuggestions);
      setHighlightedIndex(0);
      setIsDropdownOpen(true);

      // Debounced async Google Input Tools enrichment for >= 2-char non-segmented tokens
      if (prefetchTimerRef.current) {
        clearTimeout(prefetchTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      if (token.length >= 2 && !/[.\-]/.test(token)) {
        const controller = new AbortController();
        abortControllerRef.current = controller;

        prefetchTimerRef.current = setTimeout(async () => {
          const remoteSuggestions = await fetchGoogleTransliterationSuggestions(
            token,
            6,
            controller.signal
          );
          if (controller.signal.aborted || !remoteSuggestions.length) return;

          // Ensure user is still on the same token
          if (!element || document.activeElement !== element) return;
          const curCursor = element.selectionStart || 0;
          const curMatch = element.value.slice(0, curCursor).match(TOKEN_BEFORE_CURSOR_RE);
          if (!curMatch || curMatch[1] !== token) return;

          const currentSync = getTransliterationSuggestionsSync(token, prevContext);
          const merged = currentSync.isEnglishWord
            ? Array.from(new Set([token, ...remoteSuggestions, ...currentSync.suggestions])).slice(0, 6)
            : Array.from(new Set([...remoteSuggestions, ...currentSync.suggestions])).slice(0, 6);

          setSuggestions(merged);
        }, 120);
      }
    },
    [isEnabled, closeDropdown]
  );

  /**
   * Commits a chosen replacement for the current active token and appends trailing text (e.g. ' ').
   */
  const commitTokenReplacement = useCallback(
    (
      element: HTMLInputElement | HTMLTextAreaElement,
      token: string,
      startIndex: number,
      replacement: string,
      appendSuffix = ' '
    ) => {
      const val = element.value;
      const endIndex = startIndex + token.length;
      const before = val.slice(0, startIndex);
      const after = val.slice(endIndex);

      const cleanReplacement = /^[a-zA-Z0-9.\-_]+$/.test(replacement)
        ? replacement
        : cleanMixedScript(replacement);

      const nextValue = before + cleanReplacement + appendSuffix + after;
      const nextCursor = startIndex + cleanReplacement.length + appendSuffix.length;

      if (cleanReplacement !== token) {
        setLastReversible({
          original: token,
          converted: cleanReplacement,
          startIndex,
        });
      }

      closeDropdown();
      triggerInputChange(element, nextValue, nextCursor);
    },
    [closeDropdown, triggerInputChange]
  );

  /**
   * Reverts the last Space/Selection-triggered transliteration back to its original Latin word.
   */
  const handleRevertLast = useCallback(() => {
    const element = elementRef.current;
    if (!element || !lastReversible) return;

    const { original, converted, startIndex } = lastReversible;
    const val = element.value;

    // Locate converted word at expected index (or fallback to searching near cursor)
    let idx = -1;
    if (val.slice(startIndex, startIndex + converted.length) === converted) {
      idx = startIndex;
    } else {
      const cursorPos = element.selectionStart || val.length;
      idx = val.lastIndexOf(converted, cursorPos);
    }

    if (idx === -1) {
      setLastReversible(null);
      return;
    }

    const nextValue = val.slice(0, idx) + original + val.slice(idx + converted.length);
    const nextCursor = idx + original.length;

    setLastReversible(null);
    triggerInputChange(element, nextValue, nextCursor);
    updateSuggestionsForCursor(element, nextValue, nextCursor);
  }, [lastReversible, triggerInputChange, updateSuggestionsForCursor]);

  /**
   * Called when user clicks a suggestion or presses Enter on a highlighted suggestion.
   */
  const handleSelectSuggestion = useCallback(
    (chosen: string) => {
      const element = elementRef.current;
      if (!element) return;

      const cursorPos = element.selectionStart || 0;
      const textBefore = element.value.slice(0, cursorPos);
      const match = textBefore.match(TOKEN_BEFORE_CURSOR_RE);

      if (!match) {
        closeDropdown();
        return;
      }

      const token = match[1];
      const startIndex = cursorPos - token.length;
      commitTokenReplacement(element, token, startIndex, chosen, ' ');
      element.focus();
    },
    [closeDropdown, commitTokenReplacement]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      elementRef.current = e.currentTarget;

      // Shortcut: Ctrl+G or Alt+H toggles Hindi / English typing mode
      if (isFeatureSupported && ((e.ctrlKey && e.key.toLowerCase() === 'g') || (e.altKey && e.key.toLowerCase() === 'h'))) {
        e.preventDefault();
        toggleTypingMode();
        return;
      }

      // Shortcut: Alt+Z reverts last transliteration
      if (isFeatureSupported && e.altKey && e.key.toLowerCase() === 'z' && lastReversible) {
        e.preventDefault();
        handleRevertLast();
        return;
      }

      if (!isEnabled) return;

      const element = e.currentTarget;

      // Dropdown keyboard navigation
      if (isDropdownOpen && suggestions.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          closeDropdown();
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = suggestions[highlightedIndex] || suggestions[0];
          if (chosen) {
            handleSelectSuggestion(chosen);
          }
          return;
        }
      }

      // SPACE: accept default/best suggestion (or highlighted if user navigated with arrows)
      if (e.key === ' ') {
        const cursorPos = element.selectionStart || 0;
        const selEnd = element.selectionEnd || cursorPos;
        if (cursorPos !== selEnd) return; // Don't interfere if text is selected

        const textBefore = element.value.slice(0, cursorPos);
        const match = textBefore.match(TOKEN_BEFORE_CURSOR_RE);
        if (!match) return;

        const token = match[1];
        const startIndex = cursorPos - token.length;
        const prevContext = textBefore.slice(0, startIndex);

        // Use active dropdown suggestion if user highlighted one, otherwise default best
        const { defaultValue } = getTransliterationSuggestionsSync(token, prevContext);
        const chosen =
          isDropdownOpen && suggestions.length > 0
            ? highlightedIndex > 0
              ? suggestions[highlightedIndex]
              : suggestions[0] || defaultValue
            : defaultValue;

        e.preventDefault();
        commitTokenReplacement(element, token, startIndex, chosen, ' ');
      }
    },
    [
      isFeatureSupported,
      isEnabled,
      isDropdownOpen,
      suggestions,
      highlightedIndex,
      lastReversible,
      toggleTypingMode,
      handleRevertLast,
      closeDropdown,
      handleSelectSuggestion,
      commitTokenReplacement,
    ]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const element = e.currentTarget;
      elementRef.current = element;

      const val = element.value;
      const prevVal = prevValueRef.current;
      prevValueRef.current = val;

      if (!isEnabled) return;

      const cursorPos = element.selectionStart ?? val.length;

      // Mobile virtual keyboard fallback:
      // On Android/iOS soft keyboards, Space often arrives in onChange instead of keydown(' ').
      const lengthDelta = val.length - prevVal.length;
      if (lengthDelta === 1 && cursorPos > 0 && val[cursorPos - 1] === ' ') {
        const textBeforeSpace = val.slice(0, cursorPos - 1);
        const match = textBeforeSpace.match(TOKEN_BEFORE_CURSOR_RE);
        if (match) {
          const token = match[1];
          const startIndex = textBeforeSpace.length - token.length;
          const prevContext = textBeforeSpace.slice(0, startIndex);
          const { defaultValue } = getTransliterationSuggestionsSync(token, prevContext);

          if (defaultValue && defaultValue !== token) {
            const nextValue =
              val.slice(0, startIndex) + cleanMixedScript(defaultValue) + ' ' + val.slice(cursorPos);
            const nextCursor = startIndex + cleanMixedScript(defaultValue).length + 1;

            setLastReversible({
              original: token,
              converted: cleanMixedScript(defaultValue),
              startIndex,
            });
            closeDropdown();
            triggerInputChange(element, nextValue, nextCursor);
            return;
          } else {
            closeDropdown();
            return;
          }
        }
      }

      // Otherwise dynamically update suggestions for the token at the cursor
      updateSuggestionsForCursor(element, val, cursorPos);
    },
    [isEnabled, closeDropdown, triggerInputChange, updateSuggestionsForCursor]
  );

  const handleFocus = useCallback((e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    elementRef.current = e.currentTarget;
    prevValueRef.current = e.currentTarget.value;
    if (blurTimerRef.current) {
      clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
  }, []);

  const handleBlur = useCallback(() => {
    // Delay closing so clicks inside the portal dropdown register cleanly;
    // NEVER auto-convert incomplete words on blur!
    blurTimerRef.current = setTimeout(() => {
      closeDropdown();
    }, 160);
  }, [closeDropdown]);

  const handlePaste = useCallback(
    async (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!isEnabled) return;
      const pastedText = e.clipboardData.getData('text');
      if (!pastedText || !pastedText.trim()) return;

      // Only transform multi-word pasted text; preserve single tokens/identifiers/URLs
      if (/^[0-9\/\-\.:@_]+$/.test(pastedText.trim()) || /^https?:/i.test(pastedText.trim())) {
        return;
      }

      e.preventDefault();
      const element = e.currentTarget;
      elementRef.current = element;

      let converted = '';
      if (isEnglishSentence(pastedText)) {
        converted = await translateEnglishSentence(pastedText);
      } else {
        converted = await transliterateFullText(pastedText);
      }

      const cursorPos = element.selectionStart || 0;
      const selEnd = element.selectionEnd || cursorPos;
      const curVal = element.value;
      const insertText = converted || pastedText;
      const newText = curVal.slice(0, cursorPos) + insertText + curVal.slice(selEnd);
      const newPos = cursorPos + insertText.length;

      closeDropdown();
      triggerInputChange(element, newText, newPos);
    },
    [isEnabled, closeDropdown, triggerInputChange]
  );

  return {
    isEnabled,
    isFeatureSupported,
    typingMode,
    toggleTypingMode,
    elementRef,
    isDropdownOpen: effectiveDropdownOpen,
    suggestions,
    highlightedIndex,
    activeToken,
    lastReversible,
    setHighlightedIndex,
    handleSelectSuggestion,
    handleRevertLast,
    closeDropdown,
    handleKeyDown,
    handleChange,
    handleFocus,
    handleBlur,
    handlePaste,
  };
}
