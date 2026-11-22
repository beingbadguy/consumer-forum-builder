'use client';

import React from 'react';
import { ComplaintFormData } from '../../types/complaint';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { TRANSLATIONS } from '../../lib/translations';

interface StepProps {
  data: ComplaintFormData;
  updateData: (updater: (prev: ComplaintFormData) => ComplaintFormData) => void;
  errors: Record<string, string>;
}

const STANDARD_AFFIDAVIT_EN = `1. That I am the complainant in the accompanying consumer complaint and, being fully acquainted with the facts and circumstances of the case, I am competent to swear this affidavit.
2. That I have read and understood the contents of the accompanying consumer complaint, and the statements made in paragraphs 1 to the end thereof are true and correct to my personal knowledge, information and belief.
3. That all the annexures annexed with the accompanying complaint are true copies of their respective originals and are relied upon in support of the present complaint.
4. That the statements made in the accompanying complaint are true and correct, and nothing material has been concealed or suppressed therefrom.
5. That this affidavit is being sworn for the purpose of supporting the accompanying consumer complaint and the documents annexed thereto before this Hon'ble Commission.`;

const STANDARD_AFFIDAVIT_HI = `1. यह कि मैं संलग्न उपभोक्ता परिवाद में परिवादी हूँ और मामले के तथ्यों एवं परिस्थितियों से पूर्णतः भली-भांति अवगत हूँ।
2. यह कि संलग्न परिवाद पत्र के पैरा 1 से लेकर अंत तक में किए गए सभी कथन मेरे व्यक्तिगत ज्ञान एवं रिकॉर्ड के अनुसार सत्य व सही हैं।
3. यह कि परिवाद के साथ संलग्न सभी दस्तावेज उनके मूल दस्तावेजों की सत्य प्रतिलिपियां हैं।
4. यह कि इस परिवाद में कोई भी भौतिक अथवा सारवान तथ्य छिपाया या दबाया नहीं गया है।
5. यह कि यह शपथ पत्र माननीय आयोग के समक्ष परिवाद के समर्थन में प्रस्तुत करने हेतु निष्पादित किया जा रहा है।`;

export const Step7Affidavit: React.FC<StepProps> = ({
  data,
  updateData,
  errors,
}) => {
  const isEn = data.language === 'en';
  const t = TRANSLATIONS[data.language || 'hi'].step7;
  const primaryComp = data.complainants[0] || { name: '' };

  // Auto sync affidavit language to prevent Hindi text in English affidavit
  React.useEffect(() => {
    const raw = (data.affidavit || '').trim();
    const hasHindi = /[\u0900-\u097F]/.test(raw);
    if (isEn && (!raw || hasHindi)) {
      updateData((prev) => ({
        ...prev,
        affidavit: STANDARD_AFFIDAVIT_EN,
      }));
    } else if (!isEn && (!raw || !hasHindi)) {
      updateData((prev) => ({
        ...prev,
        affidavit: STANDARD_AFFIDAVIT_HI,
      }));
    }
  }, [isEn, updateData]);

  const handleFieldChange = (field: keyof ComplaintFormData, value: string) => {
    updateData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleResetToStandard = () => {
    updateData((prev) => ({
      ...prev,
      affidavit: isEn ? STANDARD_AFFIDAVIT_EN : STANDARD_AFFIDAVIT_HI,
    }));
  };

  return (
    <div className="space-y-6">
      <Card className="border-[#E5E5E5] bg-white">
        <CardHeader className="border-b border-[#F0F0F0] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded bg-[#111111] text-white text-[11px] font-medium flex items-center justify-center shrink-0">
              7
            </span>
            <CardTitle className="text-sm sm:text-base font-semibold text-[#111111]">
              {t.title}
            </CardTitle>
          </div>
          <CardDescription className="mt-1 text-xs text-[#666666]">
            {t.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5 pt-4">
          {errors.affidavit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
              {errors.affidavit}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="deponentName" className="block text-xs font-medium text-[#222222] mb-1.5">
                {t.deponent} <span className="text-[#888888] font-normal">({isEn ? 'Primary Complainant' : 'मुख्य परिवादी'})</span>
              </Label>
              <Input
                id="deponentName"
                type="text"
                readOnly
                value={primaryComp.name || (isEn ? 'Complainant Name' : 'परिवादी का नाम')}
                className="bg-[#F5F5F5] text-[#111111] cursor-not-allowed border-[#E5E5E5] font-medium text-xs h-9"
              />
            </div>

            <div>
              <Label htmlFor="affidavitDate" className="block text-xs font-medium text-[#222222] mb-1.5">
                {t.date}
              </Label>
              <DatePicker
                id="affidavitDate"
                value={data.affidavitDate || ''}
                onChange={(val) => handleFieldChange('affidavitDate', val)}
                placeholder={isEn ? 'Select date (DD/MM/YYYY)' : 'दिनांक चुनें (DD/MM/YYYY)'}
              />
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
              <div>
                <Label htmlFor="affidavitClauses" className="block text-xs font-medium text-[#222222]">
                  {isEn ? 'Numbered Sworn Affirmation Paragraphs' : 'सशपथ कथन के बिंदुवार पैराग्राफ (Numbered Affirmation Paragraphs)'} <span className="text-red-600">*</span>
                </Label>
                <p className="text-[11px] text-[#666666] mt-0.5">
                  {isEn ? 'Standard 5 statutory affidavit clauses under Rule 14:' : 'मानक 5 कानूनी शपथ बिंदु जो न्यायालय में प्रस्तुत किए जाते हैं:'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetToStandard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111111] bg-white hover:bg-[#F5F5F5] border border-[#E5E5E5] rounded-lg transition-colors shadow-none self-start sm:self-auto cursor-pointer"
                title={isEn ? 'Reset to standard English affidavit clauses' : 'मानक हिंदी शपथ पत्र खंड पुनः लोड करें'}
              >
                <span>↻</span>
                <span>{isEn ? 'Reset to Standard Clauses' : 'मानक शपथ बिंदु पुनः लोड करें'}</span>
              </button>
            </div>
            <Textarea
              id="affidavitClauses"
              rows={9}
              value={data.affidavit}
              onChange={(e) => handleFieldChange('affidavit', e.target.value)}
              className={`font-sans leading-relaxed text-xs sm:text-sm p-4 bg-white border-[#E5E5E5] focus-visible:border-[#111111] ${
                errors.affidavit ? 'border-red-500 bg-red-50/20' : ''
              }`}
            />
          </div>

          <div className="p-3.5 sm:p-4 bg-[#FAFAFA] rounded-xl border border-[#E5E5E5] text-xs text-[#666666] flex items-start gap-2.5">
            <span className="text-[#111111] text-sm shrink-0 mt-0.5">ⓘ</span>
            <div>
              <span className="font-semibold text-[#111111] block mb-0.5">
                {isEn ? 'Notary / Oath Commissioner Verification Space:' : 'नोटरी / ओथ कमिश्नर सत्यापन स्थान:'}
              </span>
              <p>
                {isEn
                  ? 'Space for Deponent signature, Advocate identification, and Notary seal/stamp is automatically provided on Page 9.'
                  : 'न्यायालय प्रारूप के पृष्ठ 9 पर शपथकर्ता के हस्ताक्षर, पहचानकर्ता अधिवक्ता के हस्ताक्षर एवं नोटरी की मोहर हेतु स्थान स्वतः सुरक्षित रूप से बनाया गया है।'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
