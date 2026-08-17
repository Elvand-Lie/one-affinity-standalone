// Inherited staging content pending final client confirmation before production.
// This is the canonical single source of truth for both UI SOP display and AI SOP Assistant grounding.

export interface SOPSubsection {
    title: string;
    content: string;
}

export interface SOPSectionDefinition {
    id: string;
    title: string;
    iconName: 'Users' | 'FileText' | 'Scale' | 'Shield' | 'Phone' | 'AlertTriangle' | 'Clock';
    subsections: SOPSubsection[];
}

export const SOP_SECTIONS: SOPSectionDefinition[] = [
    {
        id: 'client-onboarding',
        title: '1. Client Onboarding',
        iconName: 'Users',
        subsections: [
            {
                title: '1.1 Initial Contact',
                content: `• Respond to all new leads within 24 hours via phone or WhatsApp
• Introduce yourself and the firm's advisory services
• Schedule an initial consultation (in-person preferred, virtual acceptable)
• Send a pre-meeting questionnaire and data collection form
• Confirm the meeting 24 hours in advance`,
            },
            {
                title: '1.2 First Meeting Preparation',
                content: `• Review the client's pre-meeting questionnaire responses
• Prepare an agenda covering: goals discovery, current finances, risk profiling
• Ensure all compliance documents are ready (KYC, PDPA consent, advisory agreement)
• Set up the client profile in the system before the meeting
• Have brochures & presentation materials ready`,
            },
            {
                title: '1.3 Data Collection',
                content: `• Collect and verify identification documents
• Record personal details: DOB, marital status, dependants, occupation
• Gather financial data: income, expenses, assets, liabilities
• Document existing insurance policies with coverage amounts
• Record investment holdings and CPF balances
• Obtain signed consent forms (PDPA, advisory agreement)`,
            },
        ],
    },
    {
        id: 'needs-analysis',
        title: '2. Financial Needs Analysis',
        iconName: 'FileText',
        subsections: [
            {
                title: '2.1 Protection Needs',
                content: `• Calculate income replacement needs (10x annual income as baseline)
• Assess dependant support requirements (monthly amount × years needed)
• Include final expenses and outstanding liabilities
• Review existing coverage and identify gaps
• Consider Critical Illness coverage (3-5x annual income)
• Ensure adequate hospitalisation plan (minimum private ward)`,
            },
            {
                title: '2.2 Retirement Planning',
                content: `• Determine target retirement age and lifestyle expectations
• Calculate monthly retirement income needed (70-80% of current expenses)
• Factor in inflation (3-4% p.a.) and expected investment returns
• Analyse CPF LIFE projections and shortfall
• Compute required monthly savings to bridge the gap
• Consider phased retirement scenarios`,
            },
            {
                title: '2.3 Other Planning Areas',
                content: `• Education planning: estimate costs (local vs overseas), timeline
• Emergency fund: ensure 6-12 months expenses in liquid assets
• Estate planning: will, CPF nomination, insurance nomination
• Tax optimisation: SRS contributions, CPF top-ups
• Debt management: prioritise high-interest debt repayment`,
            },
        ],
    },
    {
        id: 'recommendations',
        title: '3. Recommendation & Presentation',
        iconName: 'Scale',
        subsections: [
            {
                title: '3.1 Report Preparation',
                content: `• Generate the financial report using the system
• Review all calculations for accuracy
• Prepare 2-3 product recommendations per gap area
• Include comparison tables with premiums and coverage
• Ensure recommendations are suitable for the client's risk profile
• Have the report reviewed by a senior advisor if needed`,
            },
            {
                title: '3.2 Presentation Meeting',
                content: `• Walk through the executive summary first
• Explain each gap area and its implications
• Present recommendations and explain the rationale
• Discuss affordability and prioritisation
• Address client questions and concerns
• Document the client's decisions and any changes requested
• Share the report via WhatsApp or email`,
            },
        ],
    },
    {
        id: 'compliance',
        title: '4. Compliance & Documentation',
        iconName: 'Shield',
        subsections: [
            {
                title: '4.1 Regulatory Requirements',
                content: `• Complete the Balanced Scorecard for every recommendation
• Ensure Product Suitability assessment is documented
• Provide the Product Summary and Bundled Product Disclosure
• Issue the Benefit Illustration for all insurance products
• Obtain client's signed acknowledgment of recommendations
• File all documents within 5 business days`,
            },
            {
                title: '4.2 Record Keeping',
                content: `• Maintain all client records for minimum 5 years after relationship ends
• Store signed documents digitally with backup
• Log all client interactions (meetings, calls, messages)
• Update the CRM after every client meeting
• Document any complaints and resolution steps taken`,
            },
        ],
    },
    {
        id: 'post-sale',
        title: '5. Post-Sale Servicing',
        iconName: 'Phone',
        subsections: [
            {
                title: '5.1 Policy Delivery',
                content: `• Follow up on application status within 3 business days
• Contact client immediately if additional requirements are needed
• Upon policy issuance, schedule a delivery meeting
• Walk through policy documents and key terms
• Ensure client understands the free-look period (14 days)
• Confirm all contact details and payment arrangements`,
            },
            {
                title: '5.2 Ongoing Service',
                content: `• Conduct annual reviews for all active clients
• Send birthday greetings and policy anniversary reminders
• Proactively reach out during major life events
• Assist with all claims processing and documentation
• Keep clients informed of relevant regulatory changes
• Provide market updates and educational content quarterly`,
            },
        ],
    },
    {
        id: 'claims',
        title: '6. Claims Management',
        iconName: 'AlertTriangle',
        subsections: [
            {
                title: '6.1 Claims Process',
                content: `• Respond to claims notifications within 4 hours
• Guide the client through required documentation
• Required documents typically include:
  - Medical report / discharge summary
  - Original receipts and invoices
  - Claim form (completed and signed)
  - Copy of identification document
  - Bank details for payment
• Submit claim to insurer within 2 business days
• Track claim status and update client weekly`,
            },
            {
                title: '6.2 Claims Follow-Up',
                content: `• If claim is pending > 14 days, escalate to insurer relationship manager
• Document all communication with the insurer
• If claim is rejected, review grounds and advise client on appeal options
• Maintain a claims log with dates, amounts, and outcomes
• Conduct a post-claims review to assess if coverage is still adequate`,
            },
        ],
    },
    {
        id: 'timelines',
        title: '7. Service Level Timelines',
        iconName: 'Clock',
        subsections: [
            {
                title: '7.1 Response Times',
                content: `⏱️ New lead response: Within 24 hours
⏱️ Meeting confirmation: 24 hours before
⏱️ Financial report delivery: Within 5 business days
⏱️ Application submission: Within 2 business days of sign-off
⏱️ Claims notification response: Within 4 hours
⏱️ Claims submission: Within 2 business days
⏱️ Annual review scheduling: 1 month before anniversary
⏱️ Complaint response: Within 1 business day
⏱️ Document filing: Within 5 business days`,
            },
        ],
    },
];

/**
 * Compiled plain-text representation of all canonical SOP sections for AI grounding.
 */
export const CANONICAL_SOP_TEXT = SOP_SECTIONS.map((section) => {
    const subsectionsText = section.subsections
        .map((sub) => `### ${sub.title}\n${sub.content}`)
        .join('\n\n');
    return `## ${section.title}\n\n${subsectionsText}`;
}).join('\n\n---\n\n');
