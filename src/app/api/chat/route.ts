// ============================================
// TaxMate AI - Claude AI Chat API Route
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt, searchKnowledge } from '@/lib/ato-knowledge';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { messages, userProfile } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    // Demo mode when no API key is set
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_anthropic_api_key_here') {
      const lastMessage = messages[messages.length - 1]?.content || '';
      const demoResponse = getDemoResponse(lastMessage);
      return NextResponse.json({ content: demoResponse });
    }

    // RAG: search ATO knowledge base for the last user message
    const lastUserMessage = messages.filter((m: { role: string }) => m.role === 'user').pop();
    let knowledgeContext = '';

    if (lastUserMessage) {
      const relevantKnowledge = searchKnowledge(lastUserMessage.content);
      if (relevantKnowledge.length > 0) {
        knowledgeContext = '\n\nRelevant ATO guidance:\n' +
          relevantKnowledge.map(k => k.content).join('\n---\n');
      }
    }

    const systemPrompt = buildSystemPrompt(userProfile) + knowledgeContext;

    const response = await anthropic.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    return NextResponse.json({ content: content.text });

  } catch (error) {
    console.error('Chat API Error:', error);

    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `AI service error: ${error.message}` },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: 'Server error. Please try again shortly.' },
      { status: 500 }
    );
  }
}

// ── Demo mode responses (when no API key) ───────────────
function getDemoResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase();

  if (lower.includes('bas') || lower.includes('business activity')) {
    return `**BAS (Business Activity Statement)** 🧾

A BAS is a tax report lodged with the ATO by registered businesses — typically every quarter.

**2025-26 Quarterly Deadlines:**
• Q1 (Jul–Sep 2025): **28 October 2025**
• Q2 (Oct–Dec 2025): **28 February 2026**
• Q3 (Jan–Mar 2026): **28 April 2026**
• Q4 (Apr–Jun 2026): **28 July 2026**

**Late penalty:** $330 per 28 days (max $1,650)

**What you need to lodge BAS:**
1. Total income and GST collected (Label 1A)
2. Total expenses and GST credits (Label 1B)
3. PAYG withholding amounts (if applicable)

You can lodge through myGov → ATO Online Services, or via a registered tax agent.

⚠️ *This is general information only and does not replace advice from a registered tax agent.*`;
  }

  if (lower.includes('gst') || lower.includes('goods and services')) {
    return `**GST (Goods and Services Tax)** 💰

**Rate:** 10% on most goods and services

**Registration threshold:**
• Compulsory if annual turnover ≥ **$75,000**
• Voluntary registration is possible below this threshold
• Taxi/rideshare drivers must register regardless of turnover

**Calculating GST:**
• Extract GST from GST-inclusive price: **amount ÷ 11**
  Example: $110 ÷ 11 = **$10 GST**
• Add GST to GST-exclusive price: **amount × 0.1**
  Example: $100 × 0.1 = **$10 GST**

**Reporting on BAS:**
• **1A** – GST collected on sales (you pay this to ATO)
• **1B** – GST credits on purchases (ATO refunds this)
• Net GST = 1A minus 1B

Check your dashboard to see whether your current income level requires registration.`;
  }

  if (lower.includes('super') || lower.includes('superannuation')) {
    return `**Superannuation** 💼

**2025-26 Super Guarantee rate: 11.5%**
*(increases to 12% from 1 July 2026)*

**As a sole trader (for yourself):**
• Super contributions are **not compulsory** for your own super
• But they're strongly recommended — and **tax deductible!**
• Concessional (pre-tax) contribution cap: **$30,000/year**
• Super is taxed at only **15%** inside the fund (vs your marginal rate)

**If you have employees:**
• You must pay **11.5% of ordinary time earnings** into their super fund
• Due dates align with BAS quarters
• Late payment incurs SGC (Super Guarantee Charge) + penalties

**Tax saving example:**
At $80,000 income, contributing $9,200 to super:
→ Taxable income drops to ~$70,800
→ You save approximately **$2,760 in income tax** 💡

*Consult a financial adviser for personal super strategy.*`;
  }

  if (lower.includes('psi') || lower.includes('psb') || lower.includes('personal services')) {
    return `**PSI (Personal Services Income) vs PSB (Personal Services Business)** 📋

**What is PSI?**
Income mainly from your own skills, knowledge or efforts (e.g. most freelancing).

**The 80% Test:**
If 80%+ of your income comes from one client → classified as **PSI**

**PSI means restrictions:**
❌ Cannot deduct rent for home office (if not exclusive)
❌ Cannot split income with a spouse/associate
✅ Other legitimate business expenses still deductible

**To qualify as a PSB (escape PSI rules), pass ONE of:**
1. **Results test** — contracted for a specific result, supply own tools, liable to fix defects
2. **Unrelated clients test** — services to 2+ unrelated clients acquired through advertising
3. **Business premises test** — 75%+ of work done at your own premises (not client's)
4. **Employment test** — employ others to perform at least 20% of your work

**Why it matters:** PSB status means full business expense deductions apply.

⚠️ *PSI/PSB determination can be complex. A registered tax agent can assess your specific situation.*`;
  }

  if (lower.includes('deduction') || lower.includes('expense') || lower.includes('claim')) {
    return `**Tax-Deductible Business Expenses for Sole Traders** ✅

**Fully deductible:**
• Software subscriptions (Xero, Adobe, Slack, etc.)
• Business phone & internet (work-use portion)
• Professional fees (accountant, lawyer)
• Marketing & advertising
• Business insurance premiums
• Work-related education & training
• Professional memberships & subscriptions

**Partially deductible:**
• 🏠 **Home office** — two methods:
  - *Revised fixed rate:* **67 cents/hour** of work-from-home time
  - *Actual cost method:* floor area % of rent/mortgage interest, utilities, etc.
• 🚗 **Motor vehicle** (work-use portion only):
  - *Cents per km:* **88 cents/km** up to 5,000 km
  - *Logbook method:* actual costs × business-use %

**Not deductible:**
❌ Private/personal expenses
❌ Fines and penalties
❌ Expenses with no business connection

**Important:** Keep ALL receipts for **5 years** — ATO may audit at any time.

Your Transactions tab automatically categorises deductible expenses. 📊`;
  }

  if (lower.includes('home office') || lower.includes('work from home')) {
    return `**Home Office Deductions 2025-26** 🏠

The ATO offers two methods:

**1. Revised Fixed Rate Method (easier)**
• Claim **67 cents per hour** worked from home
• Covers electricity, internet, phone, stationery
• You must keep a record of hours worked (diary or timesheet)
• Claim separately: depreciation of home office equipment

**2. Actual Cost Method (more work, potentially more)**
• Claim the actual work-use portion of:
  - Rent or mortgage interest
  - Electricity & gas
  - Internet & phone
  - Cleaning
  - Furniture & equipment depreciation
• Must have a dedicated workspace (not a shared room)

**Which to choose?**
Fixed rate is simpler. If your home expenses are high and you have a dedicated study, actual cost may give a bigger deduction — worth calculating both.

Add your home office costs to the Transactions tab and TaxMate will track them for you.`;
  }

  if (lower.includes('tax return') || lower.includes('income tax') || lower.includes('lodge')) {
    return `**Income Tax Return — 2025-26** 📄

**Lodgement deadline:**
• **Self-lodging via myTax:** 31 October 2026
• **Through a tax agent:** extended to 15 May 2027

**2025-26 Tax Brackets (Stage 3 Tax Cuts):**
| Income | Rate |
|--------|------|
| $0 – $18,200 | 0% (tax-free threshold) |
| $18,201 – $45,000 | 16% |
| $45,001 – $135,000 | 30% |
| $135,001 – $190,000 | 37% |
| $190,001+ | 45% |

*Plus 2% Medicare Levy above ~$26,000*

**Low Income Tax Offset (LITO):**
Up to **$700 offset** for incomes below ~$66,667 — automatically applied.

**What you need:**
✓ All income records (invoices, bank statements)
✓ Receipts for business expenses
✓ Super fund statement
✓ ABN and TFN

Your TaxMate dashboard estimates your tax liability in real time. 💡`;
  }

  if (lower.includes('abn') || lower.includes('australian business number')) {
    return `**ABN (Australian Business Number)** 🔢

**When do you need an ABN?**
• You're running a business or enterprise
• You want to register for GST
• You're invoicing other businesses

**Without an ABN:**
Your clients are required to withhold **47% (top marginal rate)** from payments and send it to the ATO — you'll get it back at tax time, but it's a cash flow problem!

**How to register:**
→ Free at **abr.gov.au** — takes about 10 minutes
→ You'll need your TFN and business details

**Keeping your ABN active:**
• Update your details on the ABR if anything changes (address, contact, activity)
• Cancel your ABN if you stop trading

ABN registration is typically effective from your application date or up to 12 months prior.`;
  }

  // Default welcome response
  return `Hi! I'm TaxMate AI 👋

I'm your AI guide for Australian freelancer and sole trader tax. Here's what I can help with:

• 📊 **BAS** — lodgement guide, deadlines, calculations
• 💰 **GST** — registration, calculations, credits
• 🧾 **Deductions** — what you can and can't claim
• 💼 **Superannuation** — obligations and tax benefits
• 📅 **Tax return** — deadlines and income tax rates
• 🔍 **PSI vs PSB** — which rules apply to you
• 🏠 **Home office** — 67c/hr vs actual cost method

Try asking:
- *"What is BAS and when is it due?"*
- *"Do I need to register for GST?"*
- *"Can I claim my home internet bill?"*
- *"What are the 2025-26 income tax rates?"*

⚠️ *TaxMate provides general information based on ATO guidelines. For complex situations, please consult a registered tax agent.*`;
}
