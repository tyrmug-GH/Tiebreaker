import { DecisionResult } from './types';

export const DECISION_SUGGESTIONS = [
  {
    title: "Buy an Electric Vehicle vs. Keep my Gas Car",
    description: "Current gas car is 7 years old, requiring more repairs. Thinking of shifting to a mid-tier EV. Is the premium worth it?",
    type: "comparison" as const,
    context: "Budget is $40k total. Have a garage to install a home level 2 charger."
  },
  {
    title: "Should I accept a Remote Job Offer?",
    description: "Offer is from a Silicon Valley startup. Pays 15% less than current job, but 100% remote with flexible hours.",
    type: "pros_cons" as const,
    context: "Currently commuting 45 mins each way in traffic. Corporate life is stable but tedious."
  },
  {
    title: "Renew our city apartment lease for another year",
    description: "Landlord wants a 6% rent hike. We want to buy a house in 2-3 years, but moving now will cost a lot upfront.",
    type: "swot" as const,
    context: "We love the location, close to friends and work, but space is cramped."
  },
  {
    title: "Bootstrap the new SaaS product or seek angel funding?",
    description: "Have a working MVP with 10 paid beta testers. Venture capital or angel funding would speed up hiring but dilute equity.",
    type: "swot" as const,
    context: "Can support myself for 8 months with personal savings."
  }
];

export const INITIAL_DECISIONS: DecisionResult[] = [
  {
    id: "sample-ev-comparison",
    title: "Buy Electric Vehicle vs Keep Gas Car",
    description: "Debating purchasing a new EV now vs keeping my older reliable gas sedan for another 2-3 years.",
    context: "Primary goals are lowering carbon footprint, saving on fuel, and maintaining budget predictability. Yearly mileage is 14,000 miles.",
    type: "comparison",
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(), // 3 days ago
    comparisonData: {
      options: [
        { id: "opt-1", name: "Keep Gas Sedan", description: "Maintain existing funded sedan. High familiarity, normal fuel cost." },
        { id: "opt-2", name: "Buy Mid-Range EV", description: "Convert to battery-power. Higher initial cost but superior operating cost." }
      ],
      criteria: [
        { id: "crit-1", name: "Acquisition Cost", description: "Immediate capital expenditure required of your savings.", weight: 5 },
        { id: "crit-2", name: "Fuel & Power Costs", description: "Weekly operational fuel expenses or home utility costs.", weight: 4 },
        { id: "crit-4", name: "Ecological Impetus", description: "Direct carbon footprint impact representing personal ethics.", weight: 3 },
        { id: "crit-5", name: "Reliability & Care", description: "Predictability of repairs, battery durability, and mechanic checks.", weight: 3 }
      ],
      matrix: [
        { optionId: "opt-1", criterionId: "crit-1", score: 5, explanation: "Zero acquisition cost. The sedan is completely paid off, making it extremely cost-effective in the short term." },
        { optionId: "opt-2", criterionId: "crit-1", score: 2, explanation: "Significant outlay of savings or $500 monthly financing cost, leading to immediate cash flow compression." },
        { optionId: "opt-1", criterionId: "crit-2", score: 2, explanation: "Subject to erratic gas prices. Expected annual fuel costs are $1,850 based on average economy." },
        { optionId: "opt-2", criterionId: "crit-2", score: 5, explanation: "Home electricity charging costs equate to roughly $420 annually, representing massive day-to-day savings." },
        { optionId: "opt-1", criterionId: "crit-4", score: 1, explanation: "Continuous carbon tailpipe emissions, producing ~4.6 metric tons of CO2 annually." },
        { optionId: "opt-2", criterionId: "crit-4", score: 5, explanation: "Zero tailpipe emissions. Fully powered by clean grid electrical charging." },
        { optionId: "opt-1", criterionId: "crit-5", score: 2, explanation: "Frequent aging part checkups expected. High risk of costly transmission or engine breakdown repairs." },
        { optionId: "opt-2", criterionId: "crit-5", score: 4, explanation: "Exceptional system reliability. Minimal moving parts mean brake wear and tire swaps are the primary needs." }
      ],
      summary: "This represents a classic clash between immediate cash flow comfort (Keep Gas Car) and long-term operating efficiency paired with personal values (Buy EV). Key thresholds hinge on the capital weight score.",
      recommendation: "Keep Gas Car wins slightly in short-term cash preservation. However, if environmental impact and maintenance peace of mind represent a larger priority, the EV transition yields immense value after Year 2."
    }
  },
  {
    id: "sample-remote-work",
    title: "Bootstrap Startup vs Raise Angel Capital",
    description: "Evaluating the financial and strategic trade-off of launching our new analytics startup via self-funding vs taking outside investment.",
    context: "Currently have an MVP showing early traction. No revenue yet but plenty of user interest.",
    type: "pros_cons",
    createdAt: new Date(Date.now() - 3600000 * 24 * 7).toISOString(), // 7 days ago
    prosConsData: {
      items: [
        { id: "pc-1", type: "pro", title: "100% Equity Retention", description: "Founders maintain full control and ownership, capturing maximum future upside.", category: "Financial", weight: 5 },
        { id: "pc-2", type: "pro", title: "Complete Strategic Autonomy", description: "No board of directors or investors demanding aggressive growth targets; build at your own pace.", category: "Control", weight: 4 },
        { id: "pc-3", type: "con", title: "Severe Financial Strain", description: "Must cover server bills, marketing, and minimal life costs out of personal pockets with zero paycheck safety.", category: "Risk", weight: 5 },
        { id: "pc-4", type: "con", title: "Slower Speed to Market", description: "Inability to hire engineers means engineering, support, and sales velocity are bottlenecked by founder bandwidth.", category: "Speed", weight: 4 },
        { id: "pc-5", type: "pro", title: "Forced Product-Market Focus", description: "Zero excess capital forces the team to build strictly what users will pay for, eliminating feature bloat.", category: "Product", weight: 3 }
      ],
      summary: "Bootstrapping is a high-control, high-risk pathway. The direct limiting constraint is personal runway length.",
      recommendation: "If personal runway permits at least 9 months of operation, bootstrapping is highly favored. If rapid deployment is a competitive necessity, investor capital becomes invaluable."
    }
  }
];
