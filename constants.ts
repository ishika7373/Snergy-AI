
import { ScoringParameter } from "./types";

export const TRACXN_API_KEY = "";

export const DEFAULT_PARAMETERS: ScoringParameter[] = [
  // Strategy and Fit
  { id: "brand_fit", name: "Brand Positioning & Fit", weight: 100, category: "Strategy and Fit" },
  { id: "value_alignment", name: "Value Alignment", weight: 75, category: "Strategy and Fit" },

  // Market and Product Potential
  { id: "audience_overlap", name: "Audience Overlap", weight: 75, category: "Market and Product Potential" },
  { id: "product_synergy", name: "Product Line Synergy", weight: 75, category: "Market and Product Potential" },

  // Execution & Commercial Viability
  { id: "commercial_viability", name: "Commercial Viability", weight: 100, category: "Execution & Commercial Viability" },
  { id: "historical_collab", name: "Historical Collaboration", weight: 75, category: "Execution & Commercial Viability" },
];

export const MOCK_TRACXN_DATA = {
  note: "Real Tracxn API calls require a backend proxy due to CORS. Using simulated data extraction for this demo environment if fetch fails.",
};

export const FITNESS_FNB_KNOWLEDGE_BASE = `
  **DOMAIN KNOWLEDGE: SUCCESSFUL F&B X FITNESS INTEGRATIONS**
  
  Use these case studies as BENCHMARKS for high synergy (Rating 5/5).
  
  **Global Success Stories:**
  1. **Equinox x Juice Press (USA)**: 
     - *Model*: In-gym retail integration.
     - *Why it worked*: Solved the "post-workout nutrition window" pain point immediately. High-end positioning alignment.
  2. **Strava x Chipotle (USA)**:
     - *Model*: Digital Rewards (Gamification).
     - *Why it worked*: "Run to earn". Connected digital effort to physical reward. Zero operational friction at the gym.
  3. **Barry's Bootcamp x Fuel Bar (Global)**:
     - *Model*: Native vertical integration.
     - *Why it worked*: Pre-ordering smoothies before class creates sunk cost & convenience. 
  4. **Joe & The Juice x Barry's (Nordics)**:
     - *Model*: Co-location.
     - *Why it worked*: Shared "health-conscious but trendy" audience. Lifestyle signaling.

  **Indian Market Benchmarks:**
  1. **Cult.fit x Eat.fit (Now Curefoods)**:
     - *Model*: Ecosystem Integration.
     - *Why it worked*: The app served as a single point for burning calories and consuming them. (Operational complexity was high, use as caution for "Operational Feasibility").
  2. **MyProtein x Gym Chains**:
     - *Model*: Affiliate & Sampling.
     - *Why it worked*: Trust transfer from coach/gym to the supplement brand.
  3. **Raw Pressery x Yoga Studios**:
     - *Model*: Event sponsorship & cooler placement.
     - *Why it worked*: Aligned "Detox" value proposition with Yoga ethos.
  4. **Blue Tokai x Crossfit Boxes (Informal)**:
     - *Model*: Pop-ups during community throwdowns.
     - *Why it worked*: Caffeine as a performance enhancer + community building.

  **Key Success Factors for F&B x Fitness:**
  - **Convenience**: Must reduce friction (e.g., ready-to-drink > cooking ingredients).
  - **Signaling**: The brand must look good in a gym selfie.
  - **Science**: Protein/Caffeine content matters for this demographic.
`;
