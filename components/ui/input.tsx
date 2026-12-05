'use client';

import * as React from "react"
import { cn } from "@/lib/utils"
import { useHinglishTransliteration } from "@/app/lib/useHinglishTransliteration"
import { TransliterationDropdown } from "@/app/components/ui/TransliterationDropdown"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  noTransliterate?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({
    className,
    type = "text",
    noTransliterate,
    onKeyDown,
    onChange,
    onFocus,
    onBlur,
    onPaste,
    disabled,
    readOnly,
    ...props
  }, ref) => {
    const translit = useHinglishTransliteration({
      disabled: Boolean(disabled || readOnly),
      noTransliterate,
      type,
    });

    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        translit.elementRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
        }
      },
      [ref, translit.elementRef]
    );

    const combinedKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      translit.handleKeyDown(e);
      if (onKeyDown) onKeyDown(e);
    };

    const combinedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      translit.handleChange(e);
      if (onChange) onChange(e);
    };

    const combinedFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      translit.handleFocus(e);
      if (onFocus) onFocus(e);
    };

    const combinedBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      translit.handleBlur();
      if (onBlur) onBlur(e);
    };

    const combinedPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      translit.handlePaste(e);
      if (onPaste) onPaste(e);
    };

    return (
      <>
        <input
          type={type}
          className={cn(
            "flex h-10 w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm text-[#111111] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#999999] focus-visible:outline-none focus-visible:border-[#111111] focus-visible:ring-1 focus-visible:ring-[#111111] disabled:cursor-not-allowed disabled:bg-[#F9F9F9] disabled:text-[#888888] disabled:border-[#EAEAEA]",
            className
          )}
          ref={setRefs}
          disabled={disabled}
          readOnly={readOnly}
          onKeyDown={combinedKeyDown}
          onChange={combinedChange}
          onFocus={combinedFocus}
          onBlur={combinedBlur}
          onPaste={combinedPaste}
          {...props}
        />
        {translit.isFeatureSupported && (
          <TransliterationDropdown
            anchorEl={translit.elementRef.current}
            isOpen={translit.isDropdownOpen}
            suggestions={translit.suggestions}
            highlightedIndex={translit.highlightedIndex}
            activeToken={translit.activeToken}
            typingMode={translit.typingMode}
            lastReversible={translit.lastReversible}
            onSelectSuggestion={translit.handleSelectSuggestion}
            onHighlightIndex={translit.setHighlightedIndex}
            onToggleTypingMode={translit.toggleTypingMode}
            onRevertLast={translit.handleRevertLast}
            onClose={translit.closeDropdown}
          />
        )}
      </>
    );
  }
)
Input.displayName = "Input"

export { Input }
