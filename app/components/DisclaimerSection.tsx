import React from 'react';
import { Info } from 'lucide-react';

export function DisclaimerSection() {
  return (
    <section
      aria-label="Disclaimer"
      className="border-t border-[#E7E5E4] bg-[#F5F5F4]/60"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#57534E] mb-4">
          <Info size={14} className="text-[#1E3A6E] shrink-0" />
          <span>Disclaimer · अस्वीकरण</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#57534E] leading-relaxed">
          <p>
            <strong className="text-[#141413]">Consumer Nyay Mitra</strong> is an independent
            private platform that assists with drafting consumer complaints and the online filing
            process. It is not a government website and has no official connection, affiliation, or
            endorsement with e-Jagriti or any government department. This platform provides
            assistance only. The final filing, registration, and disposal of complaints are subject
            to the rules of the relevant authorized government portal and competent commission.
          </p>

          <p>
            <strong className="text-[#141413]">Consumer Nyay Mitra</strong> एक स्वतंत्र निजी
            प्लेटफॉर्म है, जो उपभोक्ता शिकायतों की ड्राफ्टिंग एवं ऑनलाइन फाइलिंग प्रक्रिया में
            सहायता प्रदान करता है। यह कोई सरकारी वेबसाइट नहीं है और इसका e-Jagriti या किसी सरकारी
            विभाग से कोई आधिकारिक संबंध, संबद्धता या अनुमोदन नहीं है। यह प्लेटफॉर्म केवल सहायता
            प्रदान करता है। शिकायत का अंतिम दाखिला, पंजीकरण एवं निस्तारण संबंधित अधिकृत सरकारी
            पोर्टल और सक्षम आयोग के नियमों के अधीन होगा।
          </p>
        </div>
      </div>
    </section>
  );
}
