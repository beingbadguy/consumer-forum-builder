import { CaseDetails, Complainant, ComplaintFormData, OppositeParty } from '../types/complaint';
import { convertNumberToIndianWords } from './numberToWords';

export type NumberingMode = 'proforma1' | 'consecutive';

export interface IndexRowItem {
  sNo: number;
  title: string;
  description?: string;
  pageStr: string;
}

export interface DocumentPlan {
  isEn: boolean;
  isConsecutive: boolean;
  offset: number;
  validAnnexures: ComplaintFormData['annexures'];
  factsList: string[];
  paraCount: string;
  sheet1Facts: string[];
  overflowFacts: string[];
  verificationOnSheet2: boolean;
  petitionSheetsCount: number;
  petitionStartPage: number;
  petitionEndPage: number;
  affidavitPage: number;
  hasAdvocate: boolean;
  advocatePage: number;
  totalPages: number;
  indexRows: IndexRowItem[];
  currentFilingYear: string;
}

export const CATEGORY_LABELS_HI: Record<string, string> = {
  Insurance: 'बीमा विवाद (Insurance)',
  Housing: 'आवास / रियल एस्टेट (Housing)',
  'Banking & Financial Services': 'बैंकिंग एवं वित्तीय सेवाएं (Banking & Financial Services)',
  'Defective Goods / Manufacturing Defect': 'दोषपूर्ण उत्पाद / निर्माण दोष (Defective Goods)',
  'Deficiency in Service': 'सेवा में कमी (Deficiency in Service)',
  'E-Commerce & Online Orders': 'ई-कॉमर्स एवं ऑनलाइन ऑर्डर (E-Commerce)',
  'Medical Negligence & Healthcare': 'चिकित्सा लापरवाही एवं अस्पताल (Medical Negligence)',
  'Airlines & Travel': 'एयरलाइंस एवं यात्रा (Airlines & Travel)',
  Telecommunications: 'दूरसंचार एवं मोबाइल सेवाएं (Telecommunications)',
  'Automobiles & Vehicles': 'वाहन एवं ऑटोमोबाइल (Automobiles)',
  'Education & Coaching': 'शिक्षा एवं कोचिंग संस्थान (Education & Coaching)',
  'Other Consumer Disputes': 'अन्य उपभोक्ता विवाद (Other Consumer Disputes)',
};

const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_NAMES_HI = [
  'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
];

export function toRoman(num: number): string {
  const romanLookup: [number, string][] = [
    [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i'],
  ];
  let result = '';
  for (const [val, sym] of romanLookup) {
    while (num >= val) {
      result += sym;
      num -= val;
    }
  }
  return result;
}

export function opSuffix(ops: OppositeParty[], isEn = true): string {
  if (ops.length <= 1) return '';
  if (isEn) {
    return ops.length === 2 ? ' & Another' : ' & Others';
  }
  return ops.length === 2 ? ' एवं अन्य' : ' एवं अन्यगण';
}

export function formatRelation(relationType?: string, isEn = true): string {
  if (isEn) {
    if (relationType === 'W/O') return 'wife of';
    if (relationType === 'S/O') return 'son of';
    if (relationType === 'D/O') return 'daughter of';
    if (relationType === 'C/O') return 'care of';
    return relationType || 'wife/son/daughter of';
  }
  if (relationType === 'W/O') return 'पत्नी';
  if (relationType === 'S/O') return 'पुत्र';
  if (relationType === 'D/O') return 'पुत्री';
  if (relationType === 'C/O') return 'देखरेख';
  return 'पुत्र / पुत्री / पत्नी';
}

export function parseCurrencyNumber(val?: string): number {
  if (!val) return 0;
  const cleaned = val.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function formatToIndianCurrency(num: number): string {
  if (num === 0) return '';
  const parts = Math.round(num).toString().split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1] ? `.${parts[1]}` : '';

  let lastThree = integerPart.substring(integerPart.length - 3);
  const otherNumbers = integerPart.substring(0, integerPart.length - 3);
  if (otherNumbers !== '') {
    lastThree = ',' + lastThree;
  }
  return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree + decimalPart;
}

/**
 * Returns true only when the complaint is filed through an advocate and
 * the customer has entered advocate details.
 */
export function hasAdvocateFilled(cd?: CaseDetails): boolean {
  if (!cd) return false;
  if (cd.hasAdvocate === 'No') return false;
  return Boolean(
    cd.advocateName?.trim() ||
      cd.advocateEnrolmentNo?.trim() ||
      cd.advocatePhone?.trim() ||
      cd.advocateEmail?.trim() ||
      cd.advocateAddress?.trim()
  );
}

export function parseLegalDateParts(dStr?: string, isEn = true) {
  if (!dStr || !dStr.trim()) {
    return { day: '____', month: '________________', year: '____', shortYear: '__' };
  }
  const trimmed = dStr.trim();
  const months = isEn ? MONTH_NAMES_EN : MONTH_NAMES_HI;

  if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/.test(trimmed)) {
    const [d, m, y] = trimmed.split(/[\/\-]/).map(Number);
    const monthName = months[m - 1] || String(m);
    const yearStr = String(y);
    return { day: String(d), month: monthName, year: yearStr, shortYear: yearStr.slice(-2) };
  }

  if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split(/[\/\-]/).map(Number);
    const monthName = months[m - 1] || String(m);
    const yearStr = String(y);
    return { day: String(d), month: monthName, year: yearStr, shortYear: yearStr.slice(-2) };
  }

  const dateObj = new Date(trimmed);
  if (!isNaN(dateObj.getTime())) {
    const day = dateObj.getDate().toString();
    const month = isEn ? dateObj.toLocaleString('en-US', { month: 'long' }) : months[dateObj.getMonth()];
    const yearStr = dateObj.getFullYear().toString();
    return { day, month, year: yearStr, shortYear: yearStr.slice(-2) };
  }

  return { day: trimmed, month: '', year: '', shortYear: '__' };
}

export function getLimitationDelayText(cd: CaseDetails, isEn: boolean): string {
  const raw = (cd.limitationDelay || '').trim();
  const isDelay =
    cd.hasDelay === 'Yes' ||
    Boolean(
      raw &&
        !raw.toLowerCase().includes('no delay') &&
        !raw.includes('कोई विलंब नहीं') &&
        !raw.includes('वैधानिक परिसीमा')
    );

  if (!isDelay) {
    return isEn
      ? 'No delay. The complaint is filed within the statutory limitation period of 2 years under Section 69 of the Consumer Protection Act, 2019.'
      : 'कोई विलंब नहीं। परिवाद उपभोक्ता संरक्षण अधिनियम, 2019 की धारा 69 के तहत 2 वर्ष की सांविधिक परिसीमा के भीतर दायर है।';
  }

  if (isEn) {
    if (cd.delayDays) {
      return `Yes, delay of ${cd.delayDays} days. Application for condonation of delay under Section 69(2) is annexed.`;
    }
    if (raw && !/[\u0900-\u097F]/.test(raw)) {
      return raw;
    }
    return 'Yes, delay occurred. Application for condonation of delay under Section 69(2) is annexed.';
  }

  if (cd.delayDays) {
    return `हाँ, ${cd.delayDays} दिन का विलंब। धारा 69(2) के तहत विलंब माफी का आवेदन संलग्न है।`;
  }
  if (raw && /[\u0900-\u097F]/.test(raw)) {
    return raw;
  }
  return 'हाँ, विलंब हुआ है। धारा 69(2) के तहत विलंब माफी का आवेदन संलग्न है।';
}

export function getResolvedAmounts(cd: CaseDetails) {
  const considerationDisplay = cd.totalConsideration || cd.valueOfGoods || cd.considerationAmount || '';
  const considerationWordsDisplay =
    cd.totalConsiderationWords || (considerationDisplay ? convertNumberToIndianWords(considerationDisplay) : '');

  const calcClaimed =
    parseCurrencyNumber(cd.valueOfGoods) +
    parseCurrencyNumber(cd.compensationAmount || cd.considerationAmount) +
    parseCurrencyNumber(cd.litigationAmount);
  const claimedDisplay = cd.claimedAmount || (calcClaimed > 0 ? formatToIndianCurrency(calcClaimed) : '');
  const claimedWordsDisplay =
    cd.claimedAmountWords || (claimedDisplay ? convertNumberToIndianWords(claimedDisplay) : '');

  const compDisplay = cd.compensationAmount || cd.considerationAmount || '';
  const compWordsDisplay = compDisplay ? convertNumberToIndianWords(compDisplay) : '';

  const valueOfGoodsWordsDisplay = cd.valueOfGoods ? convertNumberToIndianWords(cd.valueOfGoods) : '';
  const litigationWordsDisplay = cd.litigationAmount ? convertNumberToIndianWords(cd.litigationAmount) : '';

  const goodsDisplay = cd.valueOfGoods || cd.totalConsideration || cd.considerationAmount || '';
  const goodsWordsDisplay = goodsDisplay ? convertNumberToIndianWords(goodsDisplay) : '';

  return {
    considerationDisplay,
    considerationWordsDisplay,
    claimedDisplay,
    claimedWordsDisplay,
    compDisplay,
    compWordsDisplay,
    valueOfGoodsWordsDisplay,
    litigationWordsDisplay,
    goodsDisplay,
    goodsWordsDisplay,
  };
}

export function getResolvedPrayer(data: ComplaintFormData, isEn: boolean) {
  const cd = data.caseDetails;
  const rawPrayer = (data.prayer || '').trim();
  const hasHindi = /[\u0900-\u097F]/.test(rawPrayer);
  const hasEnglish = /[A-Za-z]/.test(rawPrayer);

  if (isEn && rawPrayer.length > 0 && !hasHindi && hasEnglish) {
    return { isCustomText: true, customText: rawPrayer, clauses: [] as string[] };
  }
  if (!isEn && rawPrayer.length > 0 && hasHindi) {
    return { isCustomText: true, customText: rawPrayer, clauses: [] as string[] };
  }

  const goodsVal = cd.valueOfGoods || cd.totalConsideration || cd.considerationAmount || data.prayerClaims?.claimAmount || '';
  const goodsWords = goodsVal && goodsVal !== '0' ? convertNumberToIndianWords(goodsVal) : '';

  const compVal = data.prayerClaims?.compensationAmount || cd.compensationAmount || cd.considerationAmount || '4,50,000';
  const compWords = data.prayerClaims?.compensationAmountWords || (compVal ? convertNumberToIndianWords(compVal) : '');

  const litVal = data.prayerClaims?.litigationCosts || cd.litigationAmount || '50,000';
  const litWords = data.prayerClaims?.litigationCostsWords || (litVal ? convertNumberToIndianWords(litVal) : '');

  const intRate = data.prayerClaims?.interestRate || cd.interestRate || '12';
  const intDate =
    data.prayerClaims?.interestFromDate ||
    cd.interestFromDate ||
    cd.dateOfCauseOfAction ||
    (isEn ? 'filing of this complaint' : 'परिवाद दाखिल करने की तिथि');

  if (isEn) {
    return {
      isCustomText: false,
      customText: '',
      clauses: [
        `Direct the Opposite Parties, jointly and severally, to refund / pay to the Complainant the value / cost of goods or services of Rs. ${goodsVal || '____________'}/-${goodsWords ? ` (Rupees ${goodsWords} only)` : ''}, together with interest @ ${intRate}% per annum from ${intDate}, till the date of actual realization.`,
        `Direct the Opposite Parties, jointly and severally, to pay a sum of Rs. ${compVal}/-${compWords ? ` (Rupees ${compWords} only)` : ''} to the complainant as compensation for the immense mental agony, physical harassment, financial hardship and emotional trauma suffered due to deficiency in service and unfair trade practice, together with interest @ ${intRate}% per annum from the date of filing of this complaint, till the date of actual payment.`,
        `Direct the Opposite Parties to pay Rs. ${litVal}/-${litWords ? ` (Rupees ${litWords} only)` : ''} towards litigation expenses and incidental costs incurred by the complainant.`,
        "Pass any other or further order(s), direction(s) or relief(s) as this Hon'ble Commission may deem fit and proper in the facts and circumstances of the case.",
      ],
    };
  }

  return {
    isCustomText: false,
    customText: '',
    clauses: [
      `यह कि विपक्षीगण को संयुक्त एवं पृथक रूप से निर्देश दिया जाए कि वे परिवादी को माल का मूल्य / क्रय प्रतिफल राशि रु. ${goodsVal || '____________'}/-${goodsWords ? ` (अक्षरे ${goodsWords} रुपये मात्र)` : ''}, ब्याज सहित @ ${intRate}% प्रति वर्ष की दर से ${intDate} से वास्तविक भुगतान होने तक अदा करें।`,
      `यह कि विपक्षीगण को परिवादी को सेवा में गंभीर कमी एवं अनुचित व्यापार व्यवहार के कारण हुई भारी मानसिक संताप, शारीरिक प्रताड़ना एवं आर्थिक क्षति के हर्जाने / मुआवजे के रूप में रु. ${compVal}/-${compWords ? ` (अक्षरे ${compWords} रुपये मात्र)` : ''} का भुगतान वास्तविक भुगतान तक करने का आदेश दिया जाए।`,
      `यह कि विपक्षीगण को परिवादी द्वारा परिवाद दाखिल करने में हुए वाद व्यय एवं कानूनी खर्च हेतु रु. ${litVal}/-${litWords ? ` (अक्षरे ${litWords} रुपये मात्र)` : ''} अदा करने का निर्देश दिया जाए।`,
      'यह कि अन्य कोई भी अनुतोष, आदेश अथवा निर्देश जो माननीय आयोग मामले के तथ्यों एवं परिस्थितियों के आलोक में उचित एवं न्यायसंगत समझे, परिवादी के पक्ष में पारित करने की कृपा की जाए।',
    ],
  };
}

export function getResolvedAffidavit(data: ComplaintFormData, isEn: boolean, paraCount: string) {
  const rawAffidavit = (data.affidavit || '').trim();
  const hasHindi = /[\u0900-\u097F]/.test(rawAffidavit);
  const hasEnglish = /[A-Za-z]/.test(rawAffidavit);

  if (isEn && rawAffidavit.length > 0 && !hasHindi && hasEnglish) {
    return { isCustomText: true, customText: rawAffidavit, clauses: [] as string[] };
  }
  if (!isEn && rawAffidavit.length > 0 && hasHindi) {
    return { isCustomText: true, customText: rawAffidavit, clauses: [] as string[] };
  }

  if (isEn) {
    return {
      isCustomText: false,
      customText: '',
      clauses: [
        'That I am the complainant in the accompanying consumer complaint and, being fully acquainted with the facts and circumstances of the case, I am competent to swear this affidavit.',
        `That I have read and understood the contents of the accompanying consumer complaint, and the statements made in paragraphs 1 to ${paraCount} thereof are true and correct to my personal knowledge, information and belief.`,
        'That all the annexures annexed with the accompanying complaint are true Xerox copies of their respective originals and are relied upon in support of the present complaint.',
        'That the statements made in the accompanying complaint are true and correct, and nothing material has been concealed or suppressed therefrom.',
        "That this affidavit is being sworn for the purpose of supporting the accompanying consumer complaint and the documents annexed thereto before this Hon'ble Commission.",
      ],
    };
  }

  return {
    isCustomText: false,
    customText: '',
    clauses: [
      'यह कि मैं संलग्न उपभोक्ता परिवाद का परिवादी/शपथकर्ता हूँ तथा मामले के तथ्यों एवं परिस्थितियों से पूर्णतः भली-भांति अवगत होने के कारण यह शपथ पत्र प्रस्तुत करने हेतु पूर्णतः सक्षम हूँ।',
      `यह कि मैंने संलग्न परिवाद पत्र की विषय-वस्तु को भली-भांति पढ़ व समझ लिया है, तथा इसके प्रस्तर 1 से ${paraCount} में वर्णित समस्त कथन मेरे निजी ज्ञान, विश्वास एवं अभिलेखों के अनुसार सत्य व सही हैं।`,
      'यह कि संलग्न परिवाद पत्र के साथ प्रस्तुत किए गए समस्त संलग्नक (Annexures) अपने-अपने मूल दस्तावेजों की सत्य छायाप्रतियां हैं, जिन पर इस परिवाद के समर्थन में भरोसा किया गया है।',
      'यह कि संलग्न परिवाद पत्र में किया गया प्रत्येक कथन सत्य व सही है तथा इसमें किसी भी सारवान तथ्य को छिपाया अथवा दबाया नहीं गया है।',
      'यह कि यह शपथ पत्र इस माननीय आयोग के समक्ष संलग्न उपभोक्ता परिवाद एवं साक्ष्य दस्तावेजों के समर्थन हेतु प्रस्तुत किया जा रहा है।',
    ],
  };
}

export function getResolvedWitnesses(data: ComplaintFormData, isEn: boolean): string[] {
  const rawList = (data.witnesses || []).map((w) => w.trim()).filter(Boolean);
  if (rawList.length > 0) {
    const joined = rawList.join(' ');
    const hasHindi = /[\u0900-\u097F]/.test(joined);
    if ((isEn && !hasHindi) || (!isEn && hasHindi)) {
      return rawList;
    }
  }
  return isEn
    ? ['The Complainant herself/himself.', 'Other independent witness(es), if any.']
    : ['परिवादी स्वयं।', 'अन्य स्वतंत्र गवाह, यदि कोई हो।'];
}

export function buildComplainantFullAddress(c: Complainant, isEn: boolean): string {
  if (c.address && c.address.trim().length > 0) {
    return c.address.trim();
  }
  const parts: string[] = [];
  if (c.village) parts.push(`${isEn ? 'Village' : 'ग्राम/मोहल्ला'} ${c.village}`);
  if (c.po) parts.push(`${isEn ? 'P.O.' : 'डाकघर'} ${c.po}`);
  if (c.ps) parts.push(`${isEn ? 'P.S.' : 'थाना'} ${c.ps}`);
  if (c.district) parts.push(`${isEn ? 'District' : 'जिला'} ${c.district}`);
  if (c.state) parts.push(c.state);
  if (c.pinCode) parts.push(`${isEn ? 'Pin' : 'पिन'} - ${c.pinCode}`);
  return parts.join(', ');
}

export function getDocumentPlan(
  data: ComplaintFormData,
  numberingMode: NumberingMode = 'proforma1'
): DocumentPlan {
  const cd = data.caseDetails;
  const isEn = data.language === 'en';
  const isConsecutive = numberingMode === 'consecutive';
  const offset = isConsecutive ? 1 : 0;

  const validAnnexures = (data.annexures || []).filter(
    (a) => (a.title && a.title.trim().length > 0) || (a.annexureNo && a.annexureNo.trim().length > 0)
  );

  const paragraphs = data.complaintBody
    ? data.complaintBody.split('\n\n').filter((p) => p.trim().length > 0)
    : [];
  const defaultParagraphs = isEn
    ? [
        '1. That the Complainant is a consumer within the meaning of Section 2(7) of the Consumer Protection Act, 2019, having paid valuable consideration to the Opposite Parties for goods/services.',
        '2. That the Opposite Parties committed gross deficiency in service under Section 2(11) and unfair trade practice under Section 2(47) of the Act by failing to honor their contractual obligations.',
        '3. That the cause of action first arose on dates specified in the List of Dates and Events and the complaint is filed within the limitation period under Section 69.',
        "4. That this Hon'ble Commission has full territorial and pecuniary jurisdiction to entertain, try, and adjudicate upon the present complaint.",
      ]
    : [
        '1. यह कि परिवादी उपभोक्ता संरक्षण अधिनियम, 2019 की धारा 2(7) के अंतर्गत उपभोक्ता है, जिसने विपक्षीगण को उचित प्रतिफल देकर सेवाएं/सामान प्राप्त किए हैं।',
        '2. यह कि विपक्षीगण ने परिवाद पत्र में वर्णित संविदात्मक एवं वैधानिक दायित्वों का उल्लंघन करते हुए अधिनियम की धारा 2(11) के तहत सेवा में घोर कमी एवं धारा 2(47) के तहत अनुचित व्यापार व्यवहार किया है।',
        '3. यह कि वाद कारण की उत्पत्ति तारीखों व घटनाओं की सूची में वर्णित तिथियों पर हुई तथा परिवाद धारा 69 के अंतर्गत विहित 2 वर्ष की सांविधिक परिसीमा के भीतर दायर किया गया है।',
        '4. यह कि इस माननीय आयोग को प्रस्तुत परिवाद की सुनवाई, विचारण एवं न्यायनिर्णयन करने का पूर्ण प्रादेशिक एवं आर्थिक क्षेत्राधिकार प्राप्त है।',
      ];

  const factsList = paragraphs.length > 0 ? paragraphs : defaultParagraphs;
  const paraCount = factsList.length > 0 ? factsList.length.toString() : '4';

  const SHEET_MAX_CONTENT_MM = 228;
  const sheet1FixedMm =
    22 +
    24 +
    Math.min(data.oppositeParties.length, 3) * 14 +
    (cd.valueOfGoods || cd.compensationAmount || cd.litigationAmount ? 34 : 22) +
    14 +
    Math.min(validAnnexures.length, 3) * 5 +
    16 +
    12;

  let currentSheet1Mm = sheet1FixedMm;
  const sheet1Facts: string[] = [];
  const overflowFacts: string[] = [];

  for (const para of factsList) {
    const pMm = Math.max(12, Math.ceil(para.length / 85) * 5 + 4);
    if (currentSheet1Mm + pMm <= 195) {
      sheet1Facts.push(para);
      currentSheet1Mm += pMm;
    } else {
      overflowFacts.push(para);
    }
  }

  const overflowFactsMm = overflowFacts.reduce(
    (sum, para) => sum + Math.max(12, Math.ceil(para.length / 85) * 5 + 4),
    0
  );
  const customPrayerLines = data.prayer ? Math.ceil(data.prayer.length / 85) : 0;
  const prayerMm = customPrayerLines > 0 ? customPrayerLines * 5 + 45 : 98;
  const verificationMm = 74;

  const verificationOnSheet2 = overflowFactsMm + prayerMm + verificationMm <= SHEET_MAX_CONTENT_MM;
  const petitionSheetsCount = verificationOnSheet2 ? 2 : 3;

  const petitionStartPage = 5 + offset;
  const petitionEndPage = petitionStartPage + petitionSheetsCount - 1;
  const petitionPageStr = `${petitionStartPage} – ${petitionEndPage}`;

  const indexRows: IndexRowItem[] = [];
  let currentSNo = 1;

  if (isConsecutive) {
    indexRows.push({
      sNo: currentSNo++,
      title: isEn ? 'INDEX' : 'अनुक्रमणिका (INDEX)',
      description: isEn
        ? 'Tabular list of petition contents with dynamic page references'
        : 'याचिका की विषय-सूची एवं संबंधित पृष्ठ संख्या',
      pageStr: '1',
    });
  }

  indexRows.push(
    {
      sNo: currentSNo++,
      title: isEn
        ? 'Proforma for Filing Consumer Complaint (Part 1 & 2)'
        : 'उपभोक्ता परिवाद दाखिल करने हेतु प्रपत्र (भाग 1 व 2)',
      description: isEn
        ? 'Commission proforma with statutory declarations & verification'
        : 'सांविधिक घोषणाओं एवं सत्यापन सहित आयोग प्रपत्र',
      pageStr: `${1 + offset} – ${2 + offset}`,
    },
    {
      sNo: currentSNo++,
      title: isEn
        ? 'List of Dates & Events'
        : 'तारीखों एवं घटनाओं का कालानुक्रमिक विवरण (Dates & Events)',
      description: isEn
        ? 'Chronological summary of material dates and occurrences leading to dispute'
        : 'विवाद से संबंधित प्रमुख घटनाओं एवं तिथियों का कालक्रम',
      pageStr: `${3 + offset}`,
    },
    {
      sNo: currentSNo++,
      title: isEn
        ? 'Memo of Parties'
        : 'पक्षकारों का ज्ञापन (Memo of Parties)',
      description: isEn
        ? 'Names, addresses, and official contact details of Complainants & Opposite Parties'
        : 'परिवादी एवं विपक्षीगण के पूर्ण नाम, पते एवं संपर्क विवरण',
      pageStr: `${4 + offset}`,
    },
    {
      sNo: currentSNo++,
      title: isEn
        ? 'Consumer Complaint Petition under Section 35 of CPA, 2019'
        : 'उपभोक्ता परिवाद पत्र (धारा 35, उपभोक्ता संरक्षण अधिनियम, 2019)',
      description: isEn
        ? 'Statement of facts, deficiency in service, prayer clause & verification'
        : 'तथ्य, सेवा में कमी, अनुचित व्यापार व्यवहार, प्रार्थना एवं सत्यापन',
      pageStr: petitionPageStr,
    }
  );

  const affidavitPage = petitionEndPage + 1;
  indexRows.push({
    sNo: currentSNo++,
    title: isEn
      ? 'Affidavit in Support of Complaint'
      : 'परिवाद के समर्थन में शपथ पत्र (Affidavit in Support)',
    description: isEn
      ? 'Deposition sworn on oath before Notary / Oath Commissioner under Rule 14'
      : 'उपभोक्ता संरक्षण नियमावली के नियम 14 के तहत नोटरीकृत शपथ पत्र',
    pageStr: `${affidavitPage}`,
  });

  let nextPage = affidavitPage + 1;

  validAnnexures.forEach((ann, idx) => {
    const pageCount = Math.max(1, parseInt(String(ann.pageCount || 1), 10) || 1);
    const startPage = nextPage;
    const endPage = startPage + pageCount - 1;
    const pageStr = pageCount === 1 ? `${startPage}` : `${startPage} – ${endPage}`;

    indexRows.push({
      sNo: currentSNo++,
      title: `${ann.annexureNo || (isEn ? `Annexure-${idx + 1}` : `संलग्नक-${idx + 1}`)}: ${
        ann.title ? ann.title : isEn ? 'Supporting Document / Evidence' : 'साक्ष्य / दस्तावेज'
      }`,
      description: isEn
        ? `Attested True Copy (${pageCount} ${pageCount === 1 ? 'Page' : 'Pages'})`
        : `सत्यापित सत्य प्रतिलिपि (${pageCount} पृष्ठ)`,
      pageStr,
    });

    nextPage = endPage + 1;
  });

  const hasAdvocate = hasAdvocateFilled(cd);
  const advocatePage = hasAdvocate ? nextPage : 0;

  // Vakalatnama is always placed AT THE END when filled by the customer
  if (hasAdvocate) {
    indexRows.push({
      sNo: currentSNo++,
      title: isEn
        ? 'Vakalatnama (Authorization of Advocate)'
        : 'वकालतनामा (अधिवक्ता प्राधिकार पत्र)',
      description: isEn
        ? `Power of attorney executed in favour of Adv. ${cd.advocateName || 'Counsel'}${
            cd.advocateEnrolmentNo ? ` (Enrol. No. ${cd.advocateEnrolmentNo})` : ''
          }`
        : `अधिवक्ता ${cd.advocateName || 'अधिवक्ता'}${
            cd.advocateEnrolmentNo ? ` (नामांकन सं. ${cd.advocateEnrolmentNo})` : ''
          } के पक्ष में वकालतनामा`,
      pageStr: `${advocatePage}`,
    });
    nextPage = advocatePage + 1;
  }

  const totalPages = nextPage - 1;

  const currentFilingYear =
    cd.complaintYear && cd.complaintYear.trim().length === 4 && Number(cd.complaintYear) >= 2024
      ? cd.complaintYear.trim()
      : new Date().getFullYear().toString();

  return {
    isEn,
    isConsecutive,
    offset,
    validAnnexures,
    factsList,
    paraCount,
    sheet1Facts,
    overflowFacts,
    verificationOnSheet2,
    petitionSheetsCount,
    petitionStartPage,
    petitionEndPage,
    affidavitPage,
    hasAdvocate,
    advocatePage,
    totalPages,
    indexRows,
    currentFilingYear,
  };
}

export function getVakalatnamaData(data: ComplaintFormData, isEn: boolean, currentFilingYear: string) {
  const cd = data.caseDetails;
  const primaryComplainant = data.complainants[0] || {
    name: '',
    relationType: 'W/O',
    parentName: '',
    village: '',
    po: '',
    ps: '',
    pinCode: '',
    district: '',
    state: '',
    presentAddress: '',
    address: '',
    phone: '',
    email: '',
  };
  const primaryOp = data.oppositeParties[0] || {
    name: '',
    through: '',
    address: '',
  };

  const commissionRaw = (cd.commissionName || '').trim();
  const levelMatch = commissionRaw.match(
    /^\s*(district|state|national)\s+consumer\s+dispute[s]?\s+redressal\s+commission\s*$/i
  );
  const commissionLevel = levelMatch
    ? levelMatch[1].toUpperCase()
    : commissionRaw
    ? ''
    : 'DISTRICT';

  const commissionPlace = (
    cd.commissionPlace ||
    cd.commissionDistrict ||
    primaryComplainant.district ||
    ''
  ).toUpperCase();

  const yearShort = currentFilingYear.length === 4 ? currentFilingYear.slice(2) : currentFilingYear;

  const complainantNames = data.complainants
    .map((c) => c.name?.trim())
    .filter(Boolean)
    .join(', ');

  const relationDisplay = primaryComplainant.parentName?.trim()
    ? `${primaryComplainant.relationType || (isEn ? 'S/o, D/o, W/o' : 'पुत्र/पुत्री/पत्नी')} ${primaryComplainant.parentName.trim()}`
    : '';

  const complainantAddress = buildComplainantFullAddress(primaryComplainant, isEn);

  const opNames = primaryOp.name?.trim()
    ? `${primaryOp.name.trim()}${opSuffix(data.oppositeParties, isEn)}`
    : '';
  const opAddress = primaryOp.address?.trim()
    ? `${primaryOp.through ? `${isEn ? 'Through' : 'द्वारा'} ${primaryOp.through}, ` : ''}${primaryOp.address.trim()}`
    : '';

  const advocateContact = [cd.advocatePhone?.trim(), cd.advocateEmail?.trim()].filter(Boolean).join(' / ');

  const witnessDate = parseLegalDateParts(data.verificationDate || data.affidavitDate, isEn);
  const witnessPlace = data.verificationPlace?.trim() || primaryComplainant.district?.trim() || '';

  const clauses = isEn
    ? [
        'To appear, act, plead, and represent me/us before the Hon\'ble Commission in the above matter and in all miscellaneous, interlocutory, or execution proceedings arising therefrom.',
        'To draft, sign, verify, present, file, and amend complaints, written versions, replies, rejoinders, affidavits, applications, memoranda of appeal/revision, and other necessary pleadings or documents.',
        'To file and take back original documents, certified copies, and records, and to inspect the judicial records of the case.',
        'To compromise, compound, settle, or withdraw the matter, or refer the dispute to Mediation / Lok Adalat, only upon my/our express written instructions and consent.',
        'To deposit and receive monies, costs, compensation, or refunds awarded by the Hon\'ble Commission on my/our behalf upon specific written authorization, and to issue valid receipts therefor.',
        'To appoint or instruct any other Advocate to appear and plead on my/our behalf during hearings when necessary, and generally to do all other lawful acts necessary for the proper conduct of the case.',
      ]
    : [
        'उक्त मामले में तथा उससे उत्पन्न समस्त प्रकीर्ण, अंतरिम अथवा निष्पादन (Execution) कार्यवाहियों में माननीय आयोग के समक्ष मेरी/हमारी ओर से उपस्थित होने, कार्य करने, पैरवी करने तथा प्रतिनिधित्व करने के लिए।',
        'परिवाद, लिखित कथन, उत्तर, प्रत्युत्तर, शपथ पत्र, आवेदन पत्र, अपील/पुनरीक्षण ज्ञापन तथा अन्य आवश्यक अभिवचन अथवा दस्तावेज तैयार करने, हस्ताक्षर करने, सत्यापित करने, प्रस्तुत करने, दाखिल करने एवं संशोधित करने के लिए।',
        'मूल दस्तावेज, प्रमाणित प्रतियां एवं अभिलेख दाखिल करने व वापस प्राप्त करने तथा मामले के न्यायिक अभिलेखों का निरीक्षण करने के लिए।',
        'केवल मेरे/हमारी स्पष्ट लिखित सहमति एवं निर्देशों के आधार पर मामले में समझौता, सुलह, निपटारा करने अथवा परिवाद वापस लेने या विवाद को मध्यस्थता (Mediation) / लोक अदालत को संदर्भित करने के लिए।',
        'मेरी/हमारी ओर से माननीय आयोग द्वारा अधिनिर्णीत धनराशि, वाद-व्यय, क्षतिपूर्ति अथवा धनवापसी को विशिष्ट लिखित प्राधिकार के अधीन जमा करने व प्राप्त करने तथा उसकी वैध रसीद जारी करने के लिए।',
        'आवश्यक होने पर सुनवाई के दौरान मेरी/हमारी ओर से उपस्थित होने व पैरवी करने हेतु किसी अन्य अधिवक्ता को नियुक्त करने या निर्देश देने तथा मामले के समुचित संचालन हेतु अन्य सभी वैध कार्य करने के लिए।',
      ];

  return {
    commissionLevel,
    customCommissionName: commissionLevel ? '' : commissionRaw,
    commissionPlace,
    complaintNo: cd.complaintNo?.trim() || '',
    yearShort,
    currentFilingYear,
    complainantNames,
    relationDisplay,
    complainantAddress,
    opNames,
    opAddress,
    advocateName: cd.advocateName?.trim() || '',
    advocateEnrolmentNo: cd.advocateEnrolmentNo?.trim() || '',
    advocateContact,
    advocateAddress: cd.advocateAddress?.trim() || '',
    witnessDay: witnessDate.day,
    witnessMonth: witnessDate.month,
    witnessYearShort: witnessDate.shortYear,
    witnessPlace,
    clauses,
    clientCapacity: isEn ? 'Complainant' : 'परिवादी',
  };
}
