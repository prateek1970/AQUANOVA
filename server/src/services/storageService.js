const HOUSEHOLD_TYPES = [
  'Individual house',
  'Apartment',
  'Hostel',
  'School',
  'Other',
];

const PLANNING_LIMITATIONS = [
  'Rainfall frequency and seasonal distribution',
  'Effective rooftop catchment area',
  'Rainwater collection and filtration efficiency',
  'Available space and tank geometry',
  'Overflow and first-flush diversion arrangements',
  'Day-to-day household demand variation',
  'Local structural and civil engineering requirements',
];

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function validateStoragePayload(body = {}) {
  const errors = {};

  const rawPeople = body.people;
  const rawDaily = body.dailyDemandPerPersonL;
  const rawDays = body.storageDays;
  const rawExtra = body.additionalDailyDemandL;

  if (rawPeople === undefined || rawPeople === null || rawPeople === '') {
    errors.people = 'Number of household members is required.';
  } else {
    const p = Number(rawPeople);
    if (!isFiniteNumber(p) || !Number.isInteger(p) || p < 1) {
      errors.people = 'Number of people must be a positive whole number (at least 1).';
    } else if (p > 10000) {
      errors.people = 'Number of people cannot exceed 10,000.';
    }
  }

  if (rawDaily === undefined || rawDaily === null || rawDaily === '') {
    errors.dailyDemandPerPersonL = 'Daily water requirement per person is required.';
  } else {
    const d = Number(rawDaily);
    if (!isFiniteNumber(d) || d <= 0) {
      errors.dailyDemandPerPersonL = 'Daily water requirement must be greater than 0 litres.';
    } else if (d > 5000) {
      errors.dailyDemandPerPersonL = 'Daily water requirement per person seems too high (max 5,000 L).';
    }
  }

  if (rawDays === undefined || rawDays === null || rawDays === '') {
    errors.storageDays = 'Number of storage days is required.';
  } else {
    const days = Number(rawDays);
    if (!isFiniteNumber(days) || !Number.isInteger(days) || days < 1) {
      errors.storageDays = 'Storage duration must be a positive whole number (at least 1 day).';
    } else if (days > 365) {
      errors.storageDays = 'Storage duration cannot exceed 365 days.';
    }
  }

  if (rawExtra !== undefined && rawExtra !== null && rawExtra !== '') {
    const extra = Number(rawExtra);
    if (!isFiniteNumber(extra) || extra < 0) {
      errors.additionalDailyDemandL = 'Additional daily water requirement cannot be negative.';
    }
  }

  return errors;
}

function getPlanningIndicator(totalStorageDemandL) {
  if (totalStorageDemandL <= 2000) {
    return {
      tier: 'Compact Storage (<= 2 kL)',
      summary:
        'Preliminary indicator suggests a compact modular tank or drum setup for short-term backup.',
    };
  }
  if (totalStorageDemandL <= 10000) {
    return {
      tier: 'Standard Residential Storage (2–10 kL)',
      summary:
        'Preliminary indicator suggests a medium overhead or ground-level household storage tank.',
    };
  }
  return {
    tier: 'Large / Sump Storage (> 10 kL)',
    summary:
      'Preliminary indicator suggests an underground sump or multi-tank system; consult a civil engineer for structural sizing.',
  };
}

export function computeStorageEstimate(body) {
  const people = Number(body.people);
  const dailyDemandPerPersonL = Number(body.dailyDemandPerPersonL);
  const storageDays = Number(body.storageDays);
  const additionalDailyDemandL =
    body.additionalDailyDemandL !== undefined &&
    body.additionalDailyDemandL !== null &&
    body.additionalDailyDemandL !== ''
      ? Number(body.additionalDailyDemandL)
      : 0;
  const householdType = HOUSEHOLD_TYPES.includes(body.householdType)
    ? body.householdType
    : 'Individual house';

  const baseDailyDemandL = Number((people * dailyDemandPerPersonL).toFixed(2));
  const dailyHouseholdDemandL = Math.round(baseDailyDemandL + additionalDailyDemandL);
  const dailyHouseholdDemandKl = Number((dailyHouseholdDemandL / 1000).toFixed(3));

  const totalStorageDemandL = Math.round(dailyHouseholdDemandL * storageDays);
  const totalStorageDemandKl = Number((totalStorageDemandL / 1000).toFixed(3));
  const annualHouseholdDemandL = dailyHouseholdDemandL * 365;

  const calculationSteps = [
    `Base Daily Demand = ${people} people × ${dailyDemandPerPersonL} L/person = ${baseDailyDemandL.toLocaleString()} L/day`,
    ...(additionalDailyDemandL > 0
      ? [
          `Adjusted Daily Demand = ${baseDailyDemandL.toLocaleString()} L + ${additionalDailyDemandL.toLocaleString()} L (additional) = ${dailyHouseholdDemandL.toLocaleString()} L/day`,
        ]
      : []),
    `Total Storage-Period Demand = ${dailyHouseholdDemandL.toLocaleString()} L/day × ${storageDays} days = ${totalStorageDemandL.toLocaleString()} L (${totalStorageDemandKl} kL)`,
  ];

  return {
    id: `storage-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    householdType,
    people,
    dailyDemandPerPersonL,
    additionalDailyDemandL,
    storageDays,
    dailyHouseholdDemandL,
    dailyHouseholdDemandKl,
    totalStorageDemandL,
    totalStorageDemandKl,
    annualHouseholdDemandL,
    calculationSteps,
    planningIndicator: getPlanningIndicator(totalStorageDemandL),
    planningLimitations: PLANNING_LIMITATIONS,
    disclaimer:
      'Preliminary planning estimate only — not a certified engineering design. Daily demand is a user-provided planning assumption.',
    calculatedAt: new Date().toISOString(),
  };
}
