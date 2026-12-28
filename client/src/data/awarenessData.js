export const EDUCATIONAL_MODULES = [
  {
    id: 'intro',
    code: 'Module A',
    title: 'Introduction to Rainwater Harvesting',
    summary: 'Meaning, importance, household/community benefits, and groundwater recharge.',
    keywords: ['introduction', 'meaning', 'benefits', 'groundwater', 'recharge', 'basics'],
    sections: [
      {
        heading: 'What is Rainwater Harvesting?',
        text: 'Rainwater harvesting is the simple, sustainable practice of collecting, filtering, and storing rainwater from rooftops or land surfaces for later domestic use or for recharging underground aquifers instead of letting it run off into storm drains.',
      },
      {
        heading: 'Why It Is Important',
        text: 'Growing urban populations, seasonal monsoons, and over-extraction of borewells are rapidly depleting groundwater. Capturing clean rain right where it falls reduces pressure on municipal pipelines and water tankers.',
      },
      {
        heading: 'Household & Community Benefits',
        bullets: [
          'Provides an independent supplementary water source for gardening, cleaning, and flushing.',
          'Reduces monthly water bills and electricity used for deep borewell pumping.',
          'Minimizes urban street flooding and stormwater drain overflow during heavy downpours.',
        ],
      },
      {
        heading: 'Importance of Groundwater Recharge',
        text: 'Directing filtered rainwater into recharge pits or borewell shafts replenishes local water tables, improves borewell sustainability during summer, and helps restore natural soil moisture.',
      },
    ],
  },
  {
    id: 'types',
    code: 'Module B',
    title: 'Types of Rainwater Harvesting',
    summary: 'Rooftop harvesting, surface runoff, groundwater recharge, and storage systems.',
    keywords: ['types', 'rooftop', 'surface runoff', 'recharge', 'storage'],
    sections: [
      {
        heading: '1. Rooftop Rainwater Harvesting',
        text: 'Rain falling on building roofs (concrete, metal sheet, or tiles) is collected via gutters and downpipes. Because rooftops are elevated and relatively clean, this method yields high-quality water ideal for residential and institutional buildings.',
      },
      {
        heading: '2. Surface Runoff Harvesting',
        text: 'Rainwater flowing across paved courtyards, campuses, parks, or roads is channeled into retention ponds, contour trenches, or recharge wells. Common in large campuses and community layouts.',
      },
      {
        heading: '3. Groundwater Recharge Systems',
        text: 'Instead of storing water in surface tanks, filtered rainwater is directed underground through recharge pits, percolation trenches, or defunct borewells to raise the local water table.',
      },
      {
        heading: '4. Rainwater Storage Systems',
        text: 'Filtered water is stored in covered overhead, ground-level, or underground sumps for direct non-potable domestic use (or potable use only after proper treatment and testing).',
      },
    ],
  },
  {
    id: 'components',
    code: 'Module C',
    title: 'Components of a Rooftop Harvesting System',
    summary: 'Catchment, gutters, first-flush diverter, filter unit, storage tank, and recharge pit.',
    keywords: ['components', 'catchment', 'gutters', 'downpipes', 'first-flush', 'filter', 'tank', 'recharge pit'],
    sections: [
      {
        heading: '1. Rooftop Catchment',
        text: 'The roof surface that receives rainfall directly. Smooth, non-toxic surfaces like RCC concrete or coated metal sheets maximize runoff.',
      },
      {
        heading: '2. Gutters and Downpipes',
        text: 'Channels fixed along roof edges with coarse leaf-mesh screens that carry rainwater safely down to the filtration unit.',
      },
      {
        heading: '3. First-Flush Arrangement',
        text: 'A simple vertical pipe or valve that diverts the first 1–2 mm of rain from each storm, washing away roof dust, leaves, and bird droppings before water enters the filter.',
      },
      {
        heading: '4. Filtration Unit',
        text: 'A chamber layered with coarse gravel, fine sand, and activated charcoal (or a commercial mesh/sand filter) that removes suspended silt and debris.',
      },
      {
        heading: '5. Storage Tank',
        text: 'A covered, mosquito-proof tank or underground sump with an overflow pipe for storing filtered rainwater.',
      },
      {
        heading: '6. Recharge Pit',
        text: 'A pit filled with boulders, gravel, and sand that receives tank overflow or direct filtered runoff to percolate water safely into the ground.',
      },
    ],
  },
  {
    id: 'install',
    code: 'Module D',
    title: 'How to Install a System',
    summary: '7 clear step-by-step actions from roof selection to ongoing maintenance.',
    keywords: ['install', 'installation', 'steps', 'setup', 'how to'],
    steps: [
      'Identify a suitable rooftop catchment (clean, accessible, and free from toxic coatings).',
      'Measure the roof area (Length × Width in m²) to estimate potential collection.',
      'Install properly sloped gutters and downpipes fitted with coarse leaf screens.',
      'Provide a first-flush arrangement at the base of the downpipe to discard initial dirty runoff.',
      'Install an appropriate sand-gravel-charcoal or mesh filter before storage/recharge.',
      'Connect the filtered outlet to a covered storage tank or a groundwater recharge pit.',
      'Inspect and maintain the system regularly before, during, and after every monsoon.',
    ],
  },
  {
    id: 'maintenance',
    code: 'Module E',
    title: 'Maintenance and Safety',
    summary: 'Cleaning, mosquito prevention, tank covers, and drinking-water safety.',
    keywords: ['maintenance', 'safety', 'cleaning', 'mosquito', 'drinking', 'testing', 'filter'],
    safetyWarning:
      'Important Safety Notice: Collected rainwater is NOT automatically safe to drink. Appropriate treatment (such as multi-stage filtration plus boiling, UV, or chlorination) and water-quality testing are required before drinking.',
    sections: [
      {
        heading: 'Routine Cleaning & Debris Removal',
        bullets: [
          'Sweep and wash the rooftop catchment before the first monsoon rains.',
          'Clear leaves, twigs, and silt from gutters, leaf screens, and downpipes.',
          'Drain and clean the first-flush diverter pipe after heavy rain events.',
        ],
      },
      {
        heading: 'Filter, Pipe & Tank Inspection',
        bullets: [
          'Wash or replace top sand and gravel filter media annually.',
          'Inspect pipes, joints, and tank walls periodically for leaks or cracks.',
          'Keep storage tank lids tightly closed and fit fine mosquito-proof mesh on all inlets and overflow vents to prevent dengue/malaria mosquito breeding.',
        ],
      },
    ],
  },
  {
    id: 'tips',
    code: 'Module F',
    title: 'Water Conservation Tips',
    summary: 'Practical water-saving actions for homes, colleges, offices, and communities.',
    keywords: ['tips', 'conservation', 'homes', 'colleges', 'offices', 'communities', 'reuse'],
    sections: [
      {
        heading: 'At Home',
        bullets: [
          'Fit low-flow aerators on taps and fix dripping faucets immediately.',
          'Use harvested rainwater for gardening, floor mopping, and vehicle washing.',
          'Run washing machines only with full loads.',
        ],
      },
      {
        heading: 'In Colleges & Offices',
        bullets: [
          'Channel large building rooftops into campus groundwater recharge pits.',
          'Install push-taps or sensor taps in washrooms to prevent accidental wastage.',
          'Reuse RO reject water safely for landscaping and toilet flushing where plumbed.',
        ],
      },
      {
        heading: 'In Communities',
        bullets: [
          'Organize pre-monsoon gutter and recharge-pit cleaning drives in apartments.',
          'Keep storm drains free of plastic waste so clean runoff can percolate.',
        ],
      },
    ],
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: 'What is the primary purpose of a first-flush diverter in a rooftop rainwater harvesting system?',
    options: [
      'To increase water pressure in the house',
      'To discard the initial dirty runoff carrying roof dust and debris',
      'To heat the stored rainwater',
      'To pump water from a borewell',
    ],
    correctIndex: 1,
    explanation:
      'The first 1–2 mm of rain washes dust, leaves, and bird droppings off the roof. The first-flush unit diverts this initial dirty water away from the filter and tank.',
  },
  {
    id: 2,
    question: 'Which roof material typically provides the highest rainwater runoff efficiency?',
    options: [
      'Thick grass turf',
      'Unpaved gravel',
      'Smooth corrugated metal sheet',
      'Loose soil',
    ],
    correctIndex: 2,
    explanation:
      'Smooth, non-absorbent surfaces like corrugated metal sheets (~0.90) and RCC concrete (~0.80–0.85) lose very little water to absorption.',
  },
  {
    id: 3,
    question: 'What is the formula used by JALRAKSHA to estimate harvested rainwater (in litres)?',
    options: [
      'Roof Area (m²) × Rainfall (mm) × Runoff Coefficient',
      'Roof Area (m²) + Rainfall (mm) + Runoff Coefficient',
      'Rainfall (mm) ÷ Roof Area (m²)',
      'Household Members × Storage Days',
    ],
    correctIndex: 0,
    explanation:
      '1 mm of rain on 1 m² equals 1 litre. Multiplying Roof Area (m²) × Rainfall (mm) × Runoff Coefficient gives harvestable litres.',
  },
  {
    id: 4,
    question: 'Why must storage tank lids and overflow vents be sealed with fine mesh?',
    options: [
      'To make the tank look decorative',
      'To prevent mosquito breeding and keep pests out',
      'To increase evaporation',
      'To block rainwater from entering',
    ],
    correctIndex: 1,
    explanation:
      'Covered lids and fine mosquito-proof mesh prevent mosquitoes (such as dengue vectors) and insects from breeding inside the tank.',
  },
  {
    id: 5,
    question: 'Is untreated rooftop rainwater automatically safe to drink?',
    options: [
      'Yes, all rainwater is sterile',
      'Yes, if the roof is painted',
      'No, appropriate treatment and water-quality testing are required first',
      'Only during winter',
    ],
    correctIndex: 2,
    explanation:
      'Rooftop runoff can pick up dust, bird droppings, and microbes. Treatment (filtration + disinfection) and testing are required before drinking.',
  },
  {
    id: 6,
    question: 'What is a groundwater recharge pit designed to do?',
    options: [
      'Store drinking water above ground',
      'Allow filtered rainwater to percolate into the soil and replenish aquifers',
      'Filter kitchen wastewater',
      'Measure daily rainfall in millimetres',
    ],
    correctIndex: 1,
    explanation:
      'A recharge pit filled with boulders, gravel, and sand channels filtered rainwater underground to raise depleted water tables.',
  },
  {
    id: 7,
    question: 'Which layer is commonly used inside a simple rainwater filtration chamber?',
    options: [
      'Coarse gravel, fine sand, and charcoal',
      'Plastic bags and paper',
      'Clay mud only',
      'Salt and sugar',
    ],
    correctIndex: 0,
    explanation:
      'Gravel, sand, and charcoal layers trap suspended particles and improve clarity before water enters storage or a recharge pit.',
  },
  {
    id: 8,
    question: 'When is the best time to sweep the rooftop and clean gutters?',
    options: [
      'Never',
      'Pre-monsoon (before the rainy season begins)',
      'Only after the tank overflows',
      'Every 5 years',
    ],
    correctIndex: 1,
    explanation:
      'Pre-monsoon cleaning ensures accumulated summer dust and leaves are removed before the first heavy rains.',
  },
  {
    id: 9,
    question: 'What is the first step in installing a rooftop rainwater harvesting system?',
    options: [
      'Digging a deep borewell',
      'Identifying a suitable rooftop catchment and measuring its area',
      'Buying a water tanker',
      'Removing all gutters',
    ],
    correctIndex: 1,
    explanation:
      'Installation begins by identifying a clean, suitable roof catchment and measuring its area to size the rest of the system.',
  },
  {
    id: 10,
    question: 'Which of the following is a community benefit of widespread rainwater harvesting?',
    options: [
      'Higher stormwater flooding on streets',
      'Increased borewell depletion',
      'Reduced urban waterlogging and improved local groundwater levels',
      'Higher municipal water bills',
    ],
    correctIndex: 2,
    explanation:
      'Capturing rooftop runoff reduces peak stormwater load on street drains and helps recharge community groundwater.',
  },
];

export const AWARENESS_FAQS = [
  {
    question: 'What is rainwater harvesting?',
    answer:
      'Rainwater harvesting is the collection and storage of rainwater from rooftops or surface catchments for reuse or groundwater recharge, rather than letting it run off into drains.',
  },
  {
    question: 'How much water can a rooftop collect?',
    answer:
      'It depends on roof area, local rainfall, and surface runoff coefficient: Harvested Litres = Roof Area (m²) × Rainfall (mm) × Runoff Coefficient. For example, a 100 m² concrete roof (0.80) receiving 900 mm of rain can collect about 72,000 litres.',
  },
  {
    question: 'What is a first-flush system?',
    answer:
      'A first-flush diverter is a simple pipe or valve that discards the first 1–2 mm of rain from each storm, which carries roof dust, leaves, and bird droppings, keeping the rest of the collected water cleaner.',
  },
  {
    question: 'Why is filtration necessary?',
    answer:
      'Filtration removes suspended silt, leaves, and debris before water enters a storage tank or recharge pit, preventing clogging, odor, and sediment buildup.',
  },
  {
    question: 'What is a recharge pit?',
    answer:
      'A recharge pit is an excavated pit filled with layers of boulders, gravel, and coarse sand that allows filtered rainwater to percolate into the ground and replenish groundwater aquifers.',
  },
  {
    question: 'How often should a harvesting system be maintained?',
    answer:
      'Clean roofs and gutters before the monsoon, check leaf screens and first-flush valves monthly during the rainy season, and wash or refresh filter media once a year.',
  },
  {
    question: 'Can collected rainwater be used for drinking?',
    answer:
      'Not automatically. Untreated rainwater is suitable for gardening, flushing, cleaning, and recharge. For drinking, it must undergo proper filtration, disinfection (boiling, UV, or chlorination), and water-quality testing.',
  },
];

export const COMMUNITY_AWARENESS_CONTENT = {
  campaigns: [
    '“Catch the Rain Where It Falls” neighborhood pledge drive before monsoon season.',
    'Apartment & Ward Water Audit Week using JALRAKSHA to estimate rooftop potential.',
  ],
  collegePrograms: [
    'Student NSS / Eco-Club rooftop mapping and awareness workshops for local households.',
    'Campus demonstration unit showing a working gutter, first-flush pipe, and sand filter.',
  ],
  slogans: [
    'Every Drop Counts – Save Water, Secure Tomorrow.',
    'Harvest the Rain, Recharge the Earth.',
    'Your Roof Can Be Your Water Source.',
  ],
  adoptionTips: [
    'Start small: even a single downpipe connected to a 1,000 L drum or recharge pit makes a difference.',
    'Share your JALRAKSHA feasibility report with neighbors or apartment committees to encourage group adoption.',
  ],
};

export const AWARENESS_AI_QUESTIONS = [
  'How can I start rainwater harvesting at home?',
  'Which components do I need?',
  'How do I maintain a rainwater harvesting system?',
  'How can my college save more water?',
];
