export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const VALID_SOURCES = ['user-entered', 'imported', 'sample-demo'];

function isFiniteNonNegative(val) {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0;
}

export function validateRainfallPayload(body = {}) {
  const errors = {};

  const rawYear = body.year;
  const year = Number(rawYear);
  if (rawYear === undefined || rawYear === null || rawYear === '') {
    errors.year = 'Year is required.';
  } else if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    errors.year = 'Enter a valid year between 1900 and 2100.';
  }

  const monthly = body.monthlyRainfall;
  if (!monthly || typeof monthly !== 'object' || Array.isArray(monthly)) {
    errors.monthlyRainfall = 'All 12 monthly rainfall values (Jan–Dec) are required.';
    return errors;
  }

  const monthErrors = {};
  for (const month of MONTHS) {
    const raw = monthly[month];
    if (raw === undefined || raw === null || raw === '') {
      monthErrors[month] = `${month} is required (enter 0 for dry month).`;
    } else {
      const num = Number(raw);
      if (!isFiniteNonNegative(num)) {
        monthErrors[month] = `${month} cannot be negative or invalid.`;
      } else if (num > 5000) {
        monthErrors[month] = `${month} cannot exceed 5,000 mm.`;
      }
    }
  }

  if (Object.keys(monthErrors).length > 0) {
    errors.months = monthErrors;
  }

  return errors;
}

export function computeRainfallAnalytics(body) {
  const year = Number(body.year);
  const locationName =
    typeof body.locationName === 'string' && body.locationName.trim()
      ? body.locationName.trim()
      : 'Unspecified Location';
  const sourceType = VALID_SOURCES.includes(body.sourceType)
    ? body.sourceType
    : 'user-entered';

  const monthlyRainfall = {};
  let totalAnnualMm = 0;
  let highestMonth = { month: 'Jan', mm: -1 };
  let lowestMonth = { month: 'Jan', mm: Infinity };

  for (const month of MONTHS) {
    const val = Number(body.monthlyRainfall[month]);
    monthlyRainfall[month] = val;
    totalAnnualMm += val;
    if (val > highestMonth.mm) {
      highestMonth = { month, mm: val };
    }
    if (val < lowestMonth.mm) {
      lowestMonth = { month, mm: val };
    }
  }

  totalAnnualMm = Number(totalAnnualMm.toFixed(2));
  const averageMonthlyMm = Number((totalAnnualMm / 12).toFixed(2));

  return {
    id: body.id || `rain-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    locationName,
    year,
    sourceType,
    monthlyRainfall,
    totalAnnualMm,
    averageMonthlyMm,
    highestMonth,
    lowestMonth,
    updatedAt: new Date().toISOString(),
  };
}
