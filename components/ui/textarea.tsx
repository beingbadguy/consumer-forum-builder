'use client';

import * as React from "react"
import { cn } from "@/lib/utils"
import { useHinglishTransliteration } from "@/app/lib/useHinglishTransliteration"
import { TransliterationDropdown } from "@/app/components/ui/TransliterationDropdown"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  noTransliterate?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({
    className,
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
      type: 'textarea',
    });

    const setRefs = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        translit.elementRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
        }
      },
      [ref, translit.elementRef]
    );

    const combinedKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      translit.handleKeyDown(e);
      if (onKeyDown) onKeyDown(e);
    };

    const combinedChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      translit.handleChange(e);
      if (onChange) onChange(e);
    };

    const combinedFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      translit.handleFocus(e);
      if (onFocus) onFocus(e);
    };

    const combinedBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      translit.handleBlur();
      if (onBlur) onBlur(e);
    };

    const combinedPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      translit.handlePaste(e);
      if (onPaste) onPaste(e);
    };

    return (
      <>
        <textarea
          className={cn(
            "flex min-h-[90px] w-full rounded-lg border border-[#E5E5E5] bg-white p-3.5 text-sm text-[#111111] transition-colors placeholder:text-[#999999] focus-visible:outline-none focus-visible:border-[#111111] focus-visible:ring-1 focus-visible:ring-[#111111] disabled:cursor-not-allowed disabled:bg-[#F9F9F9] disabled:text-[#888888] disabled:border-[#EAEAEA] leading-relaxed",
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
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
