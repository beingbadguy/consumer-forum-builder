'use client';

import React, { useState, useEffect } from 'react';
import { AppLanguage } from '@/app/lib/translations';
import { Button } from '@/components/ui/button';
import { FileText, X, Info } from 'lucide-react';

interface FilingInstructionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultLanguage?: AppLanguage;
}

const INSTRUCTIONS_HI = [
  {
    title: 'ड्राफ्ट डाउनलोड एवं संशोधन',
    body: 'तैयार शिकायत ड्राफ्ट को डाउनलोड कर लें। आवश्यकता होने पर सॉफ्टवेयर अथवा वर्ड फ़ाइल के माध्यम से उसमें संशोधन कर उसे अंतिम रूप दें।',
  },
  {
    title: 'शिकायत पर हस्ताक्षर',
    body: 'शिकायत ड्राफ्ट में जहाँ-जहाँ हस्ताक्षर के लिए स्थान दर्शाया गया है, वहाँ-वहाँ उपभोक्ता स्वयं हस्ताक्षर करें। यदि आपकी ओर से कोई अधिवक्ता वाद की पैरवी कर रहे हैं, तो अधिवक्ता भी शिकायत में अपने लिए निर्धारित स्थान पर हस्ताक्षर करें।',
  },
  {
    title: 'शपथ-पत्र (Affidavit)',
    body: 'शिकायत के समर्थन में शपथ-पत्र पर ₹25 या ₹50 का ई-स्टाम्प तथा वेलफेयर स्टाम्प/टिकट चिपकाएँ, उस पर हस्ताक्षर करें और नोटरी से सत्यापित (Notarize) करवाएँ। इसके बाद उसे शिकायत के साथ संलग्न करें।',
  },
  {
    title: 'वकालतनामा (अधिवक्ता द्वारा पैरवी की स्थिति में)',
    body: 'वकालतनामा के ऊपरी भाग पर वेलफेयर स्टाम्प/टिकट चिपकाएँ, उस पर उपभोक्ता एवं अधिवक्ता के हस्ताक्षर करवाकर उसे शिकायत के साथ संलग्न करें।',
  },
  {
    title: 'अनुलग्नकों की व्यवस्था',
    body: 'शिकायत ड्राफ्ट में जिन-जिन अनुलग्नकों (Annexures) का उल्लेख किया गया है, उन्हें अनुक्रमणिका (Index) के अनुसार, उसी पंक्ति (Row) के क्रम में व्यवस्थित करें।',
  },
  {
    title: 'अनुलग्नकों का सत्यापन (Attestation)',
    body: 'सभी अनुलग्नकों की प्रत्येक प्रति पर शिकायतकर्ता (उपभोक्ता) स्वयं सत्यापित करते हुए हस्ताक्षर करें, और तत्पश्चात् उन्हें शिकायत के साथ संलग्न करें।',
  },
  {
    title: 'ई-जागृति पोर्टल पर दाखिल करना',
    body: 'शिकायत पूर्ण तैयार हो जाने के उपरांत ई-जागृति पोर्टल के माध्यम से शिकायत के अनुसार समस्त विवरण पोर्टल पर दर्ज करें।',
  },
  {
    title: 'दस्तावेज़ स्कैन एवं अपलोड करना',
    body: 'हस्ताक्षरित शिकायत, शपथ-पत्र, वकालतनामा (यदि हो) तथा सत्यापित सभी अनुलग्नकों को पोर्टल की माँग के अनुसार अलग-अलग (पृथक-पृथक) स्कैन करके निर्धारित स्थान पर अपलोड करें।',
  },
  {
    title: 'हार्ड कॉपी जमा करना',
    body: 'ऑनलाइन प्रक्रिया पूर्ण होने के पश्चात् शिकायत की हार्ड कॉपी (समस्त संलग्नकों सहित) संबंधित कार्यालय में जमा करें।',
  },
];

const INSTRUCTIONS_EN = [
  {
    title: 'Download and revise the draft',
    body: 'Download the prepared complaint draft. If required, make changes through the software or a Word file and finalise it.',
  },
  {
    title: 'Sign the complaint',
    body: 'Sign at every place marked for signature in the complaint draft. If an advocate is representing you, the advocate must also sign at the place provided for them.',
  },
  {
    title: 'Affidavit',
    body: 'Paste a ₹25 or ₹50 e-stamp and a welfare stamp/ticket on the affidavit supporting the complaint, sign it, and have it notarized by a Notary. Then attach it to the complaint.',
  },
  {
    title: 'Vakalatnama (if an advocate is appearing)',
    body: 'Paste a welfare stamp/ticket at the top of the Vakalatnama, get it signed by both the consumer and the advocate, and attach it to the complaint.',
  },
  {
    title: 'Arrange the annexures',
    body: 'Arrange all annexures mentioned in the complaint draft according to the Index, in the same row-wise order.',
  },
  {
    title: 'Attest the annexures',
    body: 'The complainant (consumer) must personally attest and sign every copy of each annexure, and then attach them to the complaint.',
  },
  {
    title: 'File on the e-Jagriti portal',
    body: 'Once the complaint is fully ready, enter all details on the e-Jagriti portal as per the complaint.',
  },
  {
    title: 'Scan and upload documents',
    body: 'Scan separately, as required by the portal, the signed complaint, affidavit, Vakalatnama (if any) and all attested annexures, and upload each at its designated place.',
  },
  {
    title: 'Submit the hard copy',
    body: 'After the online process is complete, submit the hard copy of the complaint (with all attachments) at the concerned office.',
  },
];

export function FilingInstructionsModal({
  open,
  onOpenChange,
  defaultLanguage = 'hi',
}: FilingInstructionsModalProps) {
  const [overrideLang, setOverrideLang] = useState<AppLanguage | null>(null);
  const modalLang = overrideLang ?? defaultLanguage;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const isEn = modalLang === 'en';
  const steps = isEn ? INSTRUCTIONS_EN : INSTRUCTIONS_HI;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={() => onOpenChange(false)}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="filing-instructions-title"
        className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-[#E7E5E4] bg-white text-[#141413] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#E7E5E4] bg-[#FAFAF8] flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1E3A6E] text-white flex items-center justify-center shrink-0 mt-0.5">
              <FileText size={17} />
            </div>
            <div className="min-w-0">
              <h2
                id="filing-instructions-title"
                className="text-base sm:text-lg font-bold text-[#1E3A6E] leading-snug"
              >
                {isEn
                  ? 'Instructions to Be Followed Before Filing the Complaint'
                  : 'शिकायत दाखिल करने से पूर्व आवश्यक निर्देश'}
              </h2>
              <p className="text-xs text-[#57534E] mt-0.5">
                {isEn
                  ? 'Dear Consumer, after downloading the complaint draft prepared through the software, please complete the following steps in order:'
                  : 'उपभोक्ता महोदय/महोदया, सॉफ्टवेयर द्वारा तैयार किए गए शिकायत ड्राफ्ट को डाउनलोड करने के पश्चात् कृपया निम्नलिखित कार्यवाही क्रमबद्ध रूप से करें:'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOverrideLang(modalLang === 'hi' ? 'en' : 'hi')}
              className="h-8 px-2.5 rounded-lg text-xs font-semibold border-[#E7E5E4] bg-white"
            >
              {isEn ? 'हिन्दी' : 'English'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              aria-label="Close instructions"
              className="h-8 w-8 rounded-lg text-[#57534E]"
            >
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Scrollable Steps Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-3.5 text-xs sm:text-sm leading-relaxed">
          <ol className="space-y-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="flex items-start gap-3 p-3 rounded-xl bg-[#FAFAF8] border border-[#E7E5E4]"
              >
                <span className="w-6 h-6 rounded-full bg-[#1E3A6E] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <span className="font-semibold text-[#141413]">{step.title}: </span>
                  <span className="text-[#44403C]">{step.body}</span>
                </div>
              </li>
            ))}
          </ol>

          <div className="p-3.5 rounded-xl bg-[#EEF2F9] border-l-4 border-[#1E3A6E] flex items-start gap-2.5 text-xs sm:text-sm text-[#141413]">
            <Info size={16} className="text-[#1E3A6E] shrink-0 mt-0.5" />
            <p>
              <strong className="font-semibold">
                {isEn ? 'Note: ' : 'नोट: '}
              </strong>
              {isEn
                ? 'Please keep one extra copy of all documents with you for safekeeping.'
                : 'कृपया सभी दस्तावेज़ों की एक-एक अतिरिक्त प्रति अपने पास सुरक्षित रखें।'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#E7E5E4] bg-white flex items-center justify-end gap-2 shrink-0">
          <Button
            type="button"
            variant="brand"
            onClick={() => onOpenChange(false)}
            className="min-h-[42px] h-10 px-5 rounded-xl text-xs sm:text-sm font-semibold"
          >
            {isEn ? 'I Understand, Continue' : 'समझ गया, आगे बढ़ें'}
          </Button>
        </div>
      </div>
    </div>
  );
}
