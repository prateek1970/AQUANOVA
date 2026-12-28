export const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/calculator', label: 'Calculator' },
  { path: '/analytics', label: 'Rainfall Analytics' },
  { path: '/storage', label: 'Storage Estimator' },
  { path: '/awareness', label: 'Awareness Centre' },
  { path: '/assistant', label: 'AI Assistant' },
  { path: '/feedback', label: 'Community Feedback' },
  { path: '/reports', label: 'Generate Report' },
];

export const RUNOFF_PRESETS = [
  { id: 'concrete', label: 'Concrete', coefficient: 0.8, desc: 'RCC / Concrete slab (approx. 0.80)' },
  { id: 'metal', label: 'Metal Sheet', coefficient: 0.9, desc: 'Corrugated metal roof (approx. 0.90)' },
  { id: 'tiles', label: 'Clay Tiles', coefficient: 0.75, desc: 'Traditional clay/pitched tiles (approx. 0.75)' },
  { id: 'other', label: 'Other', coefficient: 0.7, desc: 'Custom or mixed roof surface (adjust below)' },
];

export const RAINFALL_PERIODS = [
  { id: 'Annual', label: 'Annual', hint: 'Total annual rainfall in millimetres (mm/year)' },
  { id: 'Monthly', label: 'Monthly', hint: 'Monthly rainfall in millimetres (mm/month)' },
];

// Clearly labelled demonstration data for Home Page
export const DEMO_LANDING_STATS = [
  {
    id: 'demo-roof',
    label: 'Sample Roof Catchment',
    value: '120 m²',
    detail: 'Typical urban home (Demo Data)',
  },
  {
    id: 'demo-rain',
    label: 'Sample Annual Rainfall',
    value: '900 mm',
    detail: 'Reference seasonal baseline (Demo Data)',
  },
  {
    id: 'demo-yield',
    label: 'Estimated Annual Yield',
    value: '91,800 L',
    detail: 'At 0.85 RCC coefficient (Demo Data)',
  },
  {
    id: 'demo-days',
    label: 'Household Water Offset',
    value: '~153 Days',
    detail: '4 people at 150 L/day (Demo Data)',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Enter Roof & Rainfall Details',
    description: 'Provide your rooftop area, surface material, and local rainfall data.',
  },
  {
    step: '02',
    title: 'Compute Harvesting Potential',
    description: 'JALRAKSHA applies standard runoff coefficients to estimate collectible liters.',
  },
  {
    step: '03',
    title: 'Size Your Storage Tank',
    description: 'Match household daily water demand and dry-spell days to an optimal tank size.',
  },
  {
    step: '04',
    title: 'Download & Act',
    description: 'Export your feasibility report and follow best-practice filtration & maintenance.',
  },
];

export const DEMO_MONTHLY_PROFILE = [
  { month: 'Jan', share: 0.01, demoMm: 8 },
  { month: 'Feb', share: 0.01, demoMm: 10 },
  { month: 'Mar', share: 0.02, demoMm: 18 },
  { month: 'Apr', share: 0.05, demoMm: 45 },
  { month: 'May', share: 0.11, demoMm: 98 },
  { month: 'Jun', share: 0.16, demoMm: 145 },
  { month: 'Jul', share: 0.19, demoMm: 170 },
  { month: 'Aug', share: 0.16, demoMm: 142 },
  { month: 'Sep', share: 0.15, demoMm: 136 },
  { month: 'Oct', share: 0.10, demoMm: 90 },
  { month: 'Nov', share: 0.03, demoMm: 28 },
  { month: 'Dec', share: 0.01, demoMm: 10 },
];

export const DEMO_ANNUAL_RAINFALL = [
  { year: '2021 (Demo)', rainfallMm: 860 },
  { year: '2022 (Demo)', rainfallMm: 940 },
  { year: '2023 (Demo)', rainfallMm: 815 },
  { year: '2024 (Demo)', rainfallMm: 910 },
  { year: '2025 (Demo)', rainfallMm: 900 },
];

export const AWARENESS_COMPONENTS = [
  {
    step: 'Step 1',
    title: 'Roof Catchment Surface',
    description:
      'The rooftop acts as the primary collection surface. Smooth, non-toxic materials like RCC concrete or coated metal sheets maximize runoff efficiency.',
  },
  {
    step: 'Step 2',
    title: 'Downpipes & Gutters',
    description:
      'Channels fixed along roof edges carry rainwater safely to vertical pipes. Coarse leaf screens prevent debris from entering the system.',
  },
  {
    step: 'Step 3',
    title: 'First-Flush Diverter',
    description:
      'Discards the first 1–2 mm of rainfall from each storm, which carries dust, bird droppings, and rooftop pollutants, keeping stored water clean.',
  },
  {
    step: 'Step 4',
    title: 'Filtration Chamber',
    description:
      'Multi-layer filter chamber (coarse gravel, fine sand, and charcoal) removes suspended particles before water enters the storage tank or recharge pit.',
  },
  {
    step: 'Step 5',
    title: 'Storage Tank / Recharge Pit',
    description:
      'Clean water is stored in an underground/overhead sump for domestic use or directed into a groundwater recharge pit to replenish local aquifers.',
  },
];

export const MAINTENANCE_GUIDE = [
  {
    phase: 'Pre-Monsoon (May)',
    tasks: [
      'Sweep and wash the rooftop catchment thoroughly.',
      'Clear leaves and silt from gutters, mesh screens, and downspouts.',
      'Inspect and clean the first-flush diverter valve and sand filter media.',
    ],
  },
  {
    phase: 'During Monsoon (Jun – Oct)',
    tasks: [
      'Verify the first-flush chamber drains properly after heavy rain events.',
      'Check overflow pipes and mosquito-proof mesh covers on tank vents.',
      'Monitor water clarity and test stored water periodically if used for domestic needs.',
    ],
  },
  {
    phase: 'Post-Monsoon (Nov – Dec)',
    tasks: [
      'Wash and sun-dry filter gravel and sand layers if sediment has accumulated.',
      'Inspect storage tank walls and covers for cracks or algae growth.',
      'Record seasonal water savings to evaluate system performance.',
    ],
  },
];

export const RWH_BENEFITS = [
  {
    title: 'Reduces Municipal & Borewell Dependency',
    detail: 'Supplements household non-potable and domestic water needs during dry months.',
  },
  {
    title: 'Recharges Depleted Groundwater',
    detail: 'Directing excess roof runoff into recharge pits raises local water table levels.',
  },
  {
    title: 'Prevents Urban Waterlogging',
    detail: 'Capturing rooftop runoff reduces peak stormwater load on street drains.',
  },
  {
    title: 'Lowers Water Bills & Energy Use',
    detail: 'Less reliance on deep borewell pumping and private water tankers saves electricity and cost.',
  },
];

export const AWARENESS_FAQS = [
  {
    question: 'Can harvested rainwater be used for drinking?',
    answer:
      'With proper first-flush diversion, multi-stage sand/charcoal filtration, and disinfection (boiling, UV, or chlorination), rainwater can be made potable. Without disinfection, it is ideal for gardening, flushing, washing, and groundwater recharge.',
  },
  {
    question: 'How much roof area is needed to start rainwater harvesting?',
    answer:
      'Even a small 50 m² roof in an area receiving 800 mm of annual rainfall can capture over 34,000 liters per year (at 0.85 runoff coefficient). Every roof size contributes meaningfully.',
  },
  {
    question: 'What if I do not have space for a large storage tank?',
    answer:
      'You can install a compact groundwater recharge pit or connect filtered roof water directly to an existing borewell recharge shaft, which requires minimal surface space.',
  },
  {
    question: 'How often does the filtration unit need cleaning?',
    answer:
      'Inspect mesh screens monthly during the monsoon, drain the first-flush pipe after major storms, and wash or replace top sand/gravel layers once a year before the monsoon.',
  },
];

export const DEMO_SURVEY_BASELINE = {
  totalResponsesLabel: 'Sample Community Baseline (Demo Data)',
  awarenessDistribution: [
    { label: 'Interested in installing RWH', count: 18 },
    { label: 'Already practicing RWH', count: 7 },
    { label: 'Need technical guidance', count: 12 },
  ],
  primaryChallenges: [
    { label: 'Lack of cost/sizing clarity', count: 15 },
    { label: 'Space constraints for tanks', count: 11 },
    { label: 'Maintenance concerns', count: 8 },
  ],
};
