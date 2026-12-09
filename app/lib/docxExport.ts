import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  PageBreak,
  SectionType,
  ShadingType,
  VerticalAlignTable,
  type ISectionOptions,
  type TableVerticalAlign,
} from 'docx';
import { ComplaintFormData } from '../types/complaint';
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
} from './documentHelpers';

type DocxAlignment = (typeof AlignmentType)[keyof typeof AlignmentType];

interface RunSpec {
  text: string;
  bold?: boolean;
  italics?: boolean;
  underline?: boolean;
  size?: number;
  color?: string;
}

const NONE_BORDER = { style: BorderStyle.NONE, size: 0, color: 'auto' };
const SINGLE_BLACK = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const SINGLE_SLATE = { style: BorderStyle.SINGLE, size: 6, color: '475569' };

const NO_TABLE_BORDERS = {
  top: NONE_BORDER,
  bottom: NONE_BORDER,
  left: NONE_BORDER,
  right: NONE_BORDER,
  insideHorizontal: NONE_BORDER,
  insideVertical: NONE_BORDER,
};

const BLACK_TABLE_BORDERS = {
  top: SINGLE_BLACK,
  bottom: SINGLE_BLACK,
  left: SINGLE_BLACK,
  right: SINGLE_BLACK,
  insideHorizontal: SINGLE_BLACK,
  insideVertical: SINGLE_BLACK,
};

const SLATE_TABLE_BORDERS = {
  top: SINGLE_SLATE,
  bottom: SINGLE_SLATE,
  left: SINGLE_SLATE,
  right: SINGLE_SLATE,
  insideHorizontal: SINGLE_SLATE,
  insideVertical: SINGLE_SLATE,
};

const CELL_MARGINS_COMPACT = { top: 45, bottom: 45, left: 95, right: 95 };
const CELL_MARGINS_NORMAL = { top: 65, bottom: 65, left: 110, right: 110 };

function p(
  text: string,
  opts?: {
    bold?: boolean;
    italics?: boolean;
    underline?: boolean;
    align?: DocxAlignment;
    size?: number; // 24 = 12pt
    color?: string;
    spaceBefore?: number;
    spaceAfter?: number;
    lineSpacing?: number;
    indentFirstLine?: number;
    indentLeft?: number;
    indentHanging?: number;
    pageBreakBefore?: boolean;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align || AlignmentType.LEFT,
    pageBreakBefore: opts?.pageBreakBefore,
    indent:
      opts?.indentFirstLine || opts?.indentLeft || opts?.indentHanging
        ? {
            firstLine: opts?.indentFirstLine,
            left: opts?.indentLeft,
            hanging: opts?.indentHanging,
          }
        : undefined,
    spacing: {
      before: opts?.spaceBefore ?? 80,
      after: opts?.spaceAfter ?? 80,
      line: opts?.lineSpacing ?? 264,
    },
    children: [
      new TextRun({
        text,
        bold: opts?.bold ?? false,
        italics: opts?.italics ?? false,
        underline: opts?.underline ? {} : undefined,
        size: opts?.size ?? 22, // 11pt
        color: opts?.color,
        font: 'Times New Roman',
      }),
    ],
  });
}

function pRuns(
  runs: RunSpec[],
  opts?: {
    align?: DocxAlignment;
    spaceBefore?: number;
    spaceAfter?: number;
    lineSpacing?: number;
    indentLeft?: number;
    indentHanging?: number;
    pageBreakBefore?: boolean;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align || AlignmentType.LEFT,
    pageBreakBefore: opts?.pageBreakBefore,
    indent:
      opts?.indentLeft || opts?.indentHanging
        ? { left: opts?.indentLeft, hanging: opts?.indentHanging }
        : undefined,
    spacing: {
      before: opts?.spaceBefore ?? 80,
      after: opts?.spaceAfter ?? 80,
      line: opts?.lineSpacing ?? 264,
    },
    children: runs.map(
      (r) =>
        new TextRun({
          text: r.text,
          bold: r.bold ?? false,
          italics: r.italics ?? false,
          underline: r.underline ? {} : undefined,
          size: r.size ?? 22,
          color: r.color,
          font: 'Times New Roman',
        })
    ),
  });
}

function makeParagraphsFromLines(
  lines: RunSpec[][],
  opts?: {
    align?: DocxAlignment;
    size?: number;
    lineSpacing?: number;
    spaceBefore?: number;
    spaceAfter?: number;
  }
): Paragraph[] {
  return lines.map((runs, idx) =>
    pRuns(
      runs.map((r) => ({ ...r, size: r.size ?? opts?.size ?? 20 })),
      {
        align: opts?.align,
        lineSpacing: opts?.lineSpacing ?? 240,
        spaceBefore: idx === 0 ? opts?.spaceBefore ?? 20 : 15,
        spaceAfter: idx === lines.length - 1 ? opts?.spaceAfter ?? 20 : 15,
      }
    )
  );
}

function createCell(
  text: string,
  opts?: {
    bold?: boolean;
    italics?: boolean;
    widthPercent?: number;
    align?: DocxAlignment;
    bgColor?: string;
    size?: number;
    subText?: string;
    compact?: boolean;
    borderless?: boolean;
  }
): TableCell {
  const children: Paragraph[] = [
    new Paragraph({
      alignment: opts?.align || AlignmentType.LEFT,
      spacing: {
        before: opts?.compact ? 30 : 50,
        after: opts?.subText ? 15 : opts?.compact ? 30 : 50,
        line: opts?.compact ? 225 : 240,
      },
      children: [
        new TextRun({
          text,
          bold: opts?.bold ?? false,
          italics: opts?.italics ?? false,
          size: opts?.size ?? 20, // 10pt
          font: 'Times New Roman',
        }),
      ],
    }),
  ];

  if (opts?.subText) {
    children.push(
      new Paragraph({
        alignment: opts?.align || AlignmentType.LEFT,
        spacing: { before: 0, after: opts?.compact ? 30 : 45, line: 220 },
        children: [
          new TextRun({
            text: opts.subText,
            size: 18, // 9pt
            color: '334155',
            font: 'Times New Roman',
          }),
        ],
      })
    );
  }

  return new TableCell({
    width: opts?.widthPercent ? { size: opts.widthPercent, type: WidthType.PERCENTAGE } : undefined,
    shading: opts?.bgColor ? { type: ShadingType.CLEAR, fill: opts.bgColor } : undefined,
    margins: opts?.compact ? CELL_MARGINS_COMPACT : CELL_MARGINS_NORMAL,
    borders: opts?.borderless
      ? { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER }
      : { top: SINGLE_BLACK, bottom: SINGLE_BLACK, left: SINGLE_BLACK, right: SINGLE_BLACK },
    children,
  });
}

function createRichCell(
  paragraphs: Paragraph[],
  opts?: {
    widthPercent?: number;
    bgColor?: string;
    compact?: boolean;
    borderless?: boolean;
    verticalAlign?: TableVerticalAlign;
  }
): TableCell {
  return new TableCell({
    width: opts?.widthPercent ? { size: opts.widthPercent, type: WidthType.PERCENTAGE } : undefined,
    shading: opts?.bgColor ? { type: ShadingType.CLEAR, fill: opts.bgColor } : undefined,
    margins: opts?.compact ? CELL_MARGINS_COMPACT : CELL_MARGINS_NORMAL,
    verticalAlign: opts?.verticalAlign,
    borders: opts?.borderless
      ? { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER }
      : { top: SINGLE_BLACK, bottom: SINGLE_BLACK, left: SINGLE_BLACK, right: SINGLE_BLACK },
    children: paragraphs,
  });
}

function fillRun(val?: string, blankCount = 20, bold = true): RunSpec {
  if (val && val.trim().length > 0) {
    return { text: val.trim(), bold, underline: true };
  }
  return { text: '_'.repeat(blankCount), bold: false };
}

function pageFooterParagraph(text: string): Paragraph {
  return p(text, {
    align: AlignmentType.RIGHT,
    size: 19, // 9.5pt
    color: '64748B',
    spaceBefore: 160,
    spaceAfter: 0,
  });
}

export async function generateDocxBlob(
  data: ComplaintFormData,
  numberingMode: NumberingMode = 'proforma1'
): Promise<Blob> {
  const cd = data.caseDetails;
  const plan = getDocumentPlan(data, numberingMode);
  const {
    isEn,
    isConsecutive,
    offset,
    validAnnexures,
    factsList,
    paraCount,
    verificationOnSheet2,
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

  const verDate = parseLegalDateParts(data.verificationDate, isEn);
  const affDate = parseLegalDateParts(data.affidavitDate, isEn);
  const limitationDelayText = getLimitationDelayText(cd, isEn);

  const commissionTitle =
    cd.commissionName ||
    (isEn ? 'DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION' : 'जिला उपभोक्ता विवाद प्रतितोष आयोग');
  const commissionPlace = cd.commissionPlace || '________________________';

  const mainChildren: (Paragraph | Table)[] = [];

  // =========================================================================
  // 0. INDEX PAGE
  // =========================================================================
  mainChildren.push(
    p(commissionTitle.toUpperCase(), { bold: true, align: AlignmentType.CENTER, size: 26, spaceBefore: 0, spaceAfter: 40 }),
    p(commissionPlace, { bold: true, align: AlignmentType.CENTER, size: 24, spaceBefore: 0, spaceAfter: 100 }),
    pRuns(
      isEn
        ? [
            { text: 'CONSUMER COMPLAINT NO. ', bold: true, size: 23 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 23 }
              : { text: '................................', bold: true, size: 23 },
            { text: ` OF ${currentFilingYear}`, bold: true, size: 23 },
          ]
        : [
            { text: 'उपभोक्ता परिवाद वाद संख्या: ', bold: true, size: 23 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 23 }
              : { text: '................................', bold: true, size: 23 },
            { text: ` वर्ष ${currentFilingYear}`, bold: true, size: 23 },
          ],
      { align: AlignmentType.CENTER, spaceAfter: 140 }
    )
  );

  // Cause Title Box on Index (top & bottom borders matching PDF)
  const indexCauseRows: TableRow[] = [
    new TableRow({
      children: [
        new TableCell({
          columnSpan: 2,
          borders: { top: SINGLE_BLACK, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
          margins: { top: 60, bottom: 40, left: 40, right: 40 },
          children: [
            p(isEn ? 'IN THE MATTER OF:' : 'मामले में (IN THE MATTER OF):', {
              bold: true,
              align: AlignmentType.CENTER,
              size: 21,
              spaceBefore: 0,
              spaceAfter: 40,
            }),
          ],
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 65, type: WidthType.PERCENTAGE },
          borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
          margins: { top: 20, bottom: 20, left: 40, right: 40 },
          children: [
            p(
              `${primaryComplainant.name || '________________________'}${
                data.complainants.length > 1
                  ? isEn
                    ? ` & ${data.complainants.length - 1} Others`
                    : ` एवं ${data.complainants.length - 1} अन्य`
                  : ''
              }`,
              { bold: true, size: 22, spaceBefore: 0, spaceAfter: 0 }
            ),
          ],
        }),
        new TableCell({
          width: { size: 35, type: WidthType.PERCENTAGE },
          borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
          margins: { top: 20, bottom: 20, left: 40, right: 40 },
          children: [
            p(isEn ? '... COMPLAINANT(S)' : '... परिवादी', {
              bold: true,
              align: AlignmentType.RIGHT,
              size: 22,
              spaceBefore: 0,
              spaceAfter: 0,
            }),
          ],
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          columnSpan: 2,
          borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
          margins: { top: 20, bottom: 20, left: 40, right: 40 },
          children: [
            p(isEn ? 'VERSUS' : 'बनाम (VERSUS)', {
              bold: true,
              align: AlignmentType.CENTER,
              size: 21,
              spaceBefore: 0,
              spaceAfter: 0,
            }),
          ],
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 65, type: WidthType.PERCENTAGE },
          borders: { top: NONE_BORDER, bottom: SINGLE_BLACK, left: NONE_BORDER, right: NONE_BORDER },
          margins: { top: 20, bottom: 60, left: 40, right: 40 },
          children: [
            p(
              `${primaryOp.name || '________________________'}${opSuffix(data.oppositeParties, isEn)}`,
              { bold: true, size: 22, spaceBefore: 0, spaceAfter: 0 }
            ),
          ],
        }),
        new TableCell({
          width: { size: 35, type: WidthType.PERCENTAGE },
          borders: { top: NONE_BORDER, bottom: SINGLE_BLACK, left: NONE_BORDER, right: NONE_BORDER },
          margins: { top: 20, bottom: 60, left: 40, right: 40 },
          children: [
            p(isEn ? '... OPPOSITE PARTY/PARTIES' : '... विपक्षीगण', {
              bold: true,
              align: AlignmentType.RIGHT,
              size: 22,
              spaceBefore: 0,
              spaceAfter: 0,
            }),
          ],
        }),
      ],
    }),
  ];

  mainChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_TABLE_BORDERS,
      rows: indexCauseRows,
    }),
    p(isEn ? 'INDEX' : 'अनुक्रमणिका (INDEX)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 26,
      spaceBefore: 140,
      spaceAfter: 120,
    })
  );

  // Index Table matching LegalPages.tsx
  const indexTableRows: TableRow[] = [
    new TableRow({
      children: [
        createCell(isEn ? 'Sl. No.' : 'क्र. सं.', {
          bold: true,
          widthPercent: 12,
          align: AlignmentType.CENTER,
          bgColor: 'F8FAFC',
          compact: true,
        }),
        createCell(isEn ? 'Particulars of Documents' : 'प्रपत्रों / दस्तावेजों का विवरण', {
          bold: true,
          widthPercent: 70,
          align: AlignmentType.CENTER,
          bgColor: 'F8FAFC',
          compact: true,
        }),
        createCell(isEn ? 'Page No.' : 'पृष्ठ सं.', {
          bold: true,
          widthPercent: 18,
          align: AlignmentType.CENTER,
          bgColor: 'F8FAFC',
          compact: true,
        }),
      ],
    }),
    ...indexRows.map(
      (row) =>
        new TableRow({
          children: [
            createCell(`${row.sNo}.`, { bold: true, align: AlignmentType.CENTER, compact: true }),
            createCell(row.title, { bold: true, subText: row.description, compact: true }),
            createCell(row.pageStr, { bold: true, align: AlignmentType.CENTER, compact: true }),
          ],
        })
    ),
  ];

  mainChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: BLACK_TABLE_BORDERS,
      rows: indexTableRows,
    })
  );

  // Index Place/Date & Signature Block (matching LegalPages.tsx)
  const indexSigLeft = [
    pRuns([
      { text: isEn ? 'Place: ' : 'स्थान: ', size: 22 },
      fillRun(data.verificationPlace || primaryComplainant.district, 20),
    ]),
    pRuns([
      { text: isEn ? 'Date: ' : 'दिनांक: ', size: 22 },
      fillRun(data.verificationDate, 15),
    ]),
  ];

  const indexSigRight: Paragraph[] = [
    p('...................................................', {
      align: AlignmentType.CENTER,
      size: 20,
      color: '475569',
      spaceBefore: 160,
      spaceAfter: 20,
    }),
  ];

  if (hasAdvocate) {
    indexSigRight.push(
      p(isEn ? 'Advocate Signature' : 'अधिवक्ता के हस्ताक्षर', {
        bold: true,
        align: AlignmentType.CENTER,
        size: 21,
        spaceBefore: 15,
        spaceAfter: 10,
      }),
      pRuns([{ text: '(' }, fillRun(cd.advocateName, 25), { text: ')' }], {
        align: AlignmentType.CENTER,
        spaceBefore: 0,
        spaceAfter: 0,
      })
    );
  } else {
    indexSigRight.push(
      p(isEn ? 'Complainant Signature' : 'परिवादी के हस्ताक्षर', {
        bold: true,
        align: AlignmentType.CENTER,
        size: 21,
        spaceBefore: 15,
        spaceAfter: 10,
      }),
      pRuns([{ text: '(' }, fillRun(primaryComplainant.name, 25), { text: ')' }], {
        align: AlignmentType.CENTER,
        spaceBefore: 0,
        spaceAfter: 0,
      })
    );
  }

  mainChildren.push(
    p('', { spaceBefore: 120, spaceAfter: 0 }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_TABLE_BORDERS,
      rows: [
        new TableRow({
          children: [
            createRichCell(indexSigLeft, { widthPercent: 45, borderless: true, verticalAlign: VerticalAlignTable.BOTTOM }),
            createRichCell(indexSigRight, { widthPercent: 55, borderless: true, verticalAlign: VerticalAlignTable.BOTTOM }),
          ],
        }),
      ],
    }),
    pageFooterParagraph(
      isConsecutive ? (isEn ? `Page 1 of ${totalPages}` : `पृष्ठ 1 / ${totalPages}`) : isEn ? 'Index Page' : 'अनुक्रमणिका पृष्ठ'
    ),
    new Paragraph({ children: [new PageBreak()] })
  );

  // =========================================================================
  // 1. PROFORMA PART 1 (EXACT 14 ROWS MATCHING PDF PAGE 1)
  // =========================================================================
  mainChildren.push(
    p(
      (
        cd.commissionName ||
        (isEn ? 'DISTRICT CONSUMER DISPUTE REDRESSAL COMMISSION' : 'जिला उपभोक्ता विवाद प्रतितोष आयोग')
      ).toUpperCase(),
      { bold: true, align: AlignmentType.CENTER, size: 25, spaceBefore: 0, spaceAfter: 30 }
    ),
    p(commissionPlace, { bold: true, align: AlignmentType.CENTER, size: 23, spaceBefore: 0, spaceAfter: 80 }),
    p(isEn ? 'PROFORMA FOR FILING CONSUMER COMPLAINT' : 'उपभोक्ता परिवाद दाखिल करने हेतु प्रपत्र (PROFORMA)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 24,
      spaceBefore: 0,
      spaceAfter: 120,
    })
  );

  const complainantAddrLines =
    primaryComplainant.address ||
    `${primaryComplainant.village ? (isEn ? 'Vill: ' : 'ग्राम: ') + primaryComplainant.village + ', ' : ''}${
      primaryComplainant.district || ''
    }`;
  const complainantCellParagraphs: Paragraph[] = [
    p(primaryComplainant.name || '—', { bold: true, size: 20, spaceBefore: 20, spaceAfter: 20, lineSpacing: 220 }),
    p(complainantAddrLines || '—', { size: 19, spaceBefore: 10, spaceAfter: 20, lineSpacing: 220 }),
  ];
  if (primaryComplainant.phone || primaryComplainant.email) {
    complainantCellParagraphs.push(
      p(
        `${primaryComplainant.phone ? `${isEn ? 'Mob: ' : 'मो.: '}${primaryComplainant.phone} ` : ''}${
          primaryComplainant.email ? `${isEn ? 'Email: ' : 'ईमेल: '}${primaryComplainant.email}` : ''
        }`.trim(),
        { size: 19, spaceBefore: 10, spaceAfter: 20, lineSpacing: 220 }
      )
    );
  }
  if (data.complainants.length > 1) {
    complainantCellParagraphs.push(
      p(
        isEn ? `(+ ${data.complainants.length - 1} more Complainant(s))` : `(+ ${data.complainants.length - 1} अन्य परिवादी)`,
        { italics: true, size: 18, spaceBefore: 10, spaceAfter: 20, lineSpacing: 220 }
      )
    );
  }

  const proforma1Rows: TableRow[] = [
    new TableRow({
      children: [
        createCell(isEn ? 'CONSUMER COMPLAINT No.' : 'उपभोक्ता परिवाद संख्या:', {
          bold: true,
          widthPercent: 50,
          size: 19,
          compact: true,
        }),
        createRichCell(
          [
            pRuns(
              [
                cd.complaintNo
                  ? { text: cd.complaintNo, bold: true, underline: true, size: 19 }
                  : { text: '................................', bold: true, size: 19 },
                { text: ` ${isEn ? `OF ${currentFilingYear}` : `वर्ष ${currentFilingYear}`}`, bold: true, size: 19 },
              ],
              { spaceBefore: 20, spaceAfter: 20, lineSpacing: 220 }
            ),
          ],
          { widthPercent: 50, compact: true }
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Name and address of the complainant with telephone number(s) and e-mail.'
            : 'परिवादी का नाम एवं पूर्ण पता, दूरभाष / मोबाइल नंबर एवं ई-मेल पता सहित।',
          { bold: true, size: 19, compact: true }
        ),
        createRichCell(complainantCellParagraphs, { compact: true }),
      ],
    }),
    new TableRow({
      children: [
        createCell(isEn ? 'Total Consideration paid' : 'कुल प्रतिफल राशि (Total Consideration Paid)', {
          bold: true,
          size: 19,
          compact: true,
        }),
        createCell(considerationDisplay ? `${isEn ? 'Rs. ' : 'रु. '}${considerationDisplay}/-` : '—', {
          size: 19,
          subText: considerationWordsDisplay
            ? `(${isEn ? 'Rupees ' : 'अक्षरे '}${considerationWordsDisplay}${isEn ? ' only' : ' रुपये मात्र'})`
            : undefined,
          compact: true,
        }),
      ],
    }),
    new TableRow({
      children: [
        createCell(isEn ? 'Claimed Amount' : 'कुल दावा राशि (Claimed Amount)', {
          bold: true,
          size: 19,
          compact: true,
        }),
        createCell(claimedDisplay ? `${isEn ? 'Rs. ' : 'रु. '}${claimedDisplay}/-` : '—', {
          size: 19,
          subText: claimedWordsDisplay
            ? `(${isEn ? 'Rupees ' : 'अक्षरे '}${claimedWordsDisplay}${isEn ? ' only' : ' रुपये मात्र'})`
            : undefined,
          compact: true,
        }),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Nature of the consumer dispute involved (To indicate the category) Case Category (Whether Housing, Insurance, Medical etc.)'
            : 'उपभोक्ता विवाद की प्रकृति / केस की श्रेणी (आवास, बीमा, चिकित्सा, बैंकिंग आदि)',
          { bold: true, size: 19, compact: true }
        ),
        createCell(
          isEn ? cd.category || 'Insurance' : CATEGORY_LABELS_HI[cd.category || ''] || cd.category || 'बीमा विवाद',
          { bold: true, size: 19, compact: true }
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Project Name (relates to a housing category) (Indicate page no. where mentioned)'
            : 'प्रोजेक्ट का नाम (यदि आवास विवाद से संबंधित हो) (पृष्ठ संख्या जहाँ उल्लेख है)',
          { bold: true, size: 19, compact: true }
        ),
        createCell(
          cd.hasHousingProject === 'Yes' || cd.category === 'Housing' || cd.projectName
            ? cd.projectName || '_________________________'
            : isEn
            ? 'N/A (Not Housing dispute)'
            : 'लागू नहीं (आवास विवाद नहीं)',
          {
            size: 19,
            subText:
              (cd.hasHousingProject === 'Yes' || cd.category === 'Housing' || cd.projectName) && cd.projectMentionPage
                ? `(${isEn ? 'Page No: ' : 'पृष्ठ संख्या: '}${cd.projectMentionPage})`
                : undefined,
            compact: true,
          }
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'For Refund/Possession/ return of principal amount/interest. (relates to a housing category)'
            : 'धन वापसी / कब्जा / मूलधन वापसी / ब्याज (आवास श्रेणी हेतु)',
          { bold: true, size: 19, compact: true }
        ),
        createCell(
          cd.hasHousingProject === 'Yes' || cd.category === 'Housing'
            ? cd.refundOrPossession || '_________________________'
            : isEn
            ? 'N/A'
            : 'लागू नहीं (N/A)',
          { size: 19, compact: true }
        ),
      ],
    }),
    new TableRow({
      children: [
        createRichCell(
          [
            p(isEn ? 'Please specify section' : 'लागू कानूनी धारा निर्दिष्ट करें', {
              bold: true,
              size: 19,
              spaceBefore: 20,
              spaceAfter: 20,
              lineSpacing: 220,
            }),
            p(
              isEn
                ? 'Section 35(I) (a)\nSection 35(I) (b)\nSection 35(I) (c)'
                : 'धारा 35(1)(a)\nधारा 35(1)(b)\nधारा 35(1)(c)',
              { size: 18, spaceBefore: 10, spaceAfter: 20, lineSpacing: 220 }
            ),
          ],
          { compact: true }
        ),
        createCell(
          cd.section ||
            (cd.sectionsList && cd.sectionsList.length > 0
              ? cd.sectionsList.join(', ')
              : isEn
              ? 'Section 35(I) (a)'
              : 'धारा 35(1)(a)'),
          { bold: true, size: 19, compact: true }
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'If the consumer dispute relates to a housing or land development project, details of the pending Consumer Complaint(s), if any, in respect of the same project.'
            : 'यदि उपभोक्ता विवाद आवास अथवा भूमि विकास परियोजना से संबंधित है, तो उसी प्रोजेक्ट के संबंध में लंबित अन्य परिवादों का विवरण (यदि कोई हो)।',
          { bold: true, size: 19, compact: true }
        ),
        createCell(cd.pendingHousingComplaints || (isEn ? 'N/A' : 'लागू नहीं (N/A)'), { size: 19, compact: true }),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Details of any pending/disposed of Consumer Complaint, if any, involving identical question of law.'
            : 'समान कानूनी प्रश्न वाले किसी अन्य लंबित / निस्तारित परिवाद का विवरण (यदि कोई हो)।',
          { bold: true, size: 19, compact: true }
        ),
        createCell(cd.pendingIdenticalLaw || (isEn ? 'None' : 'कोई नहीं (N/A)'), { size: 19, compact: true }),
      ],
    }),
    new TableRow({
      children: [
        createCell(isEn ? 'Date of cause of action.' : 'वाद कारण उत्पन्न होने की तिथि।', {
          bold: true,
          size: 19,
          compact: true,
        }),
        createCell(cd.dateOfCauseOfAction || '—', { size: 19, compact: true }),
      ],
    }),
    new TableRow({
      children: [
        createCell(isEn ? 'State of cause of action.' : 'वाद कारण का राज्य (State)।', {
          bold: true,
          size: 19,
          compact: true,
        }),
        createCell(cd.stateOfCauseOfAction || primaryComplainant.state || '—', { size: 19, compact: true }),
      ],
    }),
    new TableRow({
      children: [
        createCell(isEn ? 'District of cause of action.' : 'वाद कारण का जिला (District)।', {
          bold: true,
          size: 19,
          compact: true,
        }),
        createCell(cd.districtOfCauseOfAction || primaryComplainant.district || '—', { size: 19, compact: true }),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Delay, if any, computing the period of limitation, from the date of cause of action.'
            : 'वाद कारण की तिथि से परिसीमा अवधि (2 वर्ष) की गणना में विलंब (यदि कोई हो)।',
          { bold: true, size: 19, compact: true }
        ),
        createCell(limitationDelayText, { size: 19, compact: true }),
      ],
    }),
  ];

  mainChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: BLACK_TABLE_BORDERS,
      rows: proforma1Rows,
    }),
    pageFooterParagraph(
      isEn ? `Page ${1 + offset} of ${totalPages}` : `पृष्ठ ${1 + offset} / ${totalPages}`
    ),
    new Paragraph({ children: [new PageBreak()] })
  );

  // =========================================================================
  // 2. PROFORMA PART 2 (EXACT 6 ROWS + VERIFICATION MATCHING PDF PAGE 2)
  // =========================================================================
  const proforma2AdvocateCell: Paragraph[] = !hasAdvocate
    ? [
        p(
          isEn
            ? 'N/A (Filed in Person — No Advocate engaged)'
            : 'लागू नहीं (व्यक्तिगत रूप से परिवादी द्वारा दायर — बिना अधिवक्ता)',
          { bold: true, size: 20, spaceBefore: 30, spaceAfter: 30, lineSpacing: 230 }
        ),
      ]
    : [
        p(cd.advocateName || '_________________________', { bold: true, size: 20, spaceBefore: 30, spaceAfter: 15, lineSpacing: 225 }),
        ...(cd.advocateEnrolmentNo
          ? [
              p(`${isEn ? 'Enrolment No.: ' : 'नामांकन सं.: '}${cd.advocateEnrolmentNo}`, {
                size: 19,
                spaceBefore: 10,
                spaceAfter: 15,
                lineSpacing: 225,
              }),
            ]
          : []),
        p(cd.advocateAddress || (isEn ? 'Advocate, District Court' : 'अधिवक्ता, जिला न्यायालय'), {
          size: 19,
          spaceBefore: 10,
          spaceAfter: 15,
          lineSpacing: 225,
        }),
        ...(cd.advocatePhone ? [p(`${isEn ? 'Mob: ' : 'मो.: '}${cd.advocatePhone}`, { size: 19, spaceBefore: 10, spaceAfter: 15, lineSpacing: 225 })] : []),
        ...(cd.advocateEmail ? [p(`${isEn ? 'Email: ' : 'ईमेल: '}${cd.advocateEmail}`, { size: 19, spaceBefore: 10, spaceAfter: 25, lineSpacing: 225 })] : []),
      ];

  const proforma2Rows: TableRow[] = [
    new TableRow({
      children: [
        createCell(isEn ? 'CONSUMER COMPLAINT No.' : 'उपभोक्ता परिवाद संख्या:', { bold: true, widthPercent: 50 }),
        createRichCell(
          [
            pRuns([
              cd.complaintNo
                ? { text: cd.complaintNo, bold: true, underline: true, size: 20 }
                : { text: '................................', bold: true, size: 20 },
              { text: ` ${isEn ? `OF ${currentFilingYear}` : `वर्ष ${currentFilingYear}`}`, bold: true, size: 20 },
            ]),
          ],
          { widthPercent: 50 }
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'In case of any delay, whether any application for condonation of delay in filing the Consumer Complaint is filed, is attached, with Notarised affidavit.'
            : 'विलंब की स्थिति में, क्या परिवाद दाखिल करने में हुए विलंब की माफी हेतु नोटरीकृत शपथ पत्र सहित आवेदन संलग्न है?',
          { bold: true }
        ),
        createCell(
          cd.condonationApplicationAttached === 'Yes'
            ? isEn
              ? 'Yes (Attached with Notarised affidavit)'
              : 'हाँ (नोटरीकृत शपथ पत्र सहित संलग्न है)'
            : cd.condonationApplicationAttached === 'No'
            ? isEn
              ? 'No'
              : 'नहीं'
            : isEn
            ? 'N/A'
            : 'लागू नहीं (N/A)'
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Whether the documents filed are attested true copies?'
            : 'क्या प्रस्तुत किए गए दस्तावेज सत्यापित सत्य प्रतिलिपि (Attested True Copies) हैं?',
          { bold: true }
        ),
        createCell(cd.documentsAttestedTrueCopies === 'No' ? (isEn ? 'No' : 'नहीं') : isEn ? 'Yes' : 'हाँ', {
          bold: true,
        }),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Whether English translations of all the documents in vernacular, are filed?'
            : 'क्या प्रादेशिक भाषा के सभी दस्तावेजों का अनुवाद संलग्न किया गया है?',
          { bold: true }
        ),
        createCell(cd.englishTranslationsFiled === 'Yes' ? (isEn ? 'Yes' : 'हाँ') : isEn ? 'N/A' : 'लागू नहीं (N/A)'),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Telephone Number (s) (Landline as well as Mobile) and e-mail address, are filed?'
            : 'क्या दूरभाष नंबर (लैंडलाइन अथवा मोबाइल) एवं ई-मेल पता दर्ज किया गया है?',
          { bold: true }
        ),
        createCell(cd.phoneEmailFiled === 'No' ? (isEn ? 'No' : 'नहीं') : isEn ? 'Yes' : 'हाँ', { bold: true }),
      ],
    }),
    new TableRow({
      children: [
        createCell(
          isEn
            ? 'Name, address, telephone Nos. (Landline as well as Mobile) and e-mail address of the Advocate for the Complainant.'
            : 'परिवादी के अधिवक्ता का नाम, पता, दूरभाष / मोबाइल नंबर एवं ई-मेल पता।',
          { bold: true }
        ),
        createRichCell(proforma2AdvocateCell),
      ],
    }),
  ];

  mainChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: BLACK_TABLE_BORDERS,
      rows: proforma2Rows,
    }),
    p(isEn ? 'VERIFICATION' : 'सत्यापन (VERIFICATION)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 24,
      spaceBefore: 360,
      spaceAfter: 180,
    }),
    pRuns(
      hasAdvocate && cd.advocateName?.trim()
        ? isEn
          ? [
              { text: 'I, ', size: 24 },
              fillRun(cd.advocateName.trim(), 35),
              {
                text: ', Counsel for the Complainant, above mentioned, do hereby verify that the information provided herein above is true and complete in all respects and nothing material has been concealed therefrom.',
                size: 24,
              },
            ]
          : [
              { text: 'मैं, ', size: 24 },
              fillRun(cd.advocateName.trim(), 35),
              {
                text: ', परिवादी के अधिवक्ता, सत्यनिष्ठापूर्वक सत्यापित करता/करती हूँ कि उपरोक्त प्रपत्र में दी गई समस्त जानकारी मेरे निजी ज्ञान एवं विश्वास के अनुसार सभी प्रकार से सत्य व पूर्ण है तथा इसमें कोई भी सारवान तथ्य छिपाया नहीं गया है।',
                size: 24,
              },
            ]
        : isEn
        ? [
            { text: 'I, ', size: 24 },
            fillRun(primaryComplainant.name, 35),
            {
              text: ', the Complainant/Counsel/Authorised Representative, above mentioned, do hereby verify that the information provided herein above is true and complete in all respects and nothing material has been concealed therefrom.',
              size: 24,
            },
          ]
        : [
            { text: 'मैं, ', size: 24 },
            fillRun(primaryComplainant.name, 35),
            {
              text: ', उपरोक्त नामित परिवादी / अधिवक्ता / अधिकृत प्रतिनिधि, सत्यनिष्ठापूर्वक सत्यापित करता/करती हूँ कि उपरोक्त प्रपत्र में दी गई समस्त जानकारी मेरे निजी ज्ञान एवं विश्वास के अनुसार सभी प्रकार से सत्य व पूर्ण है तथा इसमें कोई भी सारवान तथ्य छिपाया नहीं गया है।',
              size: 24,
            },
          ],
      { align: AlignmentType.JUSTIFIED, spaceBefore: 100, spaceAfter: 480 }
    ),
    pRuns(
      [
        { text: '......................................................\n', color: '475569', size: 22 },
        ...(hasAdvocate && cd.advocateName?.trim()
          ? [
              { text: `${cd.advocateName.trim()}\n`, bold: true, size: 23 },
              {
                text: isEn
                  ? 'Signature of Counsel for the Complainant'
                  : 'हस्ताक्षर अधिवक्ता (परिवादी की ओर से)',
                bold: true,
                size: 23,
              },
            ]
          : [
              {
                text: isEn
                  ? 'Signature of the Complainant/\nCounsel / Authorised Representative'
                  : 'हस्ताक्षर परिवादी /\nअधिवक्ता / अधिकृत प्रतिनिधि',
                bold: true,
                size: 23,
              },
            ]),
      ],
      { align: AlignmentType.RIGHT, spaceBefore: 240, spaceAfter: 160 }
    ),
    pageFooterParagraph(isEn ? `Page ${2 + offset} of ${totalPages}` : `पृष्ठ ${2 + offset} / ${totalPages}`),
    new Paragraph({ children: [new PageBreak()] })
  );

  // =========================================================================
  // 3. LIST OF DATES & EVENTS (PAGE 3)
  // =========================================================================
  mainChildren.push(
    p(isEn ? 'Before,' : 'समक्ष,', { size: 24, spaceBefore: 0, spaceAfter: 80 }),
    p(
      isEn
        ? `The Court of learned President & Members,\n${commissionTitle}\n${commissionPlace}.`
        : `माननीय अध्यक्ष एवं सदस्यगण का न्यायालय,\n${commissionTitle}\n${commissionPlace}.`,
      { size: 24, indentLeft: 720, spaceBefore: 0, spaceAfter: 180 }
    ),
    pRuns(
      isEn
        ? [
            { text: 'Complaint Case No. -: ', bold: true, size: 24 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 24 }
              : { text: '...........', bold: true, size: 24 },
            { text: ` / ${currentFilingYear}`, bold: true, size: 24 },
          ]
        : [
            { text: 'उपभोक्ता परिवाद वाद संख्या: ', bold: true, size: 24 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 24 }
              : { text: '...........', bold: true, size: 24 },
            { text: ` / ${currentFilingYear}`, bold: true, size: 24 },
          ],
      { align: AlignmentType.CENTER, spaceAfter: 180 }
    ),
    pRuns(
      [
        {
          text: `${primaryComplainant.name || '___________________________________'}${
            data.complainants.length > 1
              ? isEn
                ? ` & ${data.complainants.length - 1} Others`
                : ` एवं ${data.complainants.length - 1} अन्य`
              : ''
          }   `,
          bold: true,
          underline: true,
          size: 24,
        },
        { text: isEn ? '...........................Complainant.' : '...........................परिवादी', bold: true, size: 24 },
      ],
      { spaceAfter: 80 }
    ),
    p(isEn ? 'V/s' : 'बनाम', { bold: true, align: AlignmentType.CENTER, size: 24, spaceAfter: 80 }),
    pRuns(
      [
        {
          text: `${primaryOp.name || '___________________________________'}${opSuffix(data.oppositeParties, isEn)}   `,
          bold: true,
          underline: true,
          size: 24,
        },
        { text: isEn ? '...............O.Ps.' : '...............विपक्षीगण', bold: true, size: 24 },
      ],
      { spaceAfter: 200 }
    ),
    p(isEn ? 'Date of Events' : 'घटनाओं एवं महत्वपूर्ण तिथियों का विवरण (List of Dates & Events)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 24,
      spaceAfter: 140,
    })
  );

  const eventRows: TableRow[] = [
    new TableRow({
      children: [
        createCell(isEn ? 'S.No.' : 'क्र.सं.', {
          bold: true,
          widthPercent: 12,
          align: AlignmentType.CENTER,
          bgColor: 'F8FAFC',
        }),
        createCell(isEn ? 'Particulars / Description of Event' : 'घटना का विवरण', {
          bold: true,
          widthPercent: 64,
          bgColor: 'F8FAFC',
        }),
        createCell(isEn ? 'Date' : 'दिनांक', {
          bold: true,
          widthPercent: 24,
          align: AlignmentType.CENTER,
          bgColor: 'F8FAFC',
        }),
      ],
    }),
  ];

  if (data.events.length > 0) {
    data.events.forEach((evt, idx) => {
      eventRows.push(
        new TableRow({
          children: [
            createCell(`${idx + 1}.`, { bold: true, align: AlignmentType.CENTER }),
            createCell(evt.description || '______________________________'),
            createCell(evt.date || '__________', { bold: true, align: AlignmentType.CENTER }),
          ],
        })
      );
    });
  } else {
    eventRows.push(
      new TableRow({
        children: [
          createCell('1.', { align: AlignmentType.CENTER }),
          createCell(isEn ? 'Event description / Commencement date' : 'घटना का विवरण / आरंभ तिथि'),
          createCell('', { align: AlignmentType.CENTER }),
        ],
      }),
      new TableRow({
        children: [
          createCell('2.', { align: AlignmentType.CENTER }),
          createCell(isEn ? 'Date on which grievance / cause of action arose' : 'विवाद / वाद कारण उत्पन्न होने की तिथि'),
          createCell('', { align: AlignmentType.CENTER }),
        ],
      }),
      new TableRow({
        children: [
          createCell('3.', { align: AlignmentType.CENTER }),
          createCell(isEn ? 'Legal notice / communication date' : 'कानूनी नोटिस / पत्राचार की तिथि'),
          createCell('', { align: AlignmentType.CENTER }),
        ],
      })
    );
  }

  mainChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: BLACK_TABLE_BORDERS,
      rows: eventRows,
    }),
    pRuns(
      [
        { text: '.................................\n', color: '475569', size: 22 },
        {
          text: hasAdvocate
            ? isEn
              ? 'Signature of Advocate'
              : 'हस्ताक्षर अधिवक्ता'
            : isEn
            ? 'Signature of Complainant'
            : 'हस्ताक्षर परिवादी',
          bold: true,
          size: 24,
        },
      ],
      { align: AlignmentType.RIGHT, spaceBefore: 360, spaceAfter: 160 }
    ),
    pageFooterParagraph(isEn ? `Page ${3 + offset} of ${totalPages}` : `पृष्ठ ${3 + offset} / ${totalPages}`),
    new Paragraph({ children: [new PageBreak()] })
  );

  // =========================================================================
  // 4. MEMO OF PARTIES (PAGE 4)
  // =========================================================================
  mainChildren.push(
    p(isEn ? 'In,' : 'समक्ष,', { size: 24, spaceBefore: 0, spaceAfter: 80 }),
    p(
      isEn
        ? `The Court of learned President & Member,\n${commissionTitle}\n${commissionPlace}.`
        : `माननीय अध्यक्ष एवं सदस्यगण का न्यायालय,\n${commissionTitle}\n${commissionPlace}.`,
      { size: 24, indentLeft: 720, spaceBefore: 0, spaceAfter: 180 }
    ),
    pRuns(
      isEn
        ? [
            { text: 'Complaint Case No.:- ', bold: true, size: 24 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 24 }
              : { text: '...........', bold: true, size: 24 },
            { text: ` / ${currentFilingYear}`, bold: true, size: 24 },
          ]
        : [
            { text: 'उपभोक्ता परिवाद वाद संख्या: ', bold: true, size: 24 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 24 }
              : { text: '...........', bold: true, size: 24 },
            { text: ` / ${currentFilingYear}`, bold: true, size: 24 },
          ],
      { align: AlignmentType.CENTER, spaceAfter: 180 }
    ),
    p(isEn ? 'MEMO OF PARTIES' : 'पक्षकारों का ज्ञापन (MEMO OF PARTIES)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 25,
      spaceAfter: 200,
    })
  );

  data.complainants.forEach((c, i) => {
    mainChildren.push(
      pRuns(
        isEn
          ? [
              fillRun(c.name, 35),
              { text: `, ${c.relationType || 'W/O'}- `, size: 24 },
              fillRun(c.parentName, 25),
              { text: ',\nResident of Village- ', size: 24 },
              fillRun(c.village, 20),
              { text: ', P.O.- ', size: 24 },
              fillRun(c.po, 10),
              { text: ', P.S.- ', size: 24 },
              fillRun(c.ps, 10),
              { text: '\nPin Code ', size: 24 },
              fillRun(c.pinCode, 10),
              { text: ' at present ', size: 24 },
              fillRun(c.presentAddress || c.village, 25),
              { text: '\nP.O.- ', size: 24 },
              fillRun(c.po, 10),
              { text: ', P.S.- ', size: 24 },
              fillRun(c.ps, 10),
              { text: ', District – ', size: 24 },
              fillRun(c.district, 20),
              { text: c.state ? `, ${c.state}` : '', size: 24 },
            ]
          : [
              fillRun(c.name, 35),
              { text: `, ${formatRelation(c.relationType, false)}- `, size: 24 },
              fillRun(c.parentName, 25),
              { text: ',\nनिवासी ग्राम/मोहल्ला- ', size: 24 },
              fillRun(c.village, 20),
              { text: ', डाकघर- ', size: 24 },
              fillRun(c.po, 10),
              { text: ', थाना- ', size: 24 },
              fillRun(c.ps, 10),
              { text: '\nपिन कोड ', size: 24 },
              fillRun(c.pinCode, 10),
              { text: ', वर्तमान पता- ', size: 24 },
              fillRun(c.presentAddress || c.village, 25),
              { text: '\nडाकघर- ', size: 24 },
              fillRun(c.po, 10),
              { text: ', थाना- ', size: 24 },
              fillRun(c.ps, 10),
              { text: ', जिला – ', size: 24 },
              fillRun(c.district, 20),
              { text: c.state ? `, ${c.state}` : '', size: 24 },
            ],
        { spaceAfter: 60 }
      ),
      p(
        isEn
          ? `.......................... Complainant${data.complainants.length > 1 ? ` No. ${i + 1}` : ''}`
          : `.......................... परिवादी${data.complainants.length > 1 ? ` संख्या ${i + 1}` : ''}`,
        { bold: true, align: AlignmentType.RIGHT, size: 24, spaceBefore: 0, spaceAfter: 140 }
      )
    );
  });

  mainChildren.push(
    p(isEn ? 'VERSUS' : 'बनाम (VERSUS)', {
      bold: true,
      align: AlignmentType.CENTER,
      size: 24,
      spaceBefore: 140,
      spaceAfter: 160,
    })
  );

  data.oppositeParties.forEach((op, i) => {
    mainChildren.push(
      pRuns([{ text: `(${toRoman(i + 1)}) `, bold: true, size: 24 }, fillRun(op.name, 40)], {
        spaceBefore: 40,
        spaceAfter: 30,
      }),
      pRuns(
        [
          { text: isEn ? 'through its ' : 'द्वारा इसके ', size: 24 },
          fillRun(op.through || (isEn ? 'Authorized Signatory' : 'शाखा प्रबंधक / अधिकृत हस्ताक्षरकर्ता'), 25),
          { text: isEn ? ', situated at' : ', स्थित-', size: 24 },
        ],
        { indentLeft: 360, spaceBefore: 0, spaceAfter: 30 }
      ),
      pRuns([fillRun(op.address, 40)], { indentLeft: 360, spaceBefore: 0, spaceAfter: 100 })
    );
  });

  mainChildren.push(
    p(isEn ? '.......................... O.Ps' : '.......................... विपक्षीगण (O.Ps)', {
      bold: true,
      align: AlignmentType.RIGHT,
      size: 24,
      spaceBefore: 80,
      spaceAfter: 160,
    }),
    pageFooterParagraph(isEn ? `Page ${4 + offset} of ${totalPages}` : `पृष्ठ ${4 + offset} / ${totalPages}`),
    new Paragraph({ children: [new PageBreak()] })
  );

  // =========================================================================
  // 5. CONSUMER COMPLAINT PETITION (SECTION 35 CPA 2019)
  // =========================================================================
  mainChildren.push(
    p(
      isEn ? 'IN THE COURT OF THE LEARNED PRESIDENT AND MEMBER,' : 'समक्ष माननीय अध्यक्ष एवं सदस्यगण का न्यायालय,',
      { bold: true, align: AlignmentType.CENTER, size: 24, spaceBefore: 0, spaceAfter: 30 }
    ),
    p(`${commissionTitle}, ${commissionPlace}`, {
      bold: true,
      align: AlignmentType.CENTER,
      size: 23,
      spaceBefore: 0,
      spaceAfter: 80,
    }),
    pRuns(
      isEn
        ? [
            { text: 'Consumer Complaint Case No. ', bold: true, size: 22 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 22 }
              : { text: '____________', bold: true, size: 22 },
            { text: ` of ${currentFilingYear}`, bold: true, size: 22 },
          ]
        : [
            { text: 'उपभोक्ता परिवाद वाद संख्या: ', bold: true, size: 22 },
            cd.complaintNo
              ? { text: cd.complaintNo, bold: true, underline: true, size: 22 }
              : { text: '____________', bold: true, size: 22 },
            { text: ` वर्ष ${currentFilingYear}`, bold: true, size: 22 },
          ],
      { align: AlignmentType.CENTER, spaceAfter: 80 }
    ),
    p(
      isEn
        ? 'Complaint under Section 35 of the Consumer Protection Act, 2019'
        : 'उपभोक्ता संरक्षण अधिनियम, 2019 की धारा 35 के अंतर्गत परिवाद पत्र',
      { bold: true, underline: true, align: AlignmentType.CENTER, size: 23, spaceAfter: 140 }
    ),
    pRuns(
      isEn
        ? [
            fillRun(primaryComplainant.name, 35),
            { text: `, ${formatRelation(primaryComplainant.relationType, true)} `, size: 22 },
            fillRun(primaryComplainant.parentName, 20),
            { text: ', Permanent resident of Village - ', size: 22 },
            fillRun(primaryComplainant.village, 20),
            { text: ', P.O. - ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', P.S. - ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', District - ', size: 22 },
            fillRun(primaryComplainant.district, 20),
            { text: '; at present residing at ', size: 22 },
            fillRun(primaryComplainant.presentAddress || primaryComplainant.village, 20),
            { text: ', P.O. - ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', P.S. - ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', District - ', size: 22 },
            fillRun(primaryComplainant.district, 20),
            { text: '.', size: 22 },
          ]
        : [
            fillRun(primaryComplainant.name, 35),
            { text: `, ${formatRelation(primaryComplainant.relationType, false)} `, size: 22 },
            fillRun(primaryComplainant.parentName, 20),
            { text: ', स्थायी निवासी ग्राम/मोहल्ला - ', size: 22 },
            fillRun(primaryComplainant.village, 20),
            { text: ', डाकघर - ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', थाना - ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', जिला - ', size: 22 },
            fillRun(primaryComplainant.district, 20),
            { text: '; वर्तमान पता - ', size: 22 },
            fillRun(primaryComplainant.presentAddress || primaryComplainant.village, 20),
            { text: ', डाकघर - ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', थाना - ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', जिला - ', size: 22 },
            fillRun(primaryComplainant.district, 20),
            { text: '।', size: 22 },
          ],
      { spaceAfter: 30 }
    ),
    p(isEn ? '...........Complainant' : '...........परिवादी', {
      bold: true,
      align: AlignmentType.RIGHT,
      size: 22,
      spaceBefore: 0,
      spaceAfter: 80,
    }),
    p(isEn ? 'VERSUS' : 'बनाम (VERSUS)', { bold: true, align: AlignmentType.CENTER, size: 23, spaceAfter: 80 })
  );

  data.oppositeParties.forEach((op, idx) => {
    mainChildren.push(
      pRuns([{ text: `${idx + 1}. `, bold: true, size: 22 }, fillRun(op.name, 40)], { spaceAfter: 20 }),
      pRuns(
        [
          { text: isEn ? 'Through its ' : 'द्वारा इसके ', size: 22 },
          fillRun(op.through || (isEn ? 'Authorized Signatory' : 'शाखा प्रबंधक / अधिकृत हस्ताक्षरकर्ता'), 25),
          { text: isEn ? ', Situated at ' : ', स्थित: ', size: 22 },
          fillRun(op.address, 35),
        ],
        { indentLeft: 300, spaceBefore: 0, spaceAfter: 20 }
      ),
      p(isEn ? `.........Opposite Party No. ${idx + 1}` : `.........विपक्षी संख्या ${idx + 1}`, {
        bold: true,
        align: AlignmentType.RIGHT,
        size: 22,
        spaceBefore: 0,
        spaceAfter: 60,
      })
    );
  });

  // Consideration & Claimed Amounts
  mainChildren.push(
    p(
      isEn
        ? '1. CONSIDERATION AMOUNT PAID FOR THE PURPOSE OF ASSESSING COURT FEES:-'
        : '1. न्यायालय फीस निर्धारण हेतु भुगतान की गई प्रतिफल राशि:-',
      { bold: true, underline: true, spaceBefore: 120, spaceAfter: 30 }
    ),
    pRuns(
      [
        { text: isEn ? 'Rs. ' : 'रु. ', size: 22 },
        fillRun(considerationDisplay, 12),
        { text: `/- (${isEn ? 'Rupees ' : 'अक्षरे '}`, size: 22 },
        fillRun(considerationWordsDisplay, 25),
        { text: `${isEn ? ' only' : ' रुपये मात्र'}).`, size: 22 },
      ],
      { spaceBefore: 0, spaceAfter: 80 }
    ),
    pRuns(
      [
        { text: isEn ? '2. Claimed Amount:- ' : '2. कुल दावा राशि:- ', bold: true, size: 22 },
        { text: isEn ? 'Rs. ' : 'रु. ', size: 22 },
        fillRun(claimedDisplay, 12),
        { text: `/- (${isEn ? 'Rupees ' : 'अक्षरे '}`, size: 22 },
        fillRun(claimedWordsDisplay, 25),
        { text: `${isEn ? ' only' : ' रुपये मात्र'}), `, size: 22 },
        { text: isEn ? 'together with interest @ ' : 'ब्याज सहित @ ', size: 22 },
        fillRun(cd.interestRate || '12', 4),
        {
          text: isEn
            ? '% per annum from the date of filing of this complaint, i.e., filing of complaint, till the date of actual payment.'
            : '% प्रति वर्ष परिवाद दाखिल करने की तिथि से वास्तविक भुगतान होने तक।',
          size: 22,
        },
      ],
      { spaceAfter: 60 }
    )
  );

  if (cd.valueOfGoods || cd.considerationAmount || cd.compensationAmount || cd.litigationAmount) {
    if (cd.valueOfGoods) {
      mainChildren.push(
        pRuns(
          [
            { text: isEn ? '(a) Value of Goods / Disputed Amount: ' : '(a) माल / सेवा का मूल्य / विवादित राशि: ', bold: true, size: 21 },
            {
              text: `${isEn ? 'Rs. ' : 'रु. '}${cd.valueOfGoods}/- (${isEn ? 'Rupees ' : 'अक्षरे '}${valueOfGoodsWordsDisplay}${
                isEn ? ' only' : ' रुपये मात्र'
              })`,
              size: 21,
            },
          ],
          { indentLeft: 300, spaceBefore: 10, spaceAfter: 20 }
        )
      );
    }
    if (cd.considerationAmount || cd.compensationAmount) {
      mainChildren.push(
        pRuns(
          [
            { text: isEn ? '(b) Compensation Claimed: ' : '(b) क्षतिपूर्ति / प्रतिफल राशि: ', bold: true, size: 21 },
            {
              text: `${isEn ? 'Rs. ' : 'रु. '}${compDisplay}/- (${isEn ? 'Rupees ' : 'अक्षरे '}${compWordsDisplay}${
                isEn ? ' only' : ' रुपये मात्र'
              })`,
              size: 21,
            },
          ],
          { indentLeft: 300, spaceBefore: 10, spaceAfter: 20 }
        )
      );
    }
    if (cd.litigationAmount) {
      mainChildren.push(
        pRuns(
          [
            { text: isEn ? '(c) Litigation Amount: ' : '(c) मुकदमेबाजी एवं कानूनी खर्च: ', bold: true, size: 21 },
            {
              text: `${isEn ? 'Rs. ' : 'रु. '}${cd.litigationAmount}/- (${isEn ? 'Rupees ' : 'अक्षरे '}${litigationWordsDisplay}${
                isEn ? ' only' : ' रुपये मात्र'
              })`,
              size: 21,
            },
          ],
          { indentLeft: 300, spaceBefore: 10, spaceAfter: 60 }
        )
      );
    }
  }

  // Evidence & Witnesses
  mainChildren.push(
    pRuns(
      [
        { text: isEn ? '3. EVIDENCE & WITNESSES: - ' : '3. साक्ष्य एवं गवाह: - ', bold: true, size: 22 },
        {
          text: isEn
            ? 'As stated below and as per the documents annexed herewith.'
            : 'यथा संलग्न दस्तावेजों एवं नीचे दिए गए विवरण के अनुसार।',
          size: 22,
        },
      ],
      { spaceAfter: 40 }
    )
  );

  if (validAnnexures.length > 0) {
    validAnnexures.forEach((ann, idx) => {
      mainChildren.push(
        pRuns(
          [
            { text: `${ann.annexureNo || (isEn ? `Annexure-${idx + 1}` : `संलग्नक-${idx + 1}`)}: `, bold: true, size: 22 },
            { text: ann.title || '', size: 22 },
          ],
          { indentLeft: 300, spaceBefore: 10, spaceAfter: 25 }
        )
      );
    });
  } else {
    mainChildren.push(
      p('Annexure-1: _______________________________________________', {
        indentLeft: 300,
        spaceBefore: 10,
        spaceAfter: 30,
      })
    );
  }

  // Witnesses in favour of complainant (matching LegalPages.tsx)
  mainChildren.push(
    p(
      isEn
        ? 'WITNESSES IN FAVOUR OF THE COMPLAINANT:-'
        : 'परिवादी के पक्ष में गवाह (WITNESSES IN FAVOUR OF THE COMPLAINANT):-',
      { bold: true, underline: true, spaceBefore: 100, spaceAfter: 30 }
    )
  );
  resolvedWitnesses.forEach((w, idx) => {
    mainChildren.push(
      p(`${idx + 1}. ${w}`, { bold: true, indentLeft: 300, spaceBefore: 10, spaceAfter: 25 })
    );
  });

  mainChildren.push(
    p(
      isEn
        ? 'MOST RESPECTFULLY\nSHOWETH:-'
        : 'सादर निवेदन निम्नवत प्रस्तुत है\n(MOST RESPECTFULLY SHOWETH):-',
      { bold: true, size: 23, spaceBefore: 120, spaceAfter: 80 }
    )
  );

  factsList.forEach((fact) => {
    mainChildren.push(
      p(fact, { align: AlignmentType.JUSTIFIED, indentFirstLine: 720, spaceBefore: 30, spaceAfter: 90 })
    );
  });

  // Prayer
  mainChildren.push(
    p(isEn ? 'PRAYER' : 'प्रार्थना (PRAYER)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 24,
      spaceBefore: 140,
      spaceAfter: 80,
    }),
    p(
      isEn
        ? "It is, therefore, most respectfully prayed that this Hon'ble District Consumer Disputes Redressal Commission may graciously be pleased to:"
        : 'अतः माननीय जिला उपभोक्ता विवाद प्रतितोष आयोग से सादर सविनय प्रार्थना है कि न्यायहित में कृपापूर्वक निम्न आदेश पारित करने की कृपा की जाए:',
      { align: AlignmentType.JUSTIFIED, spaceAfter: 80 }
    )
  );

  if (resolvedPrayer.isCustomText) {
    mainChildren.push(p(resolvedPrayer.customText, { align: AlignmentType.JUSTIFIED, spaceAfter: 100 }));
  } else {
    resolvedPrayer.clauses.forEach((clauseText, idx) => {
      mainChildren.push(
        pRuns(
          [
            { text: `(${toRoman(idx + 1)}) `, bold: true, size: 22 },
            { text: clauseText, size: 22 },
          ],
          { indentLeft: 180, spaceBefore: 20, spaceAfter: 70 }
        )
      );
    });
  }

  mainChildren.push(
    p(
      isEn
        ? 'AND FOR THIS ACT OF KINDNESS, THE COMPLAINANT AS\nIN DUTY BOUND SHALL EVER PRAY.'
        : 'एवं इस कृपा कार्य हेतु परिवादी सदा कर्तव्यबद्ध व\nप्रार्थनारत रहेगा।',
      { bold: true, align: AlignmentType.CENTER, size: 23, spaceBefore: 100, spaceAfter: 100 }
    )
  );

  // Prayer Place/Date & Signature (2-column matching PDF)
  const prayerSigLeft = [
    pRuns([
      { text: isEn ? 'Place: ' : 'स्थान: ', size: 22 },
      fillRun(data.verificationPlace || primaryComplainant.district, 20),
    ]),
    pRuns([
      { text: isEn ? 'Date: ' : 'दिनांक: ', size: 22 },
      fillRun(data.verificationDate, 15),
    ]),
  ];

  const prayerSigRight: Paragraph[] = [
    p('...................................................', {
      align: AlignmentType.CENTER,
      size: 21,
      spaceBefore: 40,
      spaceAfter: 10,
    }),
  ];
  if (hasAdvocate) {
    prayerSigRight.push(
      p(isEn ? 'Advocate Signature' : 'अधिवक्ता के हस्ताक्षर', { bold: true, align: AlignmentType.CENTER, spaceBefore: 10, spaceAfter: 10 }),
      pRuns([{ text: '(' }, fillRun(cd.advocateName, 25), { text: ')' }], { align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 0 })
    );
  } else {
    prayerSigRight.push(
      p(isEn ? 'Complainant Signature' : 'परिवादी के हस्ताक्षर', {
        bold: true,
        align: AlignmentType.CENTER,
        size: 21,
        spaceBefore: 10,
        spaceAfter: 10,
      }),
      pRuns([{ text: '(' }, fillRun(primaryComplainant.name, 25), { text: ')' }], { align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 0 })
    );
  }

  mainChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_TABLE_BORDERS,
      rows: [
        new TableRow({
          children: [
            createRichCell(prayerSigLeft, { widthPercent: 45, borderless: true, verticalAlign: VerticalAlignTable.BOTTOM }),
            createRichCell(prayerSigRight, { widthPercent: 55, borderless: true, verticalAlign: VerticalAlignTable.BOTTOM }),
          ],
        }),
      ],
    }),
    // Verification (pageBreakBefore if Sheet 3 in LegalPages)
    p(isEn ? 'VERIFICATION' : 'सत्यापन (VERIFICATION)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 24,
      spaceBefore: 160,
      spaceAfter: 80,
      pageBreakBefore: !verificationOnSheet2,
    }),
    pRuns(
      isEn
        ? [
            { text: 'I, ', size: 22 },
            fillRun(primaryComplainant.name, 35),
            { text: `, ${formatRelation(primaryComplainant.relationType, true)} `, size: 22 },
            fillRun(primaryComplainant.parentName, 20),
            { text: ', resident of Village ', size: 22 },
            fillRun(primaryComplainant.village, 18),
            { text: ', P.O. ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', P.S. ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', District ', size: 22 },
            fillRun(primaryComplainant.district, 18),
            { text: ', at present ', size: 22 },
            fillRun(primaryComplainant.presentAddress || primaryComplainant.village, 20),
            { text: ', P.O. ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', P.S. ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', District ', size: 22 },
            fillRun(primaryComplainant.district, 18),
            {
              text: `, the above-named complainant, do hereby verify that the statements made in paragraphs 1 to ${paraCount} of the accompanying complaint are true and correct to my personal knowledge, information and belief and the records of the case, and that nothing material has been concealed or suppressed therefrom.`,
              size: 22,
            },
          ]
        : [
            { text: 'मैं, ', size: 22 },
            fillRun(primaryComplainant.name, 35),
            { text: `, ${formatRelation(primaryComplainant.relationType, false)} `, size: 22 },
            fillRun(primaryComplainant.parentName, 20),
            { text: ', निवासी ग्राम/मोहल्ला ', size: 22 },
            fillRun(primaryComplainant.village, 18),
            { text: ', डाकघर ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', थाना ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', जिला ', size: 22 },
            fillRun(primaryComplainant.district, 18),
            { text: ', वर्तमान पता ', size: 22 },
            fillRun(primaryComplainant.presentAddress || primaryComplainant.village, 20),
            { text: ', डाकघर ', size: 22 },
            fillRun(primaryComplainant.po, 10),
            { text: ', थाना ', size: 22 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', जिला ', size: 22 },
            fillRun(primaryComplainant.district, 18),
            {
              text: `, उपरोक्त नामित परिवादी, सत्यनिष्ठापूर्वक सत्यापित करता/करती हूँ कि संलग्न परिवाद पत्र के प्रस्तर 1 से ${paraCount} में वर्णित समस्त कथन मेरे निजी ज्ञान, विश्वास, जानकारी एवं मामले के अभिलेखों के अनुसार सत्य व सही हैं तथा इसमें कोई भी सारवान तथ्य छिपाया अथवा दबाया नहीं गया है।`,
              size: 22,
            },
          ],
      { spaceAfter: 80 }
    ),
    pRuns(
      isEn
        ? [
            { text: 'Verified at ', size: 22 },
            fillRun(data.verificationPlace || primaryComplainant.district, 20),
            { text: ` on this ${verDate.day} day of ${verDate.month || '________________'}, ${verDate.year || currentFilingYear}.`, size: 22 },
          ]
        : [
            { text: `आज दिनांक ${verDate.day} ${verDate.month || '________________'}, ${verDate.year || currentFilingYear} को `, size: 22 },
            fillRun(data.verificationPlace || primaryComplainant.district, 20),
            { text: ' में सत्यापित किया गया।', size: 22 },
          ],
      { spaceAfter: 80 }
    ),
    pRuns(
      [
        { text: '...................................................\n', color: '475569', size: 22 },
        ...(hasAdvocate
          ? [
              { text: isEn ? 'Advocate Signature\n' : 'अधिवक्ता के हस्ताक्षर\n', bold: true, size: 22 },
              { text: '(', size: 22 },
              fillRun(cd.advocateName, 25),
              { text: ')', size: 22 },
            ]
          : [
              { text: isEn ? 'Complainant Signature\n' : 'परिवादी के हस्ताक्षर\n', bold: true, size: 22 },
              { text: '(', size: 22 },
              fillRun(primaryComplainant.name, 25),
              { text: ')', size: 22 },
            ]),
      ],
      { align: AlignmentType.RIGHT, spaceBefore: 60, spaceAfter: 120 }
    ),
    new Paragraph({ children: [new PageBreak()] })
  );

  // =========================================================================
  // 6. AFFIDAVIT IN SUPPORT OF COMPLAINT
  // =========================================================================
  mainChildren.push(
    p(
      isEn ? 'IN THE COURT OF THE LEARNED PRESIDENT AND MEMBER' : 'समक्ष माननीय अध्यक्ष एवं सदस्यगण का न्यायालय',
      { bold: true, align: AlignmentType.CENTER, size: 25, spaceBefore: 0, spaceAfter: 30 }
    ),
    p(`${commissionTitle}, ${commissionPlace}`, {
      bold: true,
      align: AlignmentType.CENTER,
      size: 24,
      spaceBefore: 0,
      spaceAfter: 100,
    }),
    pRuns(
      isEn
        ? [
            { text: 'Complaint Case No. ', bold: true, size: 23 },
            cd.complaintNo ? { text: cd.complaintNo, bold: true, underline: true, size: 23 } : { text: '..........', bold: true, size: 23 },
            { text: `/${currentFilingYear}`, bold: true, size: 23 },
          ]
        : [
            { text: 'उपभोक्ता परिवाद वाद संख्या: ', bold: true, size: 23 },
            cd.complaintNo ? { text: cd.complaintNo, bold: true, underline: true, size: 23 } : { text: '..........', bold: true, size: 23 },
            { text: `/${currentFilingYear}`, bold: true, size: 23 },
          ],
      { align: AlignmentType.CENTER, spaceAfter: 140 }
    ),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_TABLE_BORDERS,
      rows: [
        new TableRow({
          children: [
            createRichCell([pRuns([fillRun(primaryComplainant.name, 25)], { spaceBefore: 10, spaceAfter: 10 })], {
              widthPercent: 60,
              borderless: true,
            }),
            createRichCell(
              [p(isEn ? '.................... Complainant' : '.................... परिवादी', { bold: true, align: AlignmentType.RIGHT, spaceBefore: 10, spaceAfter: 10 })],
              { widthPercent: 40, borderless: true }
            ),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              columnSpan: 2,
              borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
              children: [p(isEn ? 'Versus' : 'बनाम (Versus)', { bold: true, align: AlignmentType.CENTER, spaceBefore: 20, spaceAfter: 20 })],
            }),
          ],
        }),
        new TableRow({
          children: [
            createRichCell(
              [
                pRuns(
                  [fillRun(primaryOp.name, 25), { text: opSuffix(data.oppositeParties, isEn), bold: true, size: 22 }],
                  { spaceBefore: 10, spaceAfter: 10 }
                ),
              ],
              { widthPercent: 60, borderless: true }
            ),
            createRichCell(
              [p(isEn ? '..................... O.Ps' : '..................... विपक्षीगण', { bold: true, align: AlignmentType.RIGHT, spaceBefore: 10, spaceAfter: 10 })],
              { widthPercent: 40, borderless: true }
            ),
          ],
        }),
      ],
    }),
    p(isEn ? 'AFFIDAVIT' : 'शपथ पत्र (AFFIDAVIT)', {
      bold: true,
      underline: true,
      align: AlignmentType.CENTER,
      size: 26,
      spaceBefore: 140,
      spaceAfter: 140,
    }),
    pRuns(
      isEn
        ? [
            { text: 'I, ', size: 24 },
            fillRun(primaryComplainant.name, 35),
            { text: `, ${formatRelation(primaryComplainant.relationType, true)} `, size: 24 },
            fillRun(primaryComplainant.parentName, 20),
            { text: ', resident of Village ', size: 24 },
            fillRun(primaryComplainant.village, 18),
            { text: ', P.O. ', size: 24 },
            fillRun(primaryComplainant.po, 10),
            { text: ', P.S. ', size: 24 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', District ', size: 24 },
            fillRun(primaryComplainant.district, 18),
            { text: ', at present ', size: 24 },
            fillRun(primaryComplainant.presentAddress || primaryComplainant.village, 20),
            { text: ', P.O. ', size: 24 },
            fillRun(primaryComplainant.po, 10),
            { text: ', P.S. ', size: 24 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', District ', size: 24 },
            fillRun(primaryComplainant.district, 18),
            { text: ', the above-named complainant, do hereby solemnly affirm and state on oath as follows:', size: 24 },
          ]
        : [
            { text: 'मैं, ', size: 24 },
            fillRun(primaryComplainant.name, 35),
            { text: `, ${formatRelation(primaryComplainant.relationType, false)} `, size: 24 },
            fillRun(primaryComplainant.parentName, 20),
            { text: ', निवासी ग्राम/मोहल्ला ', size: 24 },
            fillRun(primaryComplainant.village, 18),
            { text: ', डाकघर ', size: 24 },
            fillRun(primaryComplainant.po, 10),
            { text: ', थाना ', size: 24 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', जिला ', size: 24 },
            fillRun(primaryComplainant.district, 18),
            { text: ', वर्तमान पता ', size: 24 },
            fillRun(primaryComplainant.presentAddress || primaryComplainant.village, 20),
            { text: ', डाकघर ', size: 24 },
            fillRun(primaryComplainant.po, 10),
            { text: ', थाना ', size: 24 },
            fillRun(primaryComplainant.ps, 10),
            { text: ', जिला ', size: 24 },
            fillRun(primaryComplainant.district, 18),
            { text: ', उपरोक्त नामित परिवादी/शपथकर्ता, सत्यनिष्ठापूर्वक शपथ लेता/लेती हूँ एवं निम्न बयान करता/करती हूँ:', size: 24 },
          ],
      { spaceAfter: 100 }
    )
  );

  if (resolvedAffidavit.isCustomText) {
    mainChildren.push(p(resolvedAffidavit.customText, { size: 24, spaceAfter: 120 }));
  } else {
    resolvedAffidavit.clauses.forEach((clauseText, idx) => {
      mainChildren.push(
        pRuns(
          [
            { text: `${idx + 1}. `, bold: true, size: 24 },
            { text: clauseText, size: 24 },
          ],
          { spaceBefore: 30, spaceAfter: 70 }
        )
      );
    });
  }

  mainChildren.push(
    p(
      isEn
        ? `Solemnly affirmed before me on this ${affDate.day} day of ${affDate.month || '________________'}, ${
            affDate.year || currentFilingYear
          }.`
        : `आज दिनांक ${affDate.day} ${affDate.month || '________________'}, ${
            affDate.year || currentFilingYear
          } को मेरे समक्ष सत्यनिष्ठापूर्वक शपथ ली गई।`,
      { size: 24, spaceBefore: 120, spaceAfter: 240 }
    ),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_TABLE_BORDERS,
      rows: [
        new TableRow({
          children: [
            createRichCell(
              [
                p(isEn ? 'Identified by:' : 'पहचानकर्ता:', { bold: true, size: 24, spaceBefore: 80, spaceAfter: 140 }),
                p(hasAdvocate && cd.advocateName ? cd.advocateName : '________________________', {
                  bold: Boolean(hasAdvocate && cd.advocateName),
                  underline: true,
                  size: 24,
                  spaceBefore: 40,
                  spaceAfter: 20,
                }),
                p(isEn ? 'Advocate' : 'अधिवक्ता', { bold: true, size: 24, spaceBefore: 0, spaceAfter: 0 }),
              ],
              { widthPercent: 50, borderless: true, verticalAlign: VerticalAlignTable.BOTTOM }
            ),
            createRichCell(
              [
                p('________________________', { align: AlignmentType.CENTER, size: 24, spaceBefore: 240, spaceAfter: 20 }),
                p(isEn ? 'Deponent Signature' : 'शपथकर्ता के हस्ताक्षर (Deponent Signature)', {
                  bold: true,
                  align: AlignmentType.CENTER,
                  size: 24,
                  spaceBefore: 0,
                  spaceAfter: 0,
                }),
              ],
              { widthPercent: 50, borderless: true, verticalAlign: VerticalAlignTable.BOTTOM }
            ),
          ],
        }),
      ],
    }),
    pageFooterParagraph(isEn ? `Page ${affidavitPage} of ${totalPages}` : `पृष्ठ ${affidavitPage} / ${totalPages}`)
  );

  const sections: ISectionOptions[] = [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 }, // A4
          margin: { top: 1247, right: 1134, bottom: 1134, left: 1417 }, // 22mm, 20mm, 20mm, 25mm
        },
      },
      children: mainChildren,
    },
  ];

  // =========================================================================
  // 7. VAKALATNAMA SECTION AT THE END (ONLY IF FILLED BY CUSTOMER)
  // =========================================================================
  if (hasAdvocate) {
    const vkChildren: (Paragraph | Table)[] = [];

    // Top Header: Centered VAKALATNAMA + Right Dashed Welfare Stamp Box
    vkChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_TABLE_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 18, type: WidthType.PERCENTAGE },
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: [p('', { size: 16, spaceBefore: 0, spaceAfter: 0 })],
              }),
              new TableCell({
                width: { size: 60, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlignTable.CENTER,
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: [
                  p(isEn ? 'V A K A L A T N A M A' : 'वकालतनामा (VAKALATNAMA)', {
                    bold: true,
                    align: AlignmentType.CENTER,
                    size: 30, // 15pt
                    spaceBefore: 0,
                    spaceAfter: 0,
                  }),
                ],
              }),
              new TableCell({
                width: { size: 22, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlignTable.CENTER,
                margins: { top: 60, bottom: 60, left: 60, right: 60 },
                borders: {
                  top: { style: BorderStyle.DASHED, size: 6, color: '64748B' },
                  bottom: { style: BorderStyle.DASHED, size: 6, color: '64748B' },
                  left: { style: BorderStyle.DASHED, size: 6, color: '64748B' },
                  right: { style: BorderStyle.DASHED, size: 6, color: '64748B' },
                },
                children: [
                  p(isEn ? 'Paste Welfare\nStamp Here' : 'कल्याण स्टाम्प\nयहाँ चिपकाएं', {
                    align: AlignmentType.CENTER,
                    size: 16, // 8pt
                    color: '475569',
                    spaceBefore: 0,
                    spaceAfter: 0,
                    lineSpacing: 210,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );

    // Commission Header
    if (vk.commissionLevel) {
      vkChildren.push(
        pRuns(
          [
            { text: isEn ? "BEFORE THE HON'BLE " : 'समक्ष माननीय ', bold: true, size: 21 },
            { text: `   ${vk.commissionLevel}   `, bold: true, underline: true, size: 21 },
          ],
          { align: AlignmentType.CENTER, spaceBefore: 80, spaceAfter: 15, lineSpacing: 220 }
        ),
        pRuns(
          [
            {
              text: isEn ? 'CONSUMER DISPUTES REDRESSAL COMMISSION, AT ' : 'उपभोक्ता विवाद प्रतितोष आयोग, स्थान ',
              bold: true,
              size: 21,
            },
            { text: `   ${vk.commissionPlace || '________________'}   `, bold: true, underline: true, size: 21 },
          ],
          { align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 40, lineSpacing: 220 }
        )
      );
    } else {
      vkChildren.push(
        pRuns(
          [
            { text: isEn ? "BEFORE THE HON'BLE " : 'समक्ष माननीय ', bold: true, size: 21 },
            { text: vk.customCommissionName, bold: true, underline: true, size: 21 },
          ],
          { align: AlignmentType.CENTER, spaceBefore: 80, spaceAfter: 15, lineSpacing: 220 }
        ),
        pRuns(
          [
            { text: isEn ? 'AT ' : 'स्थान ', bold: true, size: 21 },
            { text: `  ${vk.commissionPlace || '________________'}  `, bold: true, underline: true, size: 21 },
          ],
          { align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 40, lineSpacing: 220 }
        )
      );
    }

    // Case Number
    vkChildren.push(
      pRuns(
        isEn
          ? [
              { text: 'Consumer Complaint / Appeal / Revision Petition No.: ', bold: true, size: 19 },
              { text: `  ${vk.complaintNo || '____________'}  `, underline: true, size: 19 },
              { text: ' of 20', bold: true, size: 19 },
              { text: vk.yearShort, underline: true, size: 19 },
            ]
          : [
              { text: 'उपभोक्ता परिवाद / अपील / पुनरीक्षण संख्या: ', bold: true, size: 19 },
              { text: `  ${vk.complaintNo || '____________'}  `, underline: true, size: 19 },
              { text: ' वर्ष 20', bold: true, size: 19 },
              { text: vk.yearShort, underline: true, size: 19 },
            ],
        { align: AlignmentType.CENTER, spaceBefore: 20, spaceAfter: 70, lineSpacing: 220 }
      )
    );

    // Parties Block (borderless table to keep right-aligned roles flush with address)
    vkChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_TABLE_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                columnSpan: 2,
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: makeParagraphsFromLines(
                  [
                    [{ text: vk.complainantNames || '________________________________________', bold: true, underline: true }],
                    [{ text: isEn ? 'S/o, D/o, W/o / Represented by:' : 'पुत्र / पुत्री / पत्नी / अधिकृत प्रतिनिधि:' }],
                    [{ text: vk.relationDisplay || '________________________________________________', underline: true }],
                  ],
                  { size: 19, lineSpacing: 215, spaceBefore: 0, spaceAfter: 15 }
                ),
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                width: { size: 58, type: WidthType.PERCENTAGE },
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: makeParagraphsFromLines(
                  [
                    [{ text: isEn ? 'Residing at / Office at:' : 'निवासी / कार्यालय का पता:' }],
                    [{ text: vk.complainantAddress || '____________________________________________', underline: true }],
                  ],
                  { size: 19, lineSpacing: 215, spaceBefore: 0, spaceAfter: 15 }
                ),
              }),
              new TableCell({
                width: { size: 42, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlignTable.BOTTOM,
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: [
                  p(isEn ? '... Complainant(s) / Appellant(s) / Petitioner(s)' : '... परिवादी / अपीलार्थी / याची', {
                    bold: true,
                    align: AlignmentType.RIGHT,
                    size: 18,
                    spaceBefore: 0,
                    spaceAfter: 15,
                    lineSpacing: 215,
                  }),
                ],
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                columnSpan: 2,
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: [
                  p(isEn ? '— VERSUS —' : '— बनाम (VERSUS) —', {
                    bold: true,
                    align: AlignmentType.CENTER,
                    size: 20,
                    spaceBefore: 35,
                    spaceAfter: 35,
                    lineSpacing: 215,
                  }),
                ],
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                columnSpan: 2,
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: [
                  p(vk.opNames || '________________________________________', {
                    bold: true,
                    underline: true,
                    size: 19,
                    spaceBefore: 0,
                    spaceAfter: 15,
                    lineSpacing: 215,
                  }),
                ],
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                width: { size: 58, type: WidthType.PERCENTAGE },
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: makeParagraphsFromLines(
                  [
                    [{ text: isEn ? 'Residing at / Registered Office at:' : 'निवासी / पंजीकृत कार्यालय का पता:' }],
                    [{ text: vk.opAddress || '____________________________________________', underline: true }],
                  ],
                  { size: 19, lineSpacing: 215, spaceBefore: 0, spaceAfter: 30 }
                ),
              }),
              new TableCell({
                width: { size: 42, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlignTable.BOTTOM,
                borders: { top: NONE_BORDER, bottom: NONE_BORDER, left: NONE_BORDER, right: NONE_BORDER },
                children: [
                  p(isEn ? '... Opposite Party(ies) / Respondent(s)' : '... विपक्षीगण / प्रत्यर्थीगण', {
                    bold: true,
                    align: AlignmentType.RIGHT,
                    size: 18,
                    spaceBefore: 0,
                    spaceAfter: 30,
                    lineSpacing: 215,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );

    // Appointment Opening Line
    vkChildren.push(
      pRuns(
        isEn
          ? [
              { text: 'KNOW ALL MEN BY THESE PRESENTS', bold: true, size: 19 },
              { text: ' that I/We, ', size: 19 },
              { text: vk.complainantNames || '________________________', bold: true, underline: true, size: 19 },
              { text: ', the undersigned ', size: 19 },
              { text: `${vk.clientCapacity}(s)`, bold: true, underline: true, size: 19 },
              { text: ' in the above-noted matter, do hereby nominate, constitute, and appoint:', size: 19 },
            ]
          : [
              { text: 'सर्वसाधारण को इस विलेख द्वारा सूचित किया जाता है', bold: true, size: 19 },
              { text: ' कि मैं/हम, ', size: 19 },
              { text: vk.complainantNames || '________________________', bold: true, underline: true, size: 19 },
              { text: ', उपरोक्त मामले में अधोहस्ताक्षरी ', size: 19 },
              { text: vk.clientCapacity, bold: true, underline: true, size: 19 },
              { text: ', एतद्द्वारा नियुक्त, मनोनीत एवं अधिकृत करता/करती हूँ:', size: 19 },
            ],
        { spaceBefore: 50, spaceAfter: 50, lineSpacing: 220 }
      )
    );

    // Highlighted Left-Bordered Advocate Callout Box
    vkChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_TABLE_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { type: ShadingType.CLEAR, fill: 'F8FAFC' },
                margins: { top: 65, bottom: 65, left: 150, right: 100 },
                borders: {
                  left: { style: BorderStyle.SINGLE, size: 24, color: '000000' },
                  top: NONE_BORDER,
                  right: NONE_BORDER,
                  bottom: NONE_BORDER,
                },
                children: makeParagraphsFromLines(
                  [
                    [
                      { text: isEn ? 'Advocate(s): ' : 'अधिवक्ता: ', bold: true },
                      { text: vk.advocateName || '____________________________________', bold: true, underline: true },
                    ],
                    [
                      { text: isEn ? 'Enrolment No.: ' : 'नामांकन सं.: ', bold: true },
                      { text: vk.advocateEnrolmentNo || '____________________', underline: true },
                      { text: isEn ? '    Mobile / Email: ' : '    मोबाइल / ईमेल: ', bold: true },
                      { text: vk.advocateContact || '________________________', underline: true },
                    ],
                    [
                      { text: isEn ? 'Chamber / Office Address: ' : 'चैंबर / कार्यालय पता: ', bold: true },
                      { text: vk.advocateAddress || '________________________________________', underline: true },
                    ],
                  ],
                  { size: 19, lineSpacing: 225, spaceBefore: 15, spaceAfter: 15 }
                ),
              }),
            ],
          }),
        ],
      })
    );

    // Continuation Preamble
    vkChildren.push(
      p(
        isEn
          ? '(hereinafter called the "Advocate(s)") to be my/our true and lawful Advocate(s) in the aforesaid matter before the Hon\'ble Consumer Disputes Redressal Commission and in all proceedings incidental or supplemental thereto, including execution, review, or interim applications, and hereby authorize the said Advocate(s) jointly and severally to do all or any of the following acts, deeds, and things on my/our behalf:'
          : '(जिन्हें इसमें आगे "अधिवक्ता" कहा गया है) को माननीय उपभोक्ता विवाद प्रतितोष आयोग के समक्ष उपरोक्त मामले तथा उससे संबंधित समस्त आनुषंगिक अथवा पूरक कार्यवाहियों, जिनमें निष्पादन (Execution), पुनर्विलोकन (Review) अथवा अंतरिम आवेदन शामिल हैं, में मेरा/हमारा वास्तविक एवं विधिक अधिवक्ता नियुक्त करता/करती हूँ तथा उक्त अधिवक्ता को संयुक्त एवं पृथक रूप से मेरी/हमारी ओर से निम्नलिखित सभी या किसी भी कार्य को करने के लिए अधिकृत करता/करती हूँ:',
        { align: AlignmentType.JUSTIFIED, size: 19, spaceBefore: 50, spaceAfter: 45, lineSpacing: 220 }
      )
    );

    // Numbered Clauses 1 to 6
    vk.clauses.forEach((clause, idx) => {
      vkChildren.push(
        pRuns(
          [
            { text: `${idx + 1}. `, bold: true, size: 18 },
            { text: clause, size: 18 },
          ],
          {
            indentLeft: 360,
            indentHanging: 220,
            spaceBefore: 20,
            spaceAfter: 25,
            lineSpacing: 215,
          }
        )
      );
    });

    // Ratification & Witness Paragraphs
    vkChildren.push(
      pRuns(
        isEn
          ? [
              { text: 'AND I/WE HEREBY AGREE', bold: true, size: 19 },
              {
                text: ' to ratify and confirm all lawful acts, deeds, and things done by my/our said Advocate(s) in pursuance of the powers hereby granted as if done by me/us personally. I/We further undertake to pay the agreed professional fees and incidental expenses to the Advocate(s) in due time.',
                size: 19,
              },
            ]
          : [
              { text: 'और मैं/हम एतद्द्वारा सहमत हूँ', bold: true, size: 19 },
              {
                text: ' कि प्रदत्त अधिकारों के अनुसरण में मेरे/हमारे उक्त अधिवक्ता द्वारा किए गए सभी वैध कार्यों एवं कार्यवाहियों की पुष्टि एवं अनुमोदन इस प्रकार करता/करती हूँ मानो वे स्वयं मेरे/हमारे द्वारा किए गए हों। मैं/हम अधिवक्ता को तयशुदा व्यावसायिक शुल्क एवं आकस्मिक व्यय का समय पर भुगतान करने का भी वचन देता/देती हूँ।',
                size: 19,
              },
            ],
        { spaceBefore: 50, spaceAfter: 35, lineSpacing: 220 }
      ),
      pRuns(
        isEn
          ? [
              { text: 'IN WITNESS WHEREOF', bold: true, size: 19 },
              { text: ', I/We have set and subscribed my/our hand(s) to this Vakalatnama on this ', size: 19 },
              { text: ` ${vk.witnessDay} `, underline: true, size: 19 },
              { text: ' day of ', size: 19 },
              { text: ` ${vk.witnessMonth} `, underline: true, size: 19 },
              { text: ', 20', size: 19 },
              { text: vk.witnessYearShort, underline: true, size: 19 },
              { text: ' at ', size: 19 },
              { text: ` ${vk.witnessPlace || '____________'} `, underline: true, size: 19 },
              { text: '.', size: 19 },
            ]
          : [
              { text: 'साक्ष्य स्वरूप', bold: true, size: 19 },
              { text: ', मैंने/हमने आज दिनांक ', size: 19 },
              { text: ` ${vk.witnessDay} `, underline: true, size: 19 },
              { text: ' माह ', size: 19 },
              { text: ` ${vk.witnessMonth} `, underline: true, size: 19 },
              { text: ', 20', size: 19 },
              { text: vk.witnessYearShort, underline: true, size: 19 },
              { text: ' को स्थान ', size: 19 },
              { text: ` ${vk.witnessPlace || '____________'} `, underline: true, size: 19 },
              { text: ' पर इस वकालतनामा पर अपने हस्ताक्षर किए हैं।', size: 19 },
            ],
        { spaceBefore: 20, spaceAfter: 80, lineSpacing: 220 }
      )
    );

    // 2-Column Signature Box Table
    vkChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: SLATE_TABLE_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
                margins: { top: 55, bottom: 55, left: 110, right: 110 },
                borders: { top: SINGLE_SLATE, bottom: SINGLE_SLATE, left: SINGLE_SLATE, right: SINGLE_SLATE },
                children: [
                  p(isEn ? 'ACCEPTED BY (ADVOCATE)' : 'अधिवक्ता द्वारा स्वीकृत (ACCEPTED BY ADVOCATE)', {
                    bold: true,
                    size: 18,
                    spaceBefore: 0,
                    spaceAfter: 0,
                    lineSpacing: 210,
                  }),
                ],
              }),
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
                margins: { top: 55, bottom: 55, left: 110, right: 110 },
                borders: { top: SINGLE_SLATE, bottom: SINGLE_SLATE, left: SINGLE_SLATE, right: SINGLE_SLATE },
                children: [
                  p(
                    isEn
                      ? 'SIGNATURE OF CLIENT / EXECUTANT(S)'
                      : 'मुवक्किल / निष्पादक के हस्ताक्षर (SIGNATURE OF CLIENT)',
                    { bold: true, size: 18, spaceBefore: 0, spaceAfter: 0, lineSpacing: 210 }
                  ),
                ],
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlignTable.BOTTOM,
                margins: { top: 60, bottom: 60, left: 110, right: 110 },
                borders: { top: SINGLE_SLATE, bottom: SINGLE_SLATE, left: SINGLE_SLATE, right: SINGLE_SLATE },
                children: [
                  p(isEn ? 'Signature of Advocate' : 'अधिवक्ता के हस्ताक्षर', {
                    bold: true,
                    size: 19,
                    spaceBefore: 640,
                    spaceAfter: 20,
                    lineSpacing: 215,
                  }),
                  pRuns(
                    [
                      { text: isEn ? 'Name: ' : 'नाम: ', size: 19 },
                      { text: vk.advocateName || '____________________', bold: true, underline: true, size: 19 },
                    ],
                    { spaceBefore: 10, spaceAfter: 20, lineSpacing: 215 }
                  ),
                  pRuns(
                    [
                      { text: isEn ? 'Enrolment No.: ' : 'नामांकन सं.: ', size: 19 },
                      { text: vk.advocateEnrolmentNo || '____________________', underline: true, size: 19 },
                    ],
                    { spaceBefore: 10, spaceAfter: 10, lineSpacing: 215 }
                  ),
                ],
              }),
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlignTable.BOTTOM,
                margins: { top: 60, bottom: 60, left: 110, right: 110 },
                borders: { top: SINGLE_SLATE, bottom: SINGLE_SLATE, left: SINGLE_SLATE, right: SINGLE_SLATE },
                children: [
                  p(
                    isEn ? 'Signature / Thumb Impression of Client' : 'मुवक्किल के हस्ताक्षर / अंगूठे का निशान',
                    { bold: true, size: 19, spaceBefore: 540, spaceAfter: 20, lineSpacing: 215 }
                  ),
                  pRuns(
                    [
                      { text: isEn ? 'Name: ' : 'नाम: ', size: 19 },
                      { text: vk.complainantNames || '____________________', bold: true, underline: true, size: 19 },
                    ],
                    { spaceBefore: 10, spaceAfter: 20, lineSpacing: 215 }
                  ),
                  pRuns(
                    [
                      { text: isEn ? 'Capacity: ' : 'हैसियत: ', size: 19 },
                      { text: vk.clientCapacity, underline: true, size: 19 },
                    ],
                    { spaceBefore: 10, spaceAfter: 15, lineSpacing: 215 }
                  ),
                  p(isEn ? '(Affix Stamp / Seal if Company/Firm)' : '(कंपनी / फर्म होने पर मुहर लगाएं)', {
                    italics: true,
                    size: 16,
                    color: '475569',
                    spaceBefore: 0,
                    spaceAfter: 0,
                    lineSpacing: 200,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );

    // Vakalatnama Footer Bar
    vkChildren.push(
      p('', { spaceBefore: 40, spaceAfter: 0 }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_TABLE_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 65, type: WidthType.PERCENTAGE },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                  bottom: NONE_BORDER,
                  left: NONE_BORDER,
                  right: NONE_BORDER,
                },
                margins: { top: 50, bottom: 0, left: 0, right: 0 },
                children: [
                  p(
                    isEn
                      ? 'Vakalatnama — Consumer Disputes Redressal Commission'
                      : 'वकालतनामा — उपभोक्ता विवाद प्रतितोष आयोग',
                    { size: 17, color: '64748B', spaceBefore: 0, spaceAfter: 0, lineSpacing: 200 }
                  ),
                ],
              }),
              new TableCell({
                width: { size: 35, type: WidthType.PERCENTAGE },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                  bottom: NONE_BORDER,
                  left: NONE_BORDER,
                  right: NONE_BORDER,
                },
                margins: { top: 50, bottom: 0, left: 0, right: 0 },
                children: [
                  p(isEn ? `Page ${advocatePage} of ${totalPages}` : `पृष्ठ ${advocatePage} / ${totalPages}`, {
                    align: AlignmentType.RIGHT,
                    size: 17,
                    color: '64748B',
                    spaceBefore: 0,
                    spaceAfter: 0,
                    lineSpacing: 200,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );

    sections.push({
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: { width: 11906, height: 16838 }, // A4
          margin: { top: 794, right: 907, bottom: 680, left: 1134 }, // 14mm, 16mm, 12mm, 20mm
        },
      },
      children: vkChildren,
    });
  }

  const doc = new Document({ sections });
  return await Packer.toBlob(doc);
}

export async function exportToDocx(
  data: ComplaintFormData,
  filename = 'Consumer_Complaint.docx',
  numberingMode: NumberingMode = 'proforma1'
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const blob = await generateDocxBlob(data, numberingMode);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.docx') ? filename : `${filename}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Failed to generate MS Word (.docx) document:', err);
    throw err;
  }
}
