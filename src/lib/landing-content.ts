// Single source of truth for verified landing page content and AI grounding.
// Every fact here is strictly derived from and verified against the actual Landing page UI.

export const LANDING_HERO = {
    company: 'One Affinity (One Affinity Pte. Ltd. Singapore)',
    tagline: 'Build your practice with AI on your side',
    mission: 'One Affinity is looking for ambitious financial advisors in Singapore. Get AI-powered tools, mentorship, and a modern platform — so you can focus on what matters: your clients.',
};

export const LANDING_WHY_JOIN = [
    {
        title: 'AI-Powered Tools',
        description: 'Generate comprehensive client reports in minutes. Our AI handles analysis, gap identification, and recommendation drafting — so you can see more clients.',
    },
    {
        title: 'Competitive Earnings',
        description: 'Attractive commission structures, performance bonuses, and a clear path to senior partnership. Your effort translates directly to income.',
    },
    {
        title: 'Compliance Sorted',
        description: 'MAS-aligned documentation produced automatically. Audit trails, risk profiling, and suitability assessments — all handled for you.',
    },
];

export const LANDING_BENEFITS = [
    'AI-driven client report generation',
    'Smart consultation workflow tools',
    'Mentorship from senior partners',
    'Modern tech-enabled practice',
    'Competitive commission structure',
    'Full compliance & audit support',
    'Leads & client referral pipeline',
    'Ongoing training & development',
];

export const LANDING_CANDIDATE_PROFILES = [
    {
        role: 'Licensed FA Reps',
        details: 'MAS RNF (Representative Notification Framework) registered or in-progress',
    },
    {
        role: 'Client-Focused',
        details: 'Passionate about helping people',
    },
    {
        role: 'Growth Mindset',
        details: 'Eager to learn & leverage AI',
    },
];

export const LANDING_APPLICATION_DETAILS = {
    process: 'Click the "Apply Now" button on the landing page (navigates to /login to create an account or sign in).',
    fee: 'No application fee ($0)',
    responseTimeline: 'Response within 3 business days',
    portal: 'All applications are initiated directly on the One Affinity web platform via "Apply Now".',
};

/**
 * Compiled verified landing text for AI grounding.
 */
export const CANONICAL_LANDING_TEXT = `
# ONE AFFINITY — ADVISOR RECRUITMENT & PLATFORM INFORMATION

## Company Overview
- Company: ${LANDING_HERO.company}
- Tagline: "${LANDING_HERO.tagline}"
- Opportunity: ${LANDING_HERO.mission}

## Who We're Looking For
- We welcome both experienced advisors and driven newcomers ready to build an advisory career.
${LANDING_CANDIDATE_PROFILES.map((p) => `- **${p.role}**: ${p.details}`).join('\n')}

## Why Join One Affinity (Core Offerings)
${LANDING_WHY_JOIN.map((w) => `### ${w.title}\n${w.description}`).join('\n\n')}

## What Advisors Get
${LANDING_BENEFITS.map((b) => `- ${b}`).join('\n')}

## Application Details
- **How to Apply**: ${LANDING_APPLICATION_DETAILS.process}
- **Application Fee**: ${LANDING_APPLICATION_DETAILS.fee}
- **Response Timeline**: ${LANDING_APPLICATION_DETAILS.responseTimeline}
- **Recruitment Channel**: ${LANDING_APPLICATION_DETAILS.portal}

## Scope & Advisory Boundaries
- This assistant exclusively answers questions about joining One Affinity as a financial advisor and our platform features.
- **No Stock/Investment Tips**: Strictly refuse stock picks, market forecasts, crypto tips, or individual financial advice.
- **Unspecified Details**: If asked about details not listed on the landing page (such as exact commission payout percentages, quotas, or office addresses), state clearly that the landing page does not specify these details and encourage the visitor to click "Apply Now" to connect with the team.
`.trim();
