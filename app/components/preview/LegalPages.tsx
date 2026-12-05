'use client';

import React from 'react';
import { ComplaintFormData } from '../../types/complaint';
import {
  CATEGORY_LABELS_HI,
  NumberingMode,
  formatRelation,
  getDocumentPlan,
  getLimitationDelayText,
  getResolvedAffidavit,
  getResolvedAmounts,
  getResolvedPrayer,
  getResolvedWitnesses,
  getVakalatnamaData,
  opSuffix,
  parseLegalDateParts,
  toRoman,
} from '../../lib/documentHelpers';

export interface LegalPagesProps {
  data: ComplaintFormData;
  pageFilter?: number | string | null; // null means show all pages, 'index' means only index
  numberingMode?: NumberingMode;
}

export const LegalPages: React.FC<LegalPagesProps> = ({
  data,
  pageFilter,
  numberingMode = 'proforma1',
}) => {
  const cd = data.caseDetails;
  const plan = getDocumentPlan(data, numberingMode);
  const {
    isEn,
    isConsecutive,
    offset,
    validAnnexures,
    paraCount,
    sheet1Facts,
    overflowFacts,
    verificationOnSheet2,
    petitionStartPage,
    affidavitPage,
    hasAdvocate,
    advocatePage,
    totalPages,
    indexRows,
    currentFilingYear,
  } = plan;

  const {
    considerationDisplay,
    considerationWordsDisplay,
    claimedDisplay,
    claimedWordsDisplay,
    compDisplay,
    compWordsDisplay,
    valueOfGoodsWordsDisplay,
    litigationWordsDisplay,
  } = getResolvedAmounts(cd);

  const resolvedPrayer = getResolvedPrayer(data, isEn);
  const resolvedAffidavit = getResolvedAffidavit(data, isEn, paraCount);
  const resolvedWitnesses = getResolvedWitnesses(data, isEn);
  const vk = getVakalatnamaData(data, isEn, currentFilingYear);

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

  // Helper to format blank or value
  const fill = (val?: string, blankCount = 20) => {
    if (val && val.trim().length > 0) {
      return <span className="font-semibold underline text-black">{val}</span>;
    }
    return <span>{'_'.repeat(blankCount)}</span>;
  };

  const verDate = parseLegalDateParts(data.verificationDate, isEn);
  const affDate = parseLegalDateParts(data.affidavitDate, isEn);
  const limitationDelayText = getLimitationDelayText(cd, isEn);

  return (
    <div className="flex flex-col items-center">
      {/* ================= PAGE 0: INDEX PAGE ================= */}
      {(!pageFilter || pageFilter === 'index' || pageFilter === 0) && (
        <div className="legal-a4-sheet" id="legal-page-index">
          <div className="text-center font-bold tracking-wide text-[13pt] uppercase mb-1">
            {cd.commissionName
              ? cd.commissionName
              : isEn
              ? 'DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION'
              : 'जिला उपभोक्ता विवाद प्रतितोष आयोग'}
          </div>
          <div className="text-center text-[12pt] font-semibold mb-3">
            {cd.commissionPlace ? `${cd.commissionPlace}` : '________________________'}
          </div>

          <div className="text-center font-bold text-[11.5pt] mb-3">
            {isEn ? (
              <>CONSUMER COMPLAINT NO. {cd.complaintNo ? <span className="underline font-bold">{cd.complaintNo}</span> : '................................'} OF {currentFilingYear}</>
            ) : (
              <>उपभोक्ता परिवाद वाद संख्या: {cd.complaintNo ? <span className="underline font-bold">{cd.complaintNo}</span> : '................................'} वर्ष {currentFilingYear}</>
            )}
          </div>

          {/* Cause Title / Memo */}
          <div className="border-t border-b border-black py-2 mb-3 text-[11pt]">
            <div className="text-center text-[10.5pt] font-bold uppercase tracking-wider mb-1.5">
              {isEn ? 'IN THE MATTER OF:' : 'मामले में (IN THE MATTER OF):'}
            </div>
            <div className="flex justify-between items-baseline">
              <div className="font-semibold">
                {primaryComplainant.name || '________________________'}
                {data.complainants.length > 1 ? (isEn ? ` & ${data.complainants.length - 1} Others` : ` एवं ${data.complainants.length - 1} अन्य`) : ''}
              </div>
              <div className="font-bold whitespace-nowrap">{isEn ? '... COMPLAINANT(S)' : '... परिवादी'}</div>
            </div>
            <div className="text-center font-bold text-[10.5pt] my-1">
              {isEn ? 'VERSUS' : 'बनाम (VERSUS)'}
            </div>
            <div className="flex justify-between items-baseline">
              <div className="font-semibold">
                {primaryOp.name || '________________________'}{opSuffix(data.oppositeParties, isEn)}
              </div>
              <div className="font-bold whitespace-nowrap">{isEn ? '... OPPOSITE PARTY/PARTIES' : '... विपक्षीगण'}</div>
            </div>
          </div>

          <div className="text-center font-bold text-[13pt] uppercase underline tracking-wider my-3">
            {isEn ? 'INDEX' : 'अनुक्रमणिका (INDEX)'}
          </div>

          {/* Index Table */}
          <table className="legal-table w-full">
            <thead>
              <tr className="bg-slate-50 font-bold">
                <th className="w-14 text-center border border-black py-1.5 text-[10.5pt]">
                  {isEn ? 'Sl. No.' : 'क्र. सं.'}
                </th>
                <th className="text-center border border-black py-1.5 text-[10.5pt]">
                  {isEn ? 'Particulars of Documents' : 'प्रपत्रों / दस्तावेजों का विवरण'}
                </th>
                <th className="w-28 text-center border border-black py-1.5 text-[10.5pt]">
                  {isEn ? 'Page No.' : 'पृष्ठ सं.'}
                </th>
              </tr>
            </thead>
            <tbody>
              {indexRows.map((row) => (
                <tr key={row.sNo}>
                  <td className="w-14 text-center font-semibold text-[10.5pt] border border-black py-1">{row.sNo}.</td>
                  <td className="text-[10.5pt] leading-tight border border-black px-2 py-1">
                    <div className="font-semibold">{row.title}</div>
                    {row.description && (
                      <div className="text-[9pt] text-slate-700 font-normal mt-0.5">{row.description}</div>
                    )}
                  </td>
                  <td className="w-28 text-center font-bold text-[10.5pt] border border-black py-1 whitespace-nowrap">{row.pageStr}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Signatures & Verification */}
          <div className="mt-8 flex justify-between items-end text-[11pt]">
            <div className="space-y-1">
              <div>{isEn ? 'Place: ' : 'स्थान: '}{fill(data.verificationPlace || primaryComplainant.district, 20)}</div>
              <div>{isEn ? 'Date: ' : 'दिनांक: '}{fill(data.verificationDate, 15)}</div>
            </div>

            <div className="text-center space-y-1">
              <div className="font-mono text-slate-600 mb-1">...................................................</div>
              <div>({fill(primaryComplainant.name, 25)})</div>
              {hasAdvocate ? (
                <>
                  <div className="font-semibold text-[10.5pt]">{isEn ? 'Through Counsel' : 'द्वारा अधिवक्ता'}</div>
                  <div className="font-bold text-[11pt] mt-1">{fill(cd.advocateName, 25)}</div>
                  <div className="font-bold text-[10.5pt]">{isEn ? 'Advocate' : 'अधिवक्ता'}</div>
                </>
              ) : (
                <div className="font-bold text-[10.5pt] mt-1">{isEn ? 'Complainant in Person' : 'परिवादी (व्यक्तिगत रूप से)'}</div>
              )}
            </div>
          </div>

          <div className="text-right text-[10pt] text-slate-500 mt-6">
            {isConsecutive ? (isEn ? `Page 1 of ${totalPages}` : `पृष्ठ 1 / ${totalPages}`) : (isEn ? 'Index Page' : 'अनुक्रमणिका पृष्ठ')}
          </div>
        </div>
      )}

      {/* ================= PAGE 1 ================= */}
      {(!pageFilter || pageFilter === 1) && (
        <div className="legal-a4-sheet" id="legal-page-1">
          <div className="text-center font-bold tracking-wide text-[13pt] uppercase mb-1">
            {cd.commissionName
              ? cd.commissionName
              : isEn
              ? 'DISTRICT CONSUMER DISPUTE REDRESSAL COMMISSION'
              : 'जिला उपभोक्ता विवाद प्रतितोष आयोग'}
          </div>
          <div className="text-center text-[12pt] font-semibold mb-3">
            {cd.commissionPlace ? `${cd.commissionPlace}` : '________________________'}
          </div>

          <div className="text-center font-bold text-[12pt] uppercase underline tracking-wider mb-5">
            {isEn ? 'PROFORMA FOR FILING CONSUMER COMPLAINT' : 'उपभोक्ता परिवाद दाखिल करने हेतु प्रपत्र (PROFORMA)'}
          </div>

          <table className="legal-table">
            <tbody>
              <tr>
                <td className="w-1/2 font-bold align-top">
                  {isEn ? 'CONSUMER COMPLAINT No.' : 'उपभोक्ता परिवाद संख्या:'}
                </td>
                <td className="w-1/2 align-top font-bold">
                  {cd.complaintNo ? (
                    <span className="underline font-bold">{cd.complaintNo}</span>
                  ) : (
                    '................................'
                  )}{' '}
                  {isEn ? `OF ${currentFilingYear}` : `वर्ष ${currentFilingYear}`}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Name and address of the complainant with telephone number(s) and e-mail.'
                    : 'परिवादी का नाम एवं पूर्ण पता, दूरभाष / मोबाइल नंबर एवं ई-मेल पता सहित।'}
                </td>
                <td className="w-1/2">
                  <div className="font-semibold">{primaryComplainant.name || '—'}</div>
                  <div className="text-[10pt] leading-tight mt-1">
                    {primaryComplainant.address ||
                      `${primaryComplainant.village ? (isEn ? 'Vill: ' : 'ग्राम: ') + primaryComplainant.village + ', ' : ''}${primaryComplainant.district ? primaryComplainant.district : ''}`}
                  </div>
                  {(primaryComplainant.phone || primaryComplainant.email) && (
                    <div className="text-[10pt] mt-1 text-slate-800">
                      {primaryComplainant.phone && <span>{isEn ? 'Mob: ' : 'मो.: '}{primaryComplainant.phone} </span>}
                      {primaryComplainant.email && <span>{isEn ? 'Email: ' : 'ईमेल: '}{primaryComplainant.email}</span>}
                    </div>
                  )}
                  {data.complainants.length > 1 && (
                    <div className="text-[9pt] italic mt-1 text-slate-600">
                      {isEn ? `(+ ${data.complainants.length - 1} more Complainant(s))` : `(+ ${data.complainants.length - 1} अन्य परिवादी)`}
                    </div>
                  )}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn ? 'Total Consideration paid' : 'कुल प्रतिफल राशि (Total Consideration Paid)'}
                </td>
                <td className="w-1/2">
                  {considerationDisplay ? `${isEn ? 'Rs. ' : 'रु. '}${considerationDisplay}/-` : '—'}
                  {considerationWordsDisplay && (
                    <span className="block text-[10pt] italic">
                      ({isEn ? 'Rupees ' : 'अक्षरे '}{considerationWordsDisplay}{isEn ? ' only' : ' रुपये मात्र'})
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn ? 'Claimed Amount' : 'कुल दावा राशि (Claimed Amount)'}
                </td>
                <td className="w-1/2">
                  {claimedDisplay ? `${isEn ? 'Rs. ' : 'रु. '}${claimedDisplay}/-` : '—'}
                  {claimedWordsDisplay && (
                    <span className="block text-[10pt] italic">
                      ({isEn ? 'Rupees ' : 'अक्षरे '}{claimedWordsDisplay}{isEn ? ' only' : ' रुपये मात्र'})
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Nature of the consumer dispute involved (To indicate the category) Case Category (Whether Housing, Insurance, Medical etc.)'
                    : 'उपभोक्ता विवाद की प्रकृति / केस की श्रेणी (आवास, बीमा, चिकित्सा, बैंकिंग आदि)'}
                </td>
                <td className="w-1/2 font-semibold">
                  {isEn ? (cd.category || 'Insurance') : (CATEGORY_LABELS_HI[cd.category || ''] || cd.category || 'बीमा विवाद')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Project Name (relates to a housing category) (Indicate page no. where mentioned)'
                    : 'प्रोजेक्ट का नाम (यदि आवास विवाद से संबंधित हो) (पृष्ठ संख्या जहाँ उल्लेख है)'}
                </td>
                <td className="w-1/2">
                  {cd.hasHousingProject === 'Yes' || cd.category === 'Housing' || cd.projectName ? (
                    <span>
                      {cd.projectName || fill(undefined, 25)}
                      {cd.projectMentionPage && (
                        <span className="text-[10pt] text-slate-700 block">
                          ({isEn ? 'Page No: ' : 'पृष्ठ संख्या: '}{cd.projectMentionPage})
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-slate-600">{isEn ? 'N/A (Not Housing dispute)' : 'लागू नहीं (आवास विवाद नहीं)'}</span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'For Refund/Possession/ return of principal amount/interest. (relates to a housing category)'
                    : 'धन वापसी / कब्जा / मूलधन वापसी / ब्याज (आवास श्रेणी हेतु)'}
                </td>
                <td className="w-1/2">
                  {cd.hasHousingProject === 'Yes' || cd.category === 'Housing'
                    ? cd.refundOrPossession || fill(undefined, 25)
                    : (isEn ? 'N/A' : 'लागू नहीं (N/A)')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn ? 'Please specify section' : 'लागू कानूनी धारा निर्दिष्ट करें'}
                  <div className="font-normal text-[10.5pt] mt-1 space-y-0.5">
                    <div>{isEn ? 'Section 35(I) (a)' : 'धारा 35(1)(a)'}</div>
                    <div>{isEn ? 'Section 35(I) (b)' : 'धारा 35(1)(b)'}</div>
                    <div>{isEn ? 'Section 35(I) (c)' : 'धारा 35(1)(c)'}</div>
                  </div>
                </td>
                <td className="w-1/2 align-middle">
                  <div className="font-semibold">
                    {cd.section ||
                      (cd.sectionsList && cd.sectionsList.length > 0
                        ? cd.sectionsList.join(', ')
                        : (isEn ? 'Section 35(I) (a)' : 'धारा 35(1)(a)'))}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'If the consumer dispute relates to a housing or land development project, details of the pending Consumer Complaint(s), if any, in respect of the same project.'
                    : 'यदि उपभोक्ता विवाद आवास अथवा भूमि विकास परियोजना से संबंधित है, तो उसी प्रोजेक्ट के संबंध में लंबित अन्य परिवादों का विवरण (यदि कोई हो)।'}
                </td>
                <td className="w-1/2">
                  {cd.pendingHousingComplaints || (isEn ? 'N/A' : 'लागू नहीं (N/A)')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Details of any pending/disposed of Consumer Complaint, if any, involving identical question of law.'
                    : 'समान कानूनी प्रश्न वाले किसी अन्य लंबित / निस्तारित परिवाद का विवरण (यदि कोई हो)।'}
                </td>
                <td className="w-1/2">
                  {cd.pendingIdenticalLaw || (isEn ? 'None' : 'कोई नहीं (N/A)')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">{isEn ? 'Date of cause of action.' : 'वाद कारण उत्पन्न होने की तिथि।'}</td>
                <td className="w-1/2">{cd.dateOfCauseOfAction || '—'}</td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">{isEn ? 'State of cause of action.' : 'वाद कारण का राज्य (State)।'}</td>
                <td className="w-1/2">{cd.stateOfCauseOfAction || primaryComplainant.state || '—'}</td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">{isEn ? 'District of cause of action.' : 'वाद कारण का जिला (District)।'}</td>
                <td className="w-1/2">{cd.districtOfCauseOfAction || primaryComplainant.district || '—'}</td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Delay, if any, computing the period of limitation, from the date of cause of action.'
                    : 'वाद कारण की तिथि से परिसीमा अवधि (2 वर्ष) की गणना में विलंब (यदि कोई हो)।'}
                </td>
                <td className="w-1/2">
                  {limitationDelayText}
                </td>
              </tr>
            </tbody>
          </table>
          <div className="text-right text-[10pt] text-slate-500 mt-2">
            {isConsecutive ? (isEn ? `Page ${1 + offset} of ${totalPages}` : `पृष्ठ ${1 + offset} / ${totalPages}`) : (isEn ? `Page 1 of ${totalPages}` : `पृष्ठ 1 / ${totalPages}`)}
          </div>
        </div>
      )}

      {/* ================= PAGE 2 ================= */}
      {(!pageFilter || pageFilter === 2) && (
        <div className="legal-a4-sheet" id="legal-page-2">
          <table className="legal-table">
            <tbody>
              <tr>
                <td className="w-1/2 font-bold align-top">
                  {isEn ? 'CONSUMER COMPLAINT No.' : 'उपभोक्ता परिवाद संख्या:'}
                </td>
                <td className="w-1/2 align-top font-bold">
                  {cd.complaintNo ? (
                    <span className="underline font-bold">{cd.complaintNo}</span>
                  ) : (
                    '................................'
                  )}{' '}
                  {isEn ? `OF ${currentFilingYear}` : `वर्ष ${currentFilingYear}`}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'In case of any delay, whether any application for condonation of delay in filing the Consumer Complaint is filed, is attached, with Notarised affidavit.'
                    : 'विलंब की स्थिति में, क्या परिवाद दाखिल करने में हुए विलंब की माफी हेतु नोटरीकृत शपथ पत्र सहित आवेदन संलग्न है?'}
                </td>
                <td className="w-1/2">
                  {cd.condonationApplicationAttached === 'Yes'
                    ? (isEn ? 'Yes (Attached with Notarised affidavit)' : 'हाँ (नोटरीकृत शपथ पत्र सहित संलग्न है)')
                    : cd.condonationApplicationAttached === 'No'
                    ? (isEn ? 'No' : 'नहीं')
                    : (isEn ? 'N/A' : 'लागू नहीं (N/A)')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Whether the documents filed are attested true copies?'
                    : 'क्या प्रस्तुत किए गए दस्तावेज सत्यापित सत्य प्रतिलिपि (Attested True Copies) हैं?'}
                </td>
                <td className="w-1/2 font-semibold">
                  {cd.documentsAttestedTrueCopies === 'No' ? (isEn ? 'No' : 'नहीं') : (isEn ? 'Yes' : 'हाँ')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Whether English translations of all the documents in vernacular, are filed?'
                    : 'क्या प्रादेशिक भाषा के सभी दस्तावेजों का अनुवाद संलग्न किया गया है?'}
                </td>
                <td className="w-1/2">
                  {cd.englishTranslationsFiled === 'Yes' ? (isEn ? 'Yes' : 'हाँ') : (isEn ? 'N/A' : 'लागू नहीं (N/A)')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Telephone Number (s) (Landline as well as Mobile) and e-mail address, are filed?'
                    : 'क्या दूरभाष नंबर (लैंडलाइन अथवा मोबाइल) एवं ई-मेल पता दर्ज किया गया है?'}
                </td>
                <td className="w-1/2 font-semibold">
                  {cd.phoneEmailFiled === 'No' ? (isEn ? 'No' : 'नहीं') : (isEn ? 'Yes' : 'हाँ')}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 font-bold">
                  {isEn
                    ? 'Name, address, telephone Nos. (Landline as well as Mobile) and e-mail address of the Advocate for the Complainant.'
                    : 'परिवादी के अधिवक्ता का नाम, पता, दूरभाष / मोबाइल नंबर एवं ई-मेल पता।'}
                </td>
                <td className="w-1/2">
                  {!hasAdvocate ? (
                    <div className="font-semibold text-slate-800">
                      {isEn ? 'N/A (Filed in Person — No Advocate engaged)' : 'लागू नहीं (व्यक्तिगत रूप से परिवादी द्वारा दायर — बिना अधिवक्ता)'}
                    </div>
                  ) : (
                    <>
                      <div className="font-semibold">{cd.advocateName || fill(undefined, 25)}</div>
                      {cd.advocateEnrolmentNo && (
                        <div className="text-[10pt] mt-0.5">{isEn ? 'Enrolment No.: ' : 'नामांकन सं.: '}{cd.advocateEnrolmentNo}</div>
                      )}
                      <div className="text-[10pt] mt-1">{cd.advocateAddress || (isEn ? 'Advocate, District Court' : 'अधिवक्ता, जिला न्यायालय')}</div>
                      {(cd.advocatePhone || cd.advocateEmail) && (
                        <div className="text-[10pt] mt-1">
                          {cd.advocatePhone && <div>{isEn ? 'Mob: ' : 'मो.: '}{cd.advocatePhone}</div>}
                          {cd.advocateEmail && <div>{isEn ? 'Email: ' : 'ईमेल: '}{cd.advocateEmail}</div>}
                        </div>
                      )}
                    </>
                  )}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-14 text-center">
            <span className="font-bold underline text-[12pt] uppercase tracking-wider">
              {isEn ? 'VERIFICATION' : 'सत्यापन (VERIFICATION)'}
            </span>
          </div>

          <div className="mt-8 text-justify leading-relaxed text-[12.5pt]">
            {hasAdvocate && cd.advocateName?.trim() ? (
              isEn ? (
                <>
                  I, {fill(cd.advocateName.trim(), 35)}, Counsel for the Complainant, above mentioned, do hereby verify that the information provided herein above is true and complete in all respects and nothing material has been concealed therefrom.
                </>
              ) : (
                <>
                  मैं, {fill(cd.advocateName.trim(), 35)}, परिवादी के अधिवक्ता, सत्यनिष्ठापूर्वक सत्यापित करता/करती हूँ कि उपरोक्त प्रपत्र में दी गई समस्त जानकारी मेरे निजी ज्ञान एवं विश्वास के अनुसार सभी प्रकार से सत्य व पूर्ण है तथा इसमें कोई भी सारवान तथ्य छिपाया नहीं गया है।
                </>
              )
            ) : isEn ? (
              <>
                I, {fill(primaryComplainant.name, 35)}, the Complainant/Counsel/Authorised Representative, above mentioned, do hereby verify that the information provided herein above is true and complete in all respects and nothing material has been concealed therefrom.
              </>
            ) : (
              <>
                मैं, {fill(primaryComplainant.name, 35)}, उपरोक्त नामित परिवादी / अधिवक्ता / अधिकृत प्रतिनिधि, सत्यनिष्ठापूर्वक सत्यापित करता/करती हूँ कि उपरोक्त प्रपत्र में दी गई समस्त जानकारी मेरे निजी ज्ञान एवं विश्वास के अनुसार सभी प्रकार से सत्य व पूर्ण है तथा इसमें कोई भी सारवान तथ्य छिपाया नहीं गया है।
              </>
            )}
          </div>

          <div className="mt-24 text-right">
            <div className="inline-block text-center mr-4">
              <div className="font-mono text-slate-600 mb-1">......................................................</div>
              {hasAdvocate && cd.advocateName?.trim() ? (
                <>
                  <div className="font-semibold text-[11.5pt]">{cd.advocateName.trim()}</div>
                  <div className="font-semibold text-[11.5pt]">
                    {isEn ? 'Signature of Counsel for the Complainant' : 'हस्ताक्षर अधिवक्ता (परिवादी की ओर से)'}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-semibold text-[11.5pt]">{isEn ? 'Signature of the Complainant/' : 'हस्ताक्षर परिवादी /'}</div>
                  <div className="font-semibold text-[11.5pt]">{isEn ? 'Counsel / Authorised Representative' : 'अधिवक्ता / अधिकृत प्रतिनिधि'}</div>
                </>
              )}
            </div>
          </div>
          <div className="text-right text-[10pt] text-slate-500 mt-20">
            {isConsecutive ? (isEn ? `Page ${2 + offset} of ${totalPages}` : `पृष्ठ ${2 + offset} / ${totalPages}`) : (isEn ? `Page 2 of ${totalPages}` : `पृष्ठ 2 / ${totalPages}`)}
          </div>
        </div>
      )}

      {/* ================= PAGE 3 ================= */}
      {(!pageFilter || pageFilter === 3) && (
        <div className="legal-a4-sheet" id="legal-page-3">
          <div className="text-[12pt]">{isEn ? 'Before,' : 'समक्ष,'}</div>
          <div className="pl-14 mt-4 text-[12.5pt] leading-snug">
            <div>{isEn ? 'The Court of learned President & Members,' : 'माननीय अध्यक्ष एवं सदस्यगण का न्यायालय,'}</div>
            <div>
              {cd.commissionName
                ? cd.commissionName
                : isEn
                ? 'District Consumer Dispute Redressal Commission'
                : 'जिला उपभोक्ता विवाद प्रतितोष आयोग'},
            </div>
            <div>{cd.commissionPlace ? `${cd.commissionPlace}.` : '________________________.'}</div>
          </div>

          <div className="text-center font-bold text-[12pt] mt-6">
            {isEn
              ? <>Complaint Case No. -: {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '...........'} / {currentFilingYear}</>
              : <>उपभोक्ता परिवाद वाद संख्या: {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '...........'} / {currentFilingYear}</>}
          </div>

          <div className="mt-6 flex justify-between items-baseline text-[12pt]">
            <div className="border-b border-black flex-1 mr-2 font-semibold">
              {primaryComplainant.name || '_______________________________________________'}
              {data.complainants.length > 1 ? (isEn ? ` & ${data.complainants.length - 1} Others` : ` एवं ${data.complainants.length - 1} अन्य`) : ''}
            </div>
            <div className="font-bold whitespace-nowrap">{isEn ? '...........................Complainant.' : '...........................परिवादी'}</div>
          </div>

          <div className="text-center font-bold text-[12pt] my-3">{isEn ? 'V/s' : 'बनाम'}</div>

          <div className="flex justify-between items-baseline text-[12pt]">
            <div className="border-b border-black flex-1 mr-2 font-semibold">
              {primaryOp.name || '_______________________________________________'}
              {opSuffix(data.oppositeParties, isEn)}
            </div>
            <div className="font-bold whitespace-nowrap">{isEn ? '...............O.Ps.' : '...............विपक्षीगण'}</div>
          </div>

          <div className="mt-8 text-center font-bold underline text-[12pt]">
            {isEn ? 'Date of Events' : 'घटनाओं एवं महत्वपूर्ण तिथियों का विवरण (List of Dates & Events)'}
          </div>

          <table className="legal-table mt-4">
            <thead>
              <tr className="bg-slate-50 font-bold">
                <th className="w-14 text-center">{isEn ? 'S.No.' : 'क्र.सं.'}</th>
                <th className="text-left">{isEn ? 'Particulars / Description of Event' : 'घटना का विवरण'}</th>
                <th className="w-36 text-center">{isEn ? 'Date' : 'दिनांक'}</th>
              </tr>
            </thead>
            <tbody>
              {data.events.map((evt, idx) => (
                <tr key={idx}>
                  <td className="w-14 text-center font-bold">{idx + 1}.</td>
                  <td className="font-normal">{evt.description || fill(undefined, 30)}</td>
                  <td className="w-36 font-semibold text-center">{evt.date || fill(undefined, 10)}</td>
                </tr>
              ))}
              {data.events.length === 0 && (
                <>
                  <tr>
                    <td className="w-14 text-center">1.</td>
                    <td>{isEn ? 'Event description / Commencement date' : 'घटना का विवरण / आरंभ तिथि'}</td>
                    <td className="w-36"></td>
                  </tr>
                  <tr>
                    <td className="w-14 text-center">2.</td>
                    <td>{isEn ? 'Date on which grievance / cause of action arose' : 'विवाद / वाद कारण उत्पन्न होने की तिथि'}</td>
                    <td className="w-36"></td>
                  </tr>
                  <tr>
                    <td className="w-14 text-center">3.</td>
                    <td>{isEn ? 'Legal notice / communication date' : 'कानूनी नोटिस / पत्राचार की तिथि'}</td>
                    <td className="w-36"></td>
                  </tr>
                </>
              )}
            </tbody>
          </table>

          <div className="mt-24 text-right">
            <div className="inline-block text-center mr-4">
              <div className="font-mono text-slate-600 mb-1">.................................</div>
              <div className="font-bold text-[12pt]">
                {hasAdvocate
                  ? (isEn ? 'Signature of Advocate' : 'हस्ताक्षर अधिवक्ता')
                  : (isEn ? 'Signature of Complainant' : 'हस्ताक्षर परिवादी')}
              </div>
            </div>
          </div>
          <div className="text-right text-[10pt] text-slate-500 mt-20">
            {isConsecutive ? (isEn ? `Page ${3 + offset} of ${totalPages}` : `पृष्ठ ${3 + offset} / ${totalPages}`) : (isEn ? `Page 3 of ${totalPages}` : `पृष्ठ 3 / ${totalPages}`)}
          </div>
        </div>
      )}

      {/* ================= PAGE 4 ================= */}
      {(!pageFilter || pageFilter === 4) && (
        <div className="legal-a4-sheet" id="legal-page-4">
          <div className="text-[12pt]">{isEn ? 'In,' : 'समक्ष,'}</div>
          <div className="pl-14 mt-4 text-[12.5pt] leading-snug">
            <div>{isEn ? 'The Court of learned President & Member,' : 'माननीय अध्यक्ष एवं सदस्यगण का न्यायालय,'}</div>
            <div>
              {cd.commissionName
                ? cd.commissionName
                : isEn
                ? 'District Consumer Dispute Redressal Commission'
                : 'जिला उपभोक्ता विवाद प्रतितोष आयोग'},
            </div>
            <div>{cd.commissionPlace ? `${cd.commissionPlace}.` : '________________________.'}</div>
          </div>

          <div className="text-center font-bold text-[12pt] mt-6">
            {isEn
              ? <>Complaint Case No.:- {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '...........'} / {currentFilingYear}</>
              : <>उपभोक्ता परिवाद वाद संख्या: {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '...........'} / {currentFilingYear}</>}
          </div>

          <div className="text-center font-bold underline text-[12.5pt] uppercase mt-6 mb-8">
            {isEn ? 'Memo of Parties' : 'पक्षकारों का ज्ञापन (MEMO OF PARTIES)'}
          </div>

          {/* Complainants list */}
          <div className="space-y-4">
            {data.complainants.map((c, i) => (
              <div key={i} className="text-[12pt] leading-relaxed">
                {isEn ? (
                  <>
                    <div>
                      {fill(c.name, 35)}, {c.relationType || 'W/O'}- {fill(c.parentName, 25)},
                    </div>
                    <div className="mt-1">
                      Resident of Village- {fill(c.village, 20)}, P.O.- {fill(c.po, 10)}, P.S.- {fill(c.ps, 10)}
                    </div>
                    <div className="mt-1">
                      Pin Code {fill(c.pinCode, 10)} at present {fill(c.presentAddress || c.village, 25)}
                    </div>
                    <div className="mt-1">
                      P.O.- {fill(c.po, 10)}, P.S.- {fill(c.ps, 10)}, District – {fill(c.district, 20)}{c.state ? `, ${c.state}` : ''}
                    </div>
                    <div className="text-right font-bold text-[12pt] mt-2">
                      .......................... Complainant{data.complainants.length > 1 ? ` No. ${i + 1}` : ''}
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      {fill(c.name, 35)}, {formatRelation(c.relationType, false)}- {fill(c.parentName, 25)},
                    </div>
                    <div className="mt-1">
                      निवासी ग्राम/मोहल्ला- {fill(c.village, 20)}, डाकघर- {fill(c.po, 10)}, थाना- {fill(c.ps, 10)}
                    </div>
                    <div className="mt-1">
                      पिन कोड {fill(c.pinCode, 10)}, वर्तमान पता- {fill(c.presentAddress || c.village, 25)}
                    </div>
                    <div className="mt-1">
                      डाकघर- {fill(c.po, 10)}, थाना- {fill(c.ps, 10)}, जिला – {fill(c.district, 20)}{c.state ? `, ${c.state}` : ''}
                    </div>
                    <div className="text-right font-bold text-[12pt] mt-2">
                      .......................... परिवादी{data.complainants.length > 1 ? ` संख्या ${i + 1}` : ''}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="text-center font-bold text-[12pt] my-6">
            {isEn ? 'VERSUS' : 'बनाम (VERSUS)'}
          </div>

          {/* Opposite parties list */}
          <div className="space-y-6">
            {data.oppositeParties.map((op, i) => (
              <div key={i} className="text-[12pt] leading-relaxed">
                <div className="font-semibold">
                  ({toRoman(i + 1)}) {fill(op.name, 40)}
                </div>
                <div className="mt-1 pl-6">
                  {isEn ? 'through its ' : 'द्वारा इसके '}{fill(op.through || (isEn ? 'Authorized Signatory' : 'शाखा प्रबंधक / अधिकृत हस्ताक्षरकर्ता'), 25)}{isEn ? ', situated at' : ', स्थित-'}
                </div>
                <div className="mt-1 pl-6 font-semibold">
                  {fill(op.address, 40)}
                </div>
              </div>
            ))}
            <div className="text-right font-bold text-[12pt] mt-4">
              {isEn ? '.......................... O.Ps' : '.......................... विपक्षीगण (O.Ps)'}
            </div>
          </div>
          <div className="text-right text-[10pt] text-slate-500 mt-28">
            {isConsecutive ? (isEn ? `Page ${4 + offset} of ${totalPages}` : `पृष्ठ ${4 + offset} / ${totalPages}`) : (isEn ? `Page 4 of ${totalPages}` : `पृष्ठ 4 / ${totalPages}`)}
          </div>
        </div>
      )}

      {/* ================= CONSUMER COMPLAINT PETITION: SHEET 1 (FLEXIBLE A4) ================= */}
      {(!pageFilter ||
        pageFilter === 'petition' ||
        pageFilter === petitionStartPage ||
        pageFilter === 5) && (
        <div className="legal-a4-sheet flex flex-col justify-between" id={`legal-page-${petitionStartPage}`}>
          <div>
            {/* 1. Court Heading & Commission Details */}
            <div className="text-center font-bold text-[12pt] leading-snug">
              <div>{isEn ? 'IN THE COURT OF THE LEARNED PRESIDENT AND MEMBER,' : 'समक्ष माननीय अध्यक्ष एवं सदस्यगण का न्यायालय,'}</div>
              <div>
                {cd.commissionName
                  ? cd.commissionName
                  : isEn
                  ? 'DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION'
                  : 'जिला उपभोक्ता विवाद प्रतितोष आयोग'}, {cd.commissionPlace || '________________________'}
              </div>
            </div>

            <div className="text-center font-bold text-[11pt] mt-2.5">
              {isEn
                ? <>Consumer Complaint Case No. {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '____________'} of {currentFilingYear}</>
                : <>उपभोक्ता परिवाद वाद संख्या: {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '____________'} वर्ष {currentFilingYear}</>}
            </div>

            <div className="text-center font-bold underline text-[11.5pt] mt-2">
              {isEn
                ? 'Complaint under Section 35 of the Consumer Protection Act, 2019'
                : 'उपभोक्ता संरक्षण अधिनियम, 2019 की धारा 35 के अंतर्गत परिवाद पत्र'}
            </div>

            {/* Complainant Header */}
            <div className="mt-3.5 text-[11pt] leading-relaxed text-justify">
              {isEn ? (
                <>
                  {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, true)} {fill(primaryComplainant.parentName, 20)}, Permanent resident of Village - {fill(primaryComplainant.village, 20)}, P.O. - {fill(primaryComplainant.po, 10)}, P.S. - {fill(primaryComplainant.ps, 10)}, District - {fill(primaryComplainant.district, 20)}; at present residing at {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, P.O. - {fill(primaryComplainant.po, 10)}, P.S. - {fill(primaryComplainant.ps, 10)}, District - {fill(primaryComplainant.district, 20)}.
                </>
              ) : (
                <>
                  {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, false)} {fill(primaryComplainant.parentName, 20)}, स्थायी निवासी ग्राम/मोहल्ला - {fill(primaryComplainant.village, 20)}, डाकघर - {fill(primaryComplainant.po, 10)}, थाना - {fill(primaryComplainant.ps, 10)}, जिला - {fill(primaryComplainant.district, 20)}; वर्तमान पता - {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, डाकघर - {fill(primaryComplainant.po, 10)}, थाना - {fill(primaryComplainant.ps, 10)}, जिला - {fill(primaryComplainant.district, 20)}।
                </>
              )}
            </div>
            <div className="text-right font-bold text-[11pt] mt-0.5">{isEn ? '...........Complainant' : '...........परिवादी'}</div>

            <div className="text-center font-bold text-[11.5pt] my-2">{isEn ? 'VERSUS' : 'बनाम (VERSUS)'}</div>

            <div className="space-y-2">
              {data.oppositeParties.map((op, idx) => (
                <div key={idx} className="text-[11pt] leading-relaxed">
                  <div className="font-bold">{idx + 1}. {fill(op.name, 40)}</div>
                  <div className="pl-4 mt-0.5">
                    {isEn ? 'Through its ' : 'द्वारा इसके '}{fill(op.through || (isEn ? 'Authorized Signatory' : 'शाखा प्रबंधक / अधिकृत हस्ताक्षरकर्ता'), 25)}{isEn ? ', Situated at ' : ', स्थित: '}{fill(op.address, 35)}
                  </div>
                  <div className="text-right font-bold text-[11pt] mt-0.5">
                    {isEn ? `.........Opposite Party No. ${idx + 1}` : `.........विपक्षी संख्या ${idx + 1}`}
                  </div>
                </div>
              ))}
            </div>

            {/* 2. Valuation & Assessment */}
            <div className="mt-3.5 text-[11pt] leading-relaxed">
              <div className="font-bold uppercase underline">
                {isEn
                  ? '1. CONSIDERATION AMOUNT PAID FOR THE PURPOSE OF ASSESSING COURT FEES:-'
                  : '1. न्यायालय फीस निर्धारण हेतु भुगतान की गई प्रतिफल राशि:-'}
              </div>
              <div className="mt-0.5">
                {isEn ? 'Rs. ' : 'रु. '}{fill(considerationDisplay, 12)}/- ({isEn ? 'Rupees ' : 'अक्षरे '}{fill(considerationWordsDisplay, 25)}{isEn ? ' only' : ' रुपये मात्र'})।
              </div>

              <div className="mt-2">
                <span className="font-bold">{isEn ? '2. Claimed Amount:-' : '2. कुल दावा राशि:-'}</span> {isEn ? 'Rs. ' : 'रु. '}{fill(claimedDisplay, 12)}/- ({isEn ? 'Rupees ' : 'अक्षरे '}{fill(claimedWordsDisplay, 25)}{isEn ? ' only' : ' रुपये मात्र'}), {isEn ? 'together with interest @ ' : 'ब्याज सहित @ '}{fill(cd.interestRate || '12', 4)}% {isEn ? 'per annum from the date of filing of this complaint, i.e., filing of complaint, till the date of actual payment.' : 'प्रति वर्ष परिवाद दाखिल करने की तिथि से वास्तविक भुगतान होने तक।'}
              </div>

              {(cd.valueOfGoods || cd.considerationAmount || cd.compensationAmount || cd.litigationAmount) && (
                <div className="mt-1 pl-4 space-y-0.5 text-[10.5pt]">
                  {cd.valueOfGoods && (
                    <div>
                      <span className="font-semibold">{isEn ? '(a) Value of Goods / Disputed Amount: ' : '(a) माल / सेवा का मूल्य / विवादित राशि: '}</span>
                      {isEn ? 'Rs. ' : 'रु. '}{cd.valueOfGoods}/- ({isEn ? 'Rupees ' : 'अक्षरे '}{valueOfGoodsWordsDisplay}{isEn ? ' only' : ' रुपये मात्र'})
                    </div>
                  )}
                  {(cd.considerationAmount || cd.compensationAmount) && (
                    <div>
                      <span className="font-semibold">{isEn ? '(b) Compensation Claimed: ' : '(b) क्षतिपूर्ति / प्रतिफल राशि: '}</span>
                      {isEn ? 'Rs. ' : 'रु. '}{compDisplay}/- ({isEn ? 'Rupees ' : 'अक्षरे '}{compWordsDisplay}{isEn ? ' only' : ' रुपये मात्र'})
                    </div>
                  )}
                  {cd.litigationAmount && (
                    <div>
                      <span className="font-semibold">{isEn ? '(c) Litigation Amount: ' : '(c) मुकदमेबाजी एवं कानूनी खर्च: '}</span>
                      {isEn ? 'Rs. ' : 'रु. '}{cd.litigationAmount}/- ({isEn ? 'Rupees ' : 'अक्षरे '}{litigationWordsDisplay}{isEn ? ' only' : ' रुपये मात्र'})
                    </div>
                  )}
                </div>
              )}

              <div className="mt-2">
                <span className="font-bold">{isEn ? '3. EVIDENCE & WITNESSES: -' : '3. साक्ष्य एवं गवाह: -'}</span> {isEn ? 'As stated below and as per the documents annexed herewith.' : 'यथा संलग्न दस्तावेजों एवं नीचे दिए गए विवरण के अनुसार।'}
              </div>

              {validAnnexures.length > 0 ? (
                <div className="mt-1.5 pl-4 space-y-0.5">
                  {validAnnexures.map((ann, idx) => (
                    <div key={idx}>
                      <span className="font-bold">{ann.annexureNo || (isEn ? `Annexure-${idx + 1}` : `संलग्नक-${idx + 1}`)}: </span>
                      {ann.title}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-1.5 pl-4 space-y-0.5 text-slate-700">
                  <div><span className="font-bold">Annexure-1: </span>{fill(undefined, 35)}</div>
                </div>
              )}
            </div>

            {/* 3. Witnesses in Favour of Complainant (Floats naturally directly below Evidence) */}
            <div className="mt-3.5 text-[11pt] petition-avoid-break">
              <div className="font-bold uppercase underline">
                {isEn ? 'WITNESSES IN FAVOUR OF THE COMPLAINANT:-' : 'परिवादी के पक्ष में गवाह (WITNESSES IN FAVOUR OF THE COMPLAINANT):-'}
              </div>
              <div className="mt-1 pl-4 space-y-0.5 font-semibold">
                {resolvedWitnesses.map((w, idx) => (
                  <div key={idx}>{idx + 1}. {w}</div>
                ))}
              </div>
            </div>

            {/* 4. Statement of Facts Heading */}
            <div className="mt-3.5 font-bold uppercase text-[11.5pt] leading-tight">
              {isEn ? (
                <>
                  <div>MOST RESPECTFULLY</div>
                  <div>SHOWETH:-</div>
                </>
              ) : (
                <>
                  <div>सादर निवेदन निम्नवत प्रस्तुत है</div>
                  <div>(MOST RESPECTFULLY SHOWETH):-</div>
                </>
              )}
            </div>

            {/* Sheet 1 Facts Paragraphs */}
            <div className="mt-2 space-y-2 text-[11pt] text-justify leading-relaxed">
              {sheet1Facts.map((p, idx) => (
                <div key={idx} className="indent-8">
                  {p}
                </div>
              ))}
            </div>
          </div>

          <div className="text-right text-[10pt] text-slate-500 mt-auto pt-3">
            {isEn ? `Page ${petitionStartPage} of ${totalPages}` : `पृष्ठ ${petitionStartPage} / ${totalPages}`}
          </div>
        </div>
      )}

      {/* ================= CONSUMER COMPLAINT PETITION: SHEET 2 (FLEXIBLE A4) ================= */}
      {(!pageFilter ||
        pageFilter === 'petition' ||
        pageFilter === (petitionStartPage + 1) ||
        pageFilter === 6) && (
        <div className="legal-a4-sheet flex flex-col justify-between" id={`legal-page-${petitionStartPage + 1}`}>
          <div>
            {/* Overflow facts if any */}
            {overflowFacts.length > 0 && (
              <div className="space-y-2 text-[11pt] text-justify leading-relaxed mb-3">
                {overflowFacts.map((p, idx) => (
                  <div key={idx} className="indent-8">
                    {p}
                  </div>
                ))}
              </div>
            )}

            {/* 5. Prayer / Relief Clause */}
            <div>
              <div className="text-center font-bold underline text-[12pt] uppercase mb-2">
                {isEn ? 'PRAYER' : 'प्रार्थना (PRAYER)'}
              </div>

              <div className="text-[11pt] text-justify leading-relaxed">
                {isEn
                  ? "It is, therefore, most respectfully prayed that this Hon'ble District Consumer Disputes Redressal Commission may graciously be pleased to:"
                  : "अतः माननीय जिला उपभोक्ता विवाद प्रतितोष आयोग से सादर सविनय प्रार्थना है कि न्यायहित में कृपापूर्वक निम्न आदेश पारित करने की कृपा की जाए:"}
              </div>

              {resolvedPrayer.isCustomText ? (
                <div className="mt-2 text-[11pt] text-justify leading-relaxed whitespace-pre-line">
                  {resolvedPrayer.customText}
                </div>
              ) : (
                <div className="mt-2 space-y-2 text-[11pt] text-justify leading-relaxed">
                  {resolvedPrayer.clauses.map((clauseText, idx) => (
                    <div key={idx} className="pl-2">
                      <span className="font-bold">({toRoman(idx + 1)}) </span>
                      {clauseText}
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3.5 font-bold text-center text-[11.5pt] tracking-wide petition-avoid-break">
                {isEn ? (
                  <>
                    <div>AND FOR THIS ACT OF KINDNESS, THE COMPLAINANT AS</div>
                    <div>IN DUTY BOUND SHALL EVER PRAY.</div>
                  </>
                ) : (
                  <>
                    <div>एवं इस कृपा कार्य हेतु परिवादी सदा कर्तव्यबद्ध व</div>
                    <div>प्रार्थनारत रहेगा।</div>
                  </>
                )}
              </div>

              <div className="mt-3 flex justify-between items-end text-[11pt] petition-avoid-break">
                <div className="space-y-1">
                  <div>{isEn ? 'Place: ' : 'स्थान: '}{fill(data.verificationPlace || primaryComplainant.district, 20)}</div>
                  <div>{isEn ? 'Date: ' : 'दिनांक: '}{fill(data.verificationDate, 15)}</div>
                </div>

                <div className="text-center space-y-0.5">
                  <div>({fill(primaryComplainant.name, 25)})</div>
                  {hasAdvocate ? (
                    <>
                      <div className="font-semibold">{isEn ? 'Through Counsel' : 'द्वारा अधिवक्ता'}</div>
                      <div className="mt-1.5">{fill(cd.advocateName, 25)}</div>
                      <div className="font-bold">{isEn ? 'Advocate' : 'अधिवक्ता'}</div>
                    </>
                  ) : (
                    <div className="font-bold text-[10.5pt] mt-1">{isEn ? 'Complainant in Person' : 'परिवादी (व्यक्तिगत रूप से)'}</div>
                  )}
                </div>
              </div>
            </div>

            {/* 6. Verification of Complaint (Rendered on Sheet 2 if verificationOnSheet2) */}
            {verificationOnSheet2 && (
              <div className="mt-3.5 pt-2.5 border-t border-dashed border-slate-300 petition-avoid-break">
                <div className="text-center font-bold underline text-[12pt] uppercase mb-2">
                  {isEn ? 'VERIFICATION' : 'सत्यापन (VERIFICATION)'}
                </div>

                <div className="text-justify text-[11pt] leading-relaxed">
                  {isEn ? (
                    <>
                      I, {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, true)} {fill(primaryComplainant.parentName, 20)}, resident of Village {fill(primaryComplainant.village, 18)}, P.O. {fill(primaryComplainant.po, 10)}, P.S. {fill(primaryComplainant.ps, 10)}, District {fill(primaryComplainant.district, 18)}, at present {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, P.O. {fill(primaryComplainant.po, 10)}, P.S. {fill(primaryComplainant.ps, 10)}, District {fill(primaryComplainant.district, 18)}, the above-named complainant, do hereby verify that the statements made in paragraphs 1 to {paraCount} of the accompanying complaint are true and correct to my personal knowledge, information and belief and the records of the case, and that nothing material has been concealed or suppressed therefrom.
                    </>
                  ) : (
                    <>
                      मैं, {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, false)} {fill(primaryComplainant.parentName, 20)}, निवासी ग्राम/मोहल्ला {fill(primaryComplainant.village, 18)}, डाकघर {fill(primaryComplainant.po, 10)}, थाना {fill(primaryComplainant.ps, 10)}, जिला {fill(primaryComplainant.district, 18)}, वर्तमान पता {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, डाकघर {fill(primaryComplainant.po, 10)}, थाना {fill(primaryComplainant.ps, 10)}, जिला {fill(primaryComplainant.district, 18)}, उपरोक्त नामित परिवादी, सत्यनिष्ठापूर्वक सत्यापित करता/करती हूँ कि संलग्न परिवाद पत्र के प्रस्तर 1 से {paraCount} में वर्णित समस्त कथन मेरे निजी ज्ञान, विश्वास, जानकारी एवं मामले के अभिलेखों के अनुसार सत्य व सही हैं तथा इसमें कोई भी सारवान तथ्य छिपाया अथवा दबाया नहीं गया है।
                    </>
                  )}
                </div>

                <div className="mt-2 text-[11pt]">
                  {isEn
                    ? <>Verified at {fill(data.verificationPlace || primaryComplainant.district, 20)} on this {verDate.day} day of {verDate.month || '________________'}, {verDate.year || currentFilingYear}.</>
                    : <>आज दिनांक {verDate.day} {verDate.month || '________________'}, {verDate.year || currentFilingYear} को {fill(data.verificationPlace || primaryComplainant.district, 20)} में सत्यापित किया गया।</>}
                </div>

                <div className="mt-3 flex justify-end text-[11pt]">
                  <div className="text-center space-y-0.5">
                    <div className="font-bold">{isEn ? 'Complainant' : 'परिवादी'}</div>
                    <div className="my-1">({fill(primaryComplainant.name, 25)})</div>
                    {hasAdvocate ? (
                      <>
                        <div className="font-semibold">{isEn ? 'Through Counsel' : 'द्वारा अधिवक्ता'}</div>
                        <div className="mt-1.5">{fill(cd.advocateName, 25)}</div>
                        <div className="font-bold">{isEn ? 'Advocate' : 'अधिवक्ता'}</div>
                      </>
                    ) : (
                      <div className="font-semibold text-[10.5pt] mt-1">{isEn ? '(Filed in Person)' : '(व्यक्तिगत रूप से दायर)'}</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="text-right text-[10pt] text-slate-500 mt-auto pt-3">
            {isEn ? `Page ${petitionStartPage + 1} of ${totalPages}` : `पृष्ठ ${petitionStartPage + 1} / ${totalPages}`}
          </div>
        </div>
      )}

      {/* ================= CONSUMER COMPLAINT PETITION: SHEET 3 (IF VERIFICATION OVERFLOWS) ================= */}
      {!verificationOnSheet2 && (!pageFilter ||
        pageFilter === 'petition' ||
        pageFilter === (petitionStartPage + 2) ||
        pageFilter === 7) && (
        <div className="legal-a4-sheet flex flex-col justify-between" id={`legal-page-${petitionStartPage + 2}`}>
          <div>
            <div className="text-center font-bold underline text-[12pt] uppercase mb-3">
              {isEn ? 'VERIFICATION' : 'सत्यापन (VERIFICATION)'}
            </div>

            <div className="text-justify text-[11pt] leading-relaxed">
              {isEn ? (
                <>
                  I, {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, true)} {fill(primaryComplainant.parentName, 20)}, resident of Village {fill(primaryComplainant.village, 18)}, P.O. {fill(primaryComplainant.po, 10)}, P.S. {fill(primaryComplainant.ps, 10)}, District {fill(primaryComplainant.district, 18)}, at present {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, P.O. {fill(primaryComplainant.po, 10)}, P.S. {fill(primaryComplainant.ps, 10)}, District {fill(primaryComplainant.district, 18)}, the above-named complainant, do hereby verify that the statements made in paragraphs 1 to {paraCount} of the accompanying complaint are true and correct to my personal knowledge, information and belief and the records of the case, and that nothing material has been concealed or suppressed therefrom.
                </>
              ) : (
                <>
                  मैं, {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, false)} {fill(primaryComplainant.parentName, 20)}, निवासी ग्राम/मोहल्ला {fill(primaryComplainant.village, 18)}, डाकघर {fill(primaryComplainant.po, 10)}, थाना {fill(primaryComplainant.ps, 10)}, जिला {fill(primaryComplainant.district, 18)}, वर्तमान पता {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, डाकघर {fill(primaryComplainant.po, 10)}, थाना {fill(primaryComplainant.ps, 10)}, जिला {fill(primaryComplainant.district, 18)}, उपरोक्त नामित परिवादी, सत्यनिष्ठापूर्वक सत्यापित करता/करती हूँ कि संलग्न परिवाद पत्र के प्रस्तर 1 से {paraCount} में वर्णित समस्त कथन मेरे निजी ज्ञान, विश्वास, जानकारी एवं मामले के अभिलेखों के अनुसार सत्य व सही हैं तथा इसमें कोई भी सारवान तथ्य छिपाया अथवा दबाया नहीं गया है।
                </>
              )}
            </div>

            <div className="mt-3 text-[11pt]">
              {isEn
                ? <>Verified at {fill(data.verificationPlace || primaryComplainant.district, 20)} on this {verDate.day} day of {verDate.month || '________________'}, {verDate.year || currentFilingYear}.</>
                : <>आज दिनांक {verDate.day} {verDate.month || '________________'}, {verDate.year || currentFilingYear} को {fill(data.verificationPlace || primaryComplainant.district, 20)} में सत्यापित किया गया।</>}
            </div>

            <div className="mt-4 flex justify-end text-[11pt]">
              <div className="text-center space-y-0.5">
                <div className="font-bold">{isEn ? 'Complainant' : 'परिवादी'}</div>
                <div className="my-1">({fill(primaryComplainant.name, 25)})</div>
                {hasAdvocate ? (
                  <>
                    <div className="font-semibold">{isEn ? 'Through Counsel' : 'द्वारा अधिवक्ता'}</div>
                    <div className="mt-1.5">{fill(cd.advocateName, 25)}</div>
                    <div className="font-bold">{isEn ? 'Advocate' : 'अधिवक्ता'}</div>
                  </>
                ) : (
                  <div className="font-semibold text-[10.5pt] mt-1">{isEn ? '(Filed in Person)' : '(व्यक्तिगत रूप से दायर)'}</div>
                )}
              </div>
            </div>
          </div>

          <div className="text-right text-[10pt] text-slate-500 mt-auto pt-3">
            {isEn ? `Page ${petitionStartPage + 2} of ${totalPages}` : `पृष्ठ ${petitionStartPage + 2} / ${totalPages}`}
          </div>
        </div>
      )}

      {/* ================= AFFIDAVIT ================= */}
      {(!pageFilter || pageFilter === 9 || pageFilter === 'affidavit' || (verificationOnSheet2 && pageFilter === (affidavitPage - offset))) && (
        <div className="legal-a4-sheet" id="legal-page-affidavit">
          <div className="text-center font-bold text-[12.5pt] leading-snug">
            <div>{isEn ? 'IN THE COURT OF THE LEARNED PRESIDENT AND MEMBER' : 'समक्ष माननीय अध्यक्ष एवं सदस्यगण का न्यायालय'}</div>
            <div>
              {cd.commissionName
                ? cd.commissionName
                : isEn
                ? 'DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION'
                : 'जिला उपभोक्ता विवाद प्रतितोष आयोग'}, {cd.commissionPlace || '________________________'}
            </div>
          </div>

          <div className="text-center font-bold text-[11.5pt] mt-4">
            {isEn
              ? <>Complaint Case No. {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '..........'}/{currentFilingYear}</>
              : <>उपभोक्ता परिवाद वाद संख्या: {cd.complaintNo ? <span className="underline">{cd.complaintNo}</span> : '..........'}/{currentFilingYear}</>}
          </div>

          <div className="mt-5 flex justify-between items-baseline text-[12pt]">
            <div className="font-semibold">{fill(primaryComplainant.name, 25)}</div>
            <div className="font-bold">{isEn ? '.................... Complainant' : '.................... परिवादी'}</div>
          </div>

          <div className="text-center font-bold text-[12pt] my-2">{isEn ? 'Versus' : 'बनाम (Versus)'}</div>

          <div className="flex justify-between items-baseline text-[12pt]">
            <div className="font-semibold">{fill(primaryOp.name, 25)}{opSuffix(data.oppositeParties, isEn)}</div>
            <div className="font-bold">{isEn ? '..................... O.Ps' : '..................... विपक्षीगण'}</div>
          </div>

          <div className="text-center font-bold underline text-[13pt] uppercase mt-6 mb-4">
            {isEn ? 'AFFIDAVIT' : 'शपथ पत्र (AFFIDAVIT)'}
          </div>

          <div className="text-justify text-[12pt] leading-relaxed">
            {isEn ? (
              <>
                I, {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, true)} {fill(primaryComplainant.parentName, 20)}, resident of Village {fill(primaryComplainant.village, 18)}, P.O. {fill(primaryComplainant.po, 10)}, P.S. {fill(primaryComplainant.ps, 10)}, District {fill(primaryComplainant.district, 18)}, at present {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, P.O. {fill(primaryComplainant.po, 10)}, P.S. {fill(primaryComplainant.ps, 10)}, District {fill(primaryComplainant.district, 18)}, the above-named complainant, do hereby solemnly affirm and state on oath as follows:
              </>
            ) : (
              <>
                मैं, {fill(primaryComplainant.name, 35)}, {formatRelation(primaryComplainant.relationType, false)} {fill(primaryComplainant.parentName, 20)}, निवासी ग्राम/मोहल्ला {fill(primaryComplainant.village, 18)}, डाकघर {fill(primaryComplainant.po, 10)}, थाना {fill(primaryComplainant.ps, 10)}, जिला {fill(primaryComplainant.district, 18)}, वर्तमान पता {fill(primaryComplainant.presentAddress || primaryComplainant.village, 20)}, डाकघर {fill(primaryComplainant.po, 10)}, थाना {fill(primaryComplainant.ps, 10)}, जिला {fill(primaryComplainant.district, 18)}, उपरोक्त नामित परिवादी/शपथकर्ता, सत्यनिष्ठापूर्वक शपथ लेता/लेती हूँ एवं निम्न बयान करता/करती हूँ:
              </>
            )}
          </div>

          {resolvedAffidavit.isCustomText ? (
            <div className="mt-4 text-[12pt] text-justify leading-relaxed whitespace-pre-line">
              {resolvedAffidavit.customText}
            </div>
          ) : (
            <div className="mt-4 space-y-3 text-[12pt] text-justify leading-relaxed">
              {resolvedAffidavit.clauses.map((clauseText, idx) => (
                <div key={idx}>
                  <span className="font-bold">{idx + 1}. </span>
                  {clauseText}
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 text-[12pt]">
            {isEn
              ? <>Solemnly affirmed before me on this {affDate.day} day of {affDate.month || '________________'}, {affDate.year || currentFilingYear}.</>
              : <>आज दिनांक {affDate.day} {affDate.month || '________________'}, {affDate.year || currentFilingYear} को मेरे समक्ष सत्यनिष्ठापूर्वक शपथ ली गई।</>}
          </div>

          <div className="mt-14 flex justify-between items-end text-[12pt]">
            <div>
              <div className="font-semibold mb-1">{isEn ? 'Identified by:' : 'पहचानकर्ता:'}</div>
              <div className="border-b border-black w-48 mb-1">
                {hasAdvocate && cd.advocateName ? <span className="font-semibold">{cd.advocateName}</span> : ''}
              </div>
              <div className="font-bold">{isEn ? 'Advocate' : 'अधिवक्ता'}</div>
            </div>

            <div className="text-center">
              <div className="border-b border-black w-48 mb-1"></div>
              <div className="font-bold">{isEn ? 'Deponent' : 'शपथकर्ता (Deponent)'}</div>
            </div>
          </div>
          <div className="text-right text-[10pt] text-slate-500 mt-14">
            {isEn ? `Page ${affidavitPage} of ${totalPages}` : `पृष्ठ ${affidavitPage} / ${totalPages}`}
          </div>
        </div>
      )}

      {/* ================= VAKALATNAMA (AT THE END — IF FILLED BY CUSTOMER) ================= */}
      {hasAdvocate && (!pageFilter ||
        pageFilter === 'advocate' ||
        pageFilter === advocatePage ||
        pageFilter === (advocatePage - offset)) && (
        <div
          className="legal-a4-sheet flex flex-col justify-between"
          id="legal-page-advocate"
          style={{ padding: '14mm 16mm 12mm 20mm' }}
        >
          <div>
            {/* Top Header Row: Title & Welfare Stamp Box */}
            <div className="relative flex items-start justify-center mb-2 min-h-[44px]">
              <div className="text-center pt-1">
                <h1 className="font-bold text-[15.5pt] uppercase tracking-[0.22em] text-black leading-none">
                  {isEn ? 'V A K A L A T N A M A' : 'वकालतनामा (VAKALATNAMA)'}
                </h1>
              </div>
              <div className="absolute right-0 top-0 border border-dashed border-slate-500 px-3 py-1.5 text-center text-[8pt] leading-tight text-slate-600 w-[108px]">
                <div>{isEn ? 'Paste Welfare' : 'कल्याण स्टाम्प'}</div>
                <div>{isEn ? 'Stamp Here' : 'यहाँ चिपकाएं'}</div>
              </div>
            </div>

            {/* Commission Header */}
            <div className="text-center font-bold text-[10.5pt] leading-snug mb-1.5">
              {vk.commissionLevel ? (
                <>
                  <div>
                    {isEn ? "BEFORE THE HON'BLE " : 'समक्ष माननीय '}
                    <span className="underline px-2">{vk.commissionLevel}</span>
                  </div>
                  <div>
                    {isEn ? 'CONSUMER DISPUTES REDRESSAL COMMISSION, AT ' : 'उपभोक्ता विवाद प्रतितोष आयोग, स्थान '}
                    <span className="underline px-2">{vk.commissionPlace || '________________'}</span>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    {isEn ? "BEFORE THE HON'BLE " : 'समक्ष माननीय '}
                    <span className="underline px-1">{vk.customCommissionName}</span>
                  </div>
                  <div>
                    {isEn ? 'AT ' : 'स्थान '}
                    <span className="underline px-2">{vk.commissionPlace || '________________'}</span>
                  </div>
                </>
              )}
            </div>

            {/* Case Number */}
            <div className="text-center text-[9.5pt] font-bold mb-2.5">
              {isEn ? (
                <>
                  Consumer Complaint / Appeal / Revision Petition No.:{' '}
                  <span className="underline px-2 font-normal">{vk.complaintNo || '____________'}</span>{' '}
                  of 20<span className="underline px-1 font-normal">{vk.yearShort}</span>
                </>
              ) : (
                <>
                  उपभोक्ता परिवाद / अपील / पुनरीक्षण संख्या:{' '}
                  <span className="underline px-2 font-normal">{vk.complaintNo || '____________'}</span>{' '}
                  वर्ष 20<span className="underline px-1 font-normal">{vk.yearShort}</span>
                </>
              )}
            </div>

            {/* Complainant Party Block */}
            <div className="text-[9.5pt] leading-snug space-y-0.5">
              <div className="font-bold underline">{vk.complainantNames || '________________________________________'}</div>
              <div>{isEn ? 'S/o, D/o, W/o / Represented by:' : 'पुत्र / पुत्री / पत्नी / अधिकृत प्रतिनिधि:'}</div>
              <div className="underline">{vk.relationDisplay || '________________________________________________'}</div>
              <div className="flex justify-between items-end gap-2">
                <div className="flex-1 min-w-0">
                  <div>{isEn ? 'Residing at / Office at:' : 'निवासी / कार्यालय का पता:'}</div>
                  <div className="underline break-words">{vk.complainantAddress || '________________________________________________'}</div>
                </div>
                <div className="font-bold whitespace-nowrap shrink-0 text-[9pt]">
                  {isEn ? '... Complainant(s) / Appellant(s) / Petitioner(s)' : '... परिवादी / अपीलार्थी / याची'}
                </div>
              </div>
            </div>

            <div className="text-center font-bold text-[10pt] my-1.5">
              {isEn ? '— VERSUS —' : '— बनाम (VERSUS) —'}
            </div>

            {/* Opposite Party Block */}
            <div className="text-[9.5pt] leading-snug space-y-0.5 mb-2">
              <div className="font-bold underline">{vk.opNames || '________________________________________'}</div>
              <div className="flex justify-between items-end gap-2">
                <div className="flex-1 min-w-0">
                  <div>{isEn ? 'Residing at / Registered Office at:' : 'निवासी / पंजीकृत कार्यालय का पता:'}</div>
                  <div className="underline break-words">{vk.opAddress || '________________________________________________'}</div>
                </div>
                <div className="font-bold whitespace-nowrap shrink-0 text-[9pt]">
                  {isEn ? '... Opposite Party(ies) / Respondent(s)' : '... विपक्षीगण / प्रत्यर्थीगण'}
                </div>
              </div>
            </div>

            {/* Know All Men By These Presents */}
            <div className="text-[9.5pt] text-justify leading-snug mb-1.5">
              {isEn ? (
                <>
                  <strong>KNOW ALL MEN BY THESE PRESENTS</strong> that I/We,{' '}
                  <span className="underline font-semibold">{vk.complainantNames || '________________________'}</span>, the undersigned{' '}
                  <span className="underline font-semibold">{vk.clientCapacity}(s)</span> in the above-noted matter, do hereby nominate, constitute, and appoint:
                </>
              ) : (
                <>
                  <strong>सर्वसाधारण को इस विलेख द्वारा सूचित किया जाता है</strong> कि मैं/हम,{' '}
                  <span className="underline font-semibold">{vk.complainantNames || '________________________'}</span>, उपरोक्त मामले में अधोहस्ताक्षरी{' '}
                  <span className="underline font-semibold">{vk.clientCapacity}</span>, एतद्द्वारा नियुक्त, मनोनीत एवं अधिकृत करता/करती हूँ:
                </>
              )}
            </div>

            {/* Highlighted Left-Bordered Advocate Box */}
            <div className="border-l-[3px] border-black bg-slate-50/70 pl-3 pr-2 py-1.5 my-1.5 text-[9.5pt] leading-snug space-y-0.5">
              <div>
                <strong>{isEn ? 'Advocate(s): ' : 'अधिवक्ता: '}</strong>
                <span className="underline font-semibold">{vk.advocateName || '____________________________________'}</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-0.5">
                <div>
                  <strong>{isEn ? 'Enrolment No.: ' : 'नामांकन सं.: '}</strong>
                  <span className="underline">{vk.advocateEnrolmentNo || '____________________'}</span>
                </div>
                <div>
                  <strong>{isEn ? 'Mobile / Email: ' : 'मोबाइल / ईमेल: '}</strong>
                  <span className="underline">{vk.advocateContact || '________________________'}</span>
                </div>
              </div>
              <div>
                <strong>{isEn ? 'Chamber / Office Address: ' : 'चैंबर / कार्यालय पता: '}</strong>
                <span className="underline">{vk.advocateAddress || '________________________________________'}</span>
              </div>
            </div>

            {/* Continuation Preamble */}
            <div className="text-[9.5pt] text-justify leading-snug mb-1.5">
              {isEn
                ? '(hereinafter called the "Advocate(s)") to be my/our true and lawful Advocate(s) in the aforesaid matter before the Hon\'ble Consumer Disputes Redressal Commission and in all proceedings incidental or supplemental thereto, including execution, review, or interim applications, and hereby authorize the said Advocate(s) jointly and severally to do all or any of the following acts, deeds, and things on my/our behalf:'
                : '(जिन्हें इसमें आगे "अधिवक्ता" कहा गया है) को माननीय उपभोक्ता विवाद प्रतितोष आयोग के समक्ष उपरोक्त मामले तथा उससे संबंधित समस्त आनुषंगिक अथवा पूरक कार्यवाहियों, जिनमें निष्पादन (Execution), पुनर्विलोकन (Review) अथवा अंतरिम आवेदन शामिल हैं, में मेरा/हमारा वास्तविक एवं विधिक अधिवक्ता नियुक्त करता/करती हूँ तथा उक्त अधिवक्ता को संयुक्त एवं पृथक रूप से मेरी/हमारी ओर से निम्नलिखित सभी या किसी भी कार्य को करने के लिए अधिकृत करता/करती हूँ:'}
            </div>

            {/* Clauses 1 to 6 */}
            <div className="pl-3 space-y-1 text-[9.2pt] text-justify leading-[1.32] mb-2">
              {vk.clauses.map((clause, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <span className="font-semibold shrink-0">{idx + 1}.</span>
                  <span>{clause}</span>
                </div>
              ))}
            </div>

            {/* Ratification & Witness Clause */}
            <div className="text-[9.3pt] text-justify leading-snug space-y-1.5 mb-2.5">
              <p>
                {isEn ? (
                  <>
                    <strong>AND I/WE HEREBY AGREE</strong> to ratify and confirm all lawful acts, deeds, and things done by my/our said Advocate(s) in pursuance of the powers hereby granted as if done by me/us personally. I/We further undertake to pay the agreed professional fees and incidental expenses to the Advocate(s) in due time.
                  </>
                ) : (
                  <>
                    <strong>और मैं/हम एतद्द्वारा सहमत हूँ</strong> कि प्रदत्त अधिकारों के अनुसरण में मेरे/हमारे उक्त अधिवक्ता द्वारा किए गए सभी वैध कार्यों एवं कार्यवाहियों की पुष्टि एवं अनुमोदन इस प्रकार करता/करती हूँ मानो वे स्वयं मेरे/हमारे द्वारा किए गए हों। मैं/हम अधिवक्ता को तयशुदा व्यावसायिक शुल्क एवं आकस्मिक व्यय का समय पर भुगतान करने का भी वचन देता/देती हूँ।
                  </>
                )}
              </p>
              <p>
                {isEn ? (
                  <>
                    <strong>IN WITNESS WHEREOF</strong>, I/We have set and subscribed my/our hand(s) to this Vakalatnama on this{' '}
                    <span className="underline px-1.5">{vk.witnessDay}</span> day of{' '}
                    <span className="underline px-2">{vk.witnessMonth}</span>, 20
                    <span className="underline px-1">{vk.witnessYearShort}</span> at{' '}
                    <span className="underline px-2">{vk.witnessPlace || '____________'}</span>.
                  </>
                ) : (
                  <>
                    <strong>साक्ष्य स्वरूप</strong>, मैंने/हमने आज दिनांक{' '}
                    <span className="underline px-1.5">{vk.witnessDay}</span> माह{' '}
                    <span className="underline px-2">{vk.witnessMonth}</span>, 20
                    <span className="underline px-1">{vk.witnessYearShort}</span> को स्थान{' '}
                    <span className="underline px-2">{vk.witnessPlace || '____________'}</span> पर इस वकालतनामा पर अपने हस्ताक्षर किए हैं।
                  </>
                )}
              </p>
            </div>

            {/* 2-Column Signature Box Table */}
            <table className="w-full border-collapse border border-slate-500 text-[9.2pt]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="w-1/2 border border-slate-500 px-3 py-1.5 text-left font-bold uppercase text-[8.8pt] tracking-wide">
                    {isEn ? 'ACCEPTED BY (ADVOCATE)' : 'अधिवक्ता द्वारा स्वीकृत (ACCEPTED BY ADVOCATE)'}
                  </th>
                  <th className="w-1/2 border border-slate-500 px-3 py-1.5 text-left font-bold uppercase text-[8.8pt] tracking-wide">
                    {isEn ? 'SIGNATURE OF CLIENT / EXECUTANT(S)' : 'मुवक्किल / निष्पादक के हस्ताक्षर (SIGNATURE OF CLIENT)'}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="w-1/2 border border-slate-500 px-3 pt-9 pb-2 align-bottom leading-snug">
                    <div className="font-bold mb-0.5">{isEn ? 'Signature of Advocate' : 'अधिवक्ता के हस्ताक्षर'}</div>
                    <div>
                      {isEn ? 'Name: ' : 'नाम: '}
                      <span className="underline font-semibold">{vk.advocateName || '____________________'}</span>
                    </div>
                    <div>
                      {isEn ? 'Enrolment No.: ' : 'नामांकन सं.: '}
                      <span className="underline">{vk.advocateEnrolmentNo || '____________________'}</span>
                    </div>
                  </td>
                  <td className="w-1/2 border border-slate-500 px-3 pt-9 pb-2 align-bottom leading-snug">
                    <div className="font-bold mb-0.5">
                      {isEn ? 'Signature / Thumb Impression of Client' : 'मुवक्किल के हस्ताक्षर / अंगूठे का निशान'}
                    </div>
                    <div>
                      {isEn ? 'Name: ' : 'नाम: '}
                      <span className="underline font-semibold">{vk.complainantNames || '____________________'}</span>
                    </div>
                    <div>
                      {isEn ? 'Capacity: ' : 'हैसियत: '}
                      <span className="underline">{vk.clientCapacity}</span>
                    </div>
                    <div className="italic text-[8pt] text-slate-600 mt-0.5">
                      {isEn ? '(Affix Stamp / Seal if Company/Firm)' : '(कंपनी / फर्म होने पर मुहर लगाएं)'}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Footer Bar */}
          <div className="mt-auto pt-2 border-t border-slate-300 flex justify-between items-center text-[8.5pt] text-slate-500">
            <span>
              {isEn
                ? 'Vakalatnama — Consumer Disputes Redressal Commission'
                : 'वकालतनामा — उपभोक्ता विवाद प्रतितोष आयोग'}
            </span>
            <span>{isEn ? `Page ${advocatePage} of ${totalPages}` : `पृष्ठ ${advocatePage} / ${totalPages}`}</span>
          </div>
        </div>
      )}
    </div>
  );
};
