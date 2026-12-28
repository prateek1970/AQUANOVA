const VALID_PERIODS = ['Annual', 'Monthly'];

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Validates calculation payload from POST /api/calculate.
 * Rejects blank inputs, negative roof area, negative rainfall, invalid coefficients,
 * and NaN/Infinity. Explicitly allows 0 rainfall.
 */
export function validateCalculationPayload(body = {}) {
  const errors = {};

  const rawArea = body.roofArea;
  const rawRain = body.rainfallMm;
  const rawCoeff = body.runoffCoefficient;

  if (rawArea === undefined || rawArea === null || rawArea === '') {
    errors.roofArea = 'Roof area is required.';
  } else {
    const area = Number(rawArea);
    if (!isFiniteNumber(area) || area <= 0) {
      errors.roofArea = 'Roof area must be a positive number greater than 0 m².';
    } else if (area > 100000) {
      errors.roofArea = 'Roof area cannot exceed 100,000 m².';
    }
  }

  if (rawRain === undefined || rawRain === null || rawRain === '') {
    errors.rainfallMm = 'Rainfall amount is required (enter 0 for dry period).';
  } else {
    const rain = Number(rawRain);
    if (!isFiniteNumber(rain) || rain < 0) {
      errors.rainfallMm = 'Rainfall cannot be negative.';
    } else if (rain > 12000) {
      errors.rainfallMm = 'Rainfall cannot exceed 12,000 mm.';
    }
  }

  if (rawCoeff === undefined || rawCoeff === null || rawCoeff === '') {
    errors.runoffCoefficient = 'Runoff coefficient is required.';
  } else {
    const coeff = Number(rawCoeff);
    if (!isFiniteNumber(coeff) || coeff < 0.1 || coeff > 1.0) {
      errors.runoffCoefficient = 'Runoff coefficient must be between 0.10 and 1.00.';
    }
  }

  return errors;
}

function getRecommendations(harvestedLiters) {
  if (harvestedLiters === 0) {
    return [
      'No harvestable runoff for 0 mm rainfall; focus on dry-season water conservation and storage maintenance.',
      'Use this period to clean rooftop gutters, first-flush diverters, and filter media before the next rain.',
    ];
  }
  if (harvestedLiters < 25000) {
    return [
      'Ideal for gardening, vehicle washing, and small-scale household non-potable reuse.',
      'Consider a compact 1,000–3,000 L modular storage drum with a basic leaf screen and first-flush diverter.',
    ];
  }
  if (harvestedLiters < 100000) {
    return [
      'Strong residential harvesting potential; install a 5,000–10,000 L storage tank with a sand-gravel filter.',
      'Direct overflow from the storage tank into a groundwater recharge pit to replenish local aquifers.',
    ];
  }
  return [
    'High-volume rooftop catchment suitable for community/institutional storage sumps and borewell recharge.',
    'Include dual filtration chambers and regular pre-monsoon inspection for maximum water quality.',
  ];
}

/**
 * Computes harvested water using:
 * Harvested Water (Litres) = Roof Area (m²) × Rainfall (mm) × Runoff Coefficient
 */
export function computeHarvestingResult(body) {
  const roofArea = Number(body.roofArea);
  const rainfallMm = Number(body.rainfallMm);
  const runoffCoefficient = Number(body.runoffCoefficient);
  const roofLength =
    body.roofLength !== undefined && body.roofLength !== null && body.roofLength !== ''
      ? Number(body.roofLength)
      : null;
  const roofWidth =
    body.roofWidth !== undefined && body.roofWidth !== null && body.roofWidth !== ''
      ? Number(body.roofWidth)
      : null;
  const roofMaterial =
    typeof body.roofMaterial === 'string' && body.roofMaterial.trim()
      ? body.roofMaterial.trim()
      : 'Concrete';
  const rainfallPeriod = VALID_PERIODS.includes(body.rainfallPeriod)
    ? body.rainfallPeriod
    : 'Annual';

  const harvestedLiters = Math.round(roofArea * rainfallMm * runoffCoefficient);
  const kilolitres = Number((harvestedLiters / 1000).toFixed(2));
  const dailyAverageLiters = Math.round(
    harvestedLiters / (rainfallPeriod === 'Monthly' ? 30 : 365)
  );

  let feasibility = 'Moderate';
  if (harvestedLiters === 0) {
    feasibility = 'None (0 mm)';
  } else if (harvestedLiters >= 75000) {
    feasibility = 'High';
  } else if (harvestedLiters < 25000) {
    feasibility = 'Basic';
  }

  return {
    id: `calc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    roofLength,
    roofWidth,
    roofArea,
    rainfallMm,
    rainfallPeriod,
    roofMaterial,
    runoffCoefficient,
    harvestedLiters,
    kilolitres,
    dailyAverageLiters,
    feasibility,
    formula: `${roofArea} m² × ${rainfallMm} mm × ${runoffCoefficient} = ${harvestedLiters.toLocaleString()} L`,
    recommendations: getRecommendations(harvestedLiters),
    calculatedAt: new Date().toISOString(),
  };
}
