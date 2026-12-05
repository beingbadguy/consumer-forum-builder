'use client';

import React from 'react';
import { FormStep } from '../types/complaint';
import { AppLanguage, TRANSLATIONS } from '../lib/translations';
import { Icons } from './ui/Icons';
import { Button } from '@/components/ui/button';

interface FormControlsProps {
  currentStep: FormStep;
  onPrev: () => void;
  onNext: () => void;
  onPreview: () => void;
  onDownloadDocx?: () => void;
  isExportingDocx?: boolean;
  language?: AppLanguage;
}

export const FormControls: React.FC<FormControlsProps> = ({
  currentStep,
  onPrev,
  onNext,
  language = 'hi',
}) => {
  const isEn = language === 'en';
  const t = TRANSLATIONS[language].controls;

  return (
    <footer className="no-print mt-6 pt-5 border-t border-[#E7E5E4] flex items-center justify-between gap-3">
      <div>
        {currentStep > 1 ? (
          <Button
            type="button"
            variant="outline"
            onClick={onPrev}
            className="min-h-[44px] h-11 px-4 rounded-xl border-[#E7E5E4] bg-white hover:bg-[#F5F5F4] text-xs sm:text-sm font-semibold text-[#141413]"
          >
            <Icons.ArrowLeft size={15} className="text-[#57534E]" />
            <span>{t.prev}</span>
          </Button>
        ) : (
          <div />
        )}
      </div>

      <span className="hidden sm:inline text-xs font-medium text-[#78716C] tabular-nums">
        {isEn ? `Step ${currentStep} of 8` : `चरण ${currentStep} / 8`}
      </span>

      <div>
        <Button
          type="button"
          variant="brand"
          onClick={onNext}
          className="min-h-[44px] h-11 px-5 sm:px-6 rounded-xl text-xs sm:text-sm font-semibold"
        >
          <span>{currentStep === 8 ? t.finishAndPreview : t.saveAndNext}</span>
          {currentStep < 8 && <Icons.ArrowRight size={15} />}
        </Button>
      </div>
    </footer>
  );
};
