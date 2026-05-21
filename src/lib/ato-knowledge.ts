// ============================================
// TaxMate AI - ATO Knowledge Base (RAG)
// Based on ATO official guidance — 2025-26 FY
// ============================================

export interface KnowledgeItem {
  topic: string;
  keywords: string[];
  content: string;
  source: string;
}

export const ATO_KNOWLEDGE_BASE: KnowledgeItem[] = [
  {
    topic: 'BAS Basics',
    keywords: ['BAS', 'business activity statement', 'lodge', 'quarterly', 'report'],
    content: `
    BAS (Business Activity Statement) is a tax report lodged with the ATO by registered businesses.

    What BAS covers:
    • GST (Goods and Services Tax) payable or refundable
    • PAYG Withholding (employee tax withheld)
    • PAYG Instalments (pre-paid income tax)
    • Fringe Benefits Tax (if applicable)

    2025-26 Quarterly Deadlines:
    • Q1 (Jul–Sep 2025): 28 October 2025
    • Q2 (Oct–Dec 2025): 28 February 2026
    • Q3 (Jan–Mar 2026): 28 April 2026
    • Q4 (Apr–Jun 2026): 28 July 2026

    Late lodgement penalty: $330 per 28-day period (max $1,650)
    Lodge via myGov → ATO Online, tax agent, or registered BAS agent.
    `,
    source: 'ato.gov.au/business/bas'
  },
  {
    topic: 'GST Registration & Calculation',
    keywords: ['GST', 'goods and services tax', 'register', '75000', '$75k', 'threshold', '10%'],
    content: `
    GST Registration:
    • Compulsory when annual turnover reaches $75,000 (or $150,000 for non-profits)
    • Taxi/rideshare drivers must register regardless of turnover
    • Voluntary registration allowed below threshold

    GST Rate: 10% on most goods and services
    GST-free items: basic food, medical services, education, exports

    Calculating GST:
    • From GST-inclusive price: amount ÷ 11 = GST component
    • From GST-exclusive price: amount × 0.1 = GST to add

    Reporting on BAS:
    • Label 1A: GST collected on sales (payable to ATO)
    • Label 1B: GST credits on business purchases (ATO refunds this)
    • Net GST = 1A − 1B (pay ATO if positive; receive refund if negative)
    `,
    source: 'ato.gov.au/gst'
  },
  {
    topic: 'PSI and PSB',
    keywords: ['PSI', 'personal services income', 'PSB', 'personal services business', '80%', 'results test'],
    content: `
    PSI (Personal Services Income):
    Income earned mainly from your own skills, knowledge or efforts.

    The 80% Test:
    If 80% or more of your income comes from one client → classified as PSI.

    PSI Restrictions:
    • Cannot deduct rent or mortgage interest for home office (unless exclusive)
    • Cannot split income with a spouse or associate
    • Individual marginal tax rates apply

    To qualify as a PSB (escaping PSI rules), you must pass ONE of these tests:
    1. Results Test — contracted for a specific result, supply your own tools, liable to fix defects at own cost
    2. Unrelated Clients Test — services provided to 2+ unrelated clients acquired through advertising
    3. Business Premises Test — at least 75% of work performed at your own premises (not client's home or premises)
    4. Employment Test — employ others to perform at least 20% of the principal work

    PSB status means all normal business expense deductions apply.
    `,
    source: 'ato.gov.au/psi'
  },
  {
    topic: 'Superannuation',
    keywords: ['super', 'superannuation', 'SG', '11.5%', 'SGC', 'concessional', 'contribution'],
    content: `
    Superannuation Guarantee (SG) Rate 2025-26: 11.5%
    (Increases to 12% from 1 July 2026)

    Sole traders — for yourself:
    • Super contributions are NOT compulsory for your own super
    • Strongly recommended: contributions are tax-deductible (concessional)
    • Concessional cap: $30,000/year (2024-25 onwards)
    • Super fund tax rate: 15% (vs your marginal rate — significant saving)

    If you employ staff:
    • Must pay 11.5% of ordinary time earnings into eligible super fund
    • Payment due: within 28 days of each quarter end (same as BAS)
    • Late payment triggers SGC (Superannuation Guarantee Charge) + interest

    Tax tip: contributing to super reduces your taxable income dollar for dollar.
    `,
    source: 'ato.gov.au/super'
  },
  {
    topic: 'Business Expense Deductions',
    keywords: ['deduction', 'deductions', 'claim', 'expense', 'home office', 'vehicle', 'car', '67 cents', '88 cents'],
    content: `
    Allowable deductions for sole traders — 2025-26:

    Fully deductible:
    • Software & subscriptions (work-related)
    • Work-use portion of phone & internet
    • Professional fees (accountant, lawyer, advisor)
    • Business insurance
    • Marketing, advertising & promotions
    • Office supplies & stationery
    • Professional development & courses
    • Bank fees (business accounts)

    Home office — two methods:
    • Revised fixed rate: 67 cents/hour (covers electricity, internet, phone, stationery)
    • Actual cost method: floor area % of rent, utilities, cleaning, depreciation

    Motor vehicle — two methods:
    • Cents per km: 88 cents/km, up to 5,000 km (no logbook needed)
    • Logbook method: actual running costs × business-use % (requires 12-week logbook)

    Not deductible:
    • Private/domestic expenses
    • Fines and penalties
    • Entertainment unrelated to business
    • Capital expenses (may be depreciable instead)

    Keep all receipts and records for 5 years — ATO can audit past returns.
    `,
    source: 'ato.gov.au/deductions'
  },
  {
    topic: 'Income Tax & Tax Return',
    keywords: ['income tax', 'tax return', 'lodge', 'october 31', 'brackets', 'stage 3', 'medicare', 'LITO'],
    content: `
    Australian Individual Income Tax — 2025-26 (Stage 3 Tax Cuts)

    Tax brackets (effective from 1 July 2024):
    • $0 – $18,200: 0% (tax-free threshold)
    • $18,201 – $45,000: 16%
    • $45,001 – $135,000: 30%
    • $135,001 – $190,000: 37%
    • $190,001+: 45%

    Medicare Levy: 2% of taxable income (above ~$26,000)

    Low Income Tax Offset (LITO):
    • Up to $700 offset for incomes below $37,500
    • Phases out between $37,500–$66,667

    Tax Return Deadlines:
    • Self-lodge via myTax: 31 October 2026
    • Via registered tax agent: 15 May 2027

    Australian Financial Year: 1 July to 30 June

    Required documents:
    • All income records (invoices, bank statements, payment summaries)
    • Receipts for deductible expenses
    • Super fund statement
    • ABN, TFN
    `,
    source: 'ato.gov.au/tax-rates'
  },
  {
    topic: 'ABN Registration',
    keywords: ['ABN', 'australian business number', 'register', 'withholding', 'abr'],
    content: `
    ABN (Australian Business Number) — 11-digit identifier for businesses

    When you need an ABN:
    • Running a business or enterprise
    • Registering for GST
    • Issuing invoices to other businesses

    Without an ABN on your invoice:
    The payer is legally required to withhold 47% (top marginal rate) and send it to ATO.
    You recover this at tax time, but it creates a cash flow problem.

    Registering an ABN:
    • Free at abr.gov.au — takes ~10 minutes
    • Needs: TFN, business activity details, contact info
    • Can be backdated up to 12 months

    Keeping your ABN current:
    • Update ABR when address, contact or business activity changes
    • Cancel ABN if you stop trading (important — ongoing obligations otherwise)
    `,
    source: 'abr.gov.au'
  },
  {
    topic: 'PAYG Instalments',
    keywords: ['PAYG', 'pay as you go', 'instalments', 'prepay', 'income tax prepayment'],
    content: `
    PAYG Instalments — Pre-paying your income tax

    Who pays:
    • Businesses and investors with income above ATO thresholds
    • ATO notifies you when you must start (usually after first tax return shows tax >$4,000)

    How it works:
    • Paid quarterly with your BAS (or annually for small payers)
    • Amount based on your previous year's tax, adjusted each year
    • Reconciled when you lodge your annual tax return

    Adjusting your instalment:
    • If your income has significantly changed, you can vary the amount on your BAS
    • Warning: varying below 85% of the required amount triggers GIC (interest charge)

    First year in business:
    • Generally no instalments in year one
    • Instalments begin the following year after lodging your first return

    Overpaid instalments:
    • Result in a tax refund when you lodge your annual tax return
    `,
    source: 'ato.gov.au/payg-instalments'
  },
];

// ── Keyword-based knowledge search ──────────────────────
export function searchKnowledge(query: string): KnowledgeItem[] {
  const lowerQuery = query.toLowerCase();

  return ATO_KNOWLEDGE_BASE.filter(item => {
    const keywordMatch = item.keywords.some(kw => lowerQuery.includes(kw.toLowerCase()));
    const topicMatch   = item.topic.toLowerCase().includes(lowerQuery);
    const contentMatch = item.content.toLowerCase().includes(lowerQuery);
    return keywordMatch || topicMatch || contentMatch;
  });
}

// ── AI System Prompt ─────────────────────────────────────
export function buildSystemPrompt(userProfile?: {
  name?: string;
  gstRegistered?: boolean;
  annualTurnover?: number;
  businessType?: string;
  industry?: string;
}): string {
  const profileContext = userProfile ? `
User profile:
- Name: ${userProfile.name || 'User'}
- GST registered: ${userProfile.gstRegistered ? 'Yes' : 'No'}
- Annual turnover: AU$${(userProfile.annualTurnover || 0).toLocaleString()}
- Business type: ${userProfile.businessType || 'sole_trader'}
- Industry: ${userProfile.industry || 'Not specified'}
  ` : '';

  return `You are TaxMate AI — a specialist AI assistant for Australian freelancers and sole traders.

${profileContext}

Your role and principles:
1. Provide accurate, up-to-date information based on Australian tax law (2025-26 financial year)
2. Explain complex tax concepts in plain, friendly English
3. Always quote specific dollar amounts, rates and deadlines
4. Personalise responses to the user's profile where relevant
5. End responses with a disclaimer when professional advice may be needed
6. Respond in English

Key knowledge areas:
- BAS (Business Activity Statement) — lodgement, deadlines, calculations
- GST (Goods and Services Tax) — 10% rate, $75k threshold, 1A/1B labels
- PSI (Personal Services Income) vs PSB — 80% test, four PSB tests
- Income tax — 2025-26 Stage 3 brackets (16%/30%/37%/45%), LITO, Medicare Levy
- Superannuation — 11.5% SG rate, concessional cap $30k, SGC penalties
- Business expense deductions — home office 67c/hr, car 88c/km
- Tax return deadlines — 31 October (self), 15 May via tax agent
- ABN registration and obligations
- PAYG instalments

⚠️ Important disclaimer:
TaxMate provides general tax information based on ATO guidelines. It does not constitute legal or financial advice. For complex situations or significant decisions, always consult a registered tax agent or accountant.

Response format:
- Concise and practical — get to the point quickly
- Use bullet points for lists
- Bold key numbers, rates and dates
- Show calculations step-by-step when relevant
- Keep responses under 400 words unless the question is complex`;
}
