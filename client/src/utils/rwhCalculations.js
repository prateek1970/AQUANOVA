import { DEMO_MONTHLY_PROFILE } from '../data/demoData.js';

export function validateCalculatorInputs({
  inputMode,
  roofLength,
  roofWidth,
  roofArea,
  rainfallMm,
  runoffCoefficient,
}) {
  const errors = {};

  if (inputMode === 'dimensions') {
    const len = Number(roofLength);
    const wid = Number(roofWidth);
    if (roofLength === '' || roofLength === null || !Number.isFinite(len) || len <= 0) {
      errors.roofLength = 'Enter a valid roof length greater than 0 m.';
    }
    if (roofWidth === '' || roofWidth === null || !Number.isFinite(wid) || wid <= 0) {
      errors.roofWidth = 'Enter a valid roof width greater than 0 m.';
    }
  } else {
    const area = Number(roofArea);
    if (roofArea === '' || roofArea === null || !Number.isFinite(area) || area <= 0) {
      errors.roofArea = 'Enter a valid roof area greater than 0 m².';
    } else if (area > 100000) {
      errors.roofArea = 'Roof area cannot exceed 100,000 m².';
    }
  }

  const rain = Number(rainfallMm);
  if (rainfallMm === '' || rainfallMm === null || !Number.isFinite(rain) || rain < 0) {
    errors.rainfallMm = 'Enter a valid rainfall value (0 mm or greater; negative values are not allowed).';
  } else if (rain > 12000) {
    errors.rainfallMm = 'Rainfall cannot exceed 12,000 mm.';
  }

  const coeff = Number(runoffCoefficient);
  if (
    runoffCoefficient === '' ||
    runoffCoefficient === null ||
    !Number.isFinite(coeff) ||
    coeff < 0.1 ||
    coeff > 1.0
  ) {
    errors.runoffCoefficient = 'Runoff coefficient must be between 0.10 and 1.00.';
  }

  return errors;
}

export function calculateHarvestingPotential({
  roofArea,
  rainfallMm,
  runoffCoefficient,
  roofTypeLabel,
  rainfallPeriod = 'Annual',
}) {
  const area = Number(roofArea);
  const rain = Number(rainfallMm);
  const coeff = Number(runoffCoefficient);

  const harvestedLiters = Math.round(area * rain * coeff);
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
    id: `calc-${Date.now()}`,
    roofArea: area,
    rainfallMm: rain,
    rainfallPeriod,
    periodLabel: rainfallPeriod,
    runoffCoefficient: coeff,
    roofTypeLabel: roofTypeLabel || 'Concrete',
    harvestedLiters,
    annualLiters: harvestedLiters,
    kilolitres,
    annualCubicMeters: kilolitres,
    dailyAverageLiters,
    feasibility,
    formula: `${area} m² × ${rain} mm × ${coeff} = ${harvestedLiters.toLocaleString()} L`,
    calculatedAt: new Date().toISOString(),
  };
}

export function validateStorageInputs({
  people,
  dailyDemandPerPerson,
  storageDays,
  additionalDailyDemandL,
}) {
  const errors = {};
  const p = Number(people);
  const d = Number(dailyDemandPerPerson);
  const days = Number(storageDays);

  if (people === '' || people === null || !Number.isFinite(p) || !Number.isInteger(p) || p < 1) {
    errors.people = 'Number of people must be a positive whole number (at least 1).';
  }
  if (
    dailyDemandPerPerson === '' ||
    dailyDemandPerPerson === null ||
    !Number.isFinite(d) ||
    d <= 0
  ) {
    errors.dailyDemandPerPerson = 'Daily water requirement must be greater than 0 litres.';
  }
  if (
    storageDays === '' ||
    storageDays === null ||
    !Number.isFinite(days) ||
    !Number.isInteger(days) ||
    days < 1
  ) {
    errors.storageDays = 'Storage duration must be a positive whole number (at least 1 day).';
  }
  if (additionalDailyDemandL !== '' && additionalDailyDemandL !== undefined && additionalDailyDemandL !== null) {
    const extra = Number(additionalDailyDemandL);
    if (!Number.isFinite(extra) || extra < 0) {
      errors.additionalDailyDemandL = 'Additional daily requirement cannot be negative.';
    }
  }

  return errors;
}

export function calculateStorageDemand({
  people,
  dailyDemandPerPerson,
  storageDays,
  additionalDailyDemandL = 0,
  householdType = 'Individual house',
}) {
  const p = Number(people);
  const d = Number(dailyDemandPerPerson);
  const days = Number(storageDays);
  const extra =
    additionalDailyDemandL !== '' && additionalDailyDemandL !== undefined && additionalDailyDemandL !== null
      ? Number(additionalDailyDemandL)
      : 0;

  const baseDailyDemandL = Number((p * d).toFixed(2));
  const dailyHouseholdDemand = Math.round(baseDailyDemandL + extra);
  const dailyHouseholdDemandKl = Number((dailyHouseholdDemand / 1000).toFixed(3));
  const totalDemandLiters = Math.round(dailyHouseholdDemand * days);
  const recommendedTankCubicMeters = Number((totalDemandLiters / 1000).toFixed(3));
  const annualHouseholdDemand = dailyHouseholdDemand * 365;

  const calculationSteps = [
    `Base Daily Demand = ${p} people × ${d} L/person = ${baseDailyDemandL.toLocaleString()} L/day`,
    ...(extra > 0
      ? [
          `Adjusted Daily Demand = ${baseDailyDemandL.toLocaleString()} L + ${extra.toLocaleString()} L (additional) = ${dailyHouseholdDemand.toLocaleString()} L/day`,
        ]
      : []),
    `Total Storage-Period Demand = ${dailyHouseholdDemand.toLocaleString()} L/day × ${days} days = ${totalDemandLiters.toLocaleString()} L (${recommendedTankCubicMeters} kL)`,
  ];

  return {
    householdType,
    people: p,
    dailyDemandPerPerson: d,
    additionalDailyDemandL: extra,
    storageDays: days,
    dailyHouseholdDemand,
    dailyHouseholdDemandL: dailyHouseholdDemand,
    dailyHouseholdDemandKl,
    totalDemandLiters,
    totalStorageDemandL: totalDemandLiters,
    totalStorageDemandKl: recommendedTankCubicMeters,
    recommendedTankCubicMeters,
    annualHouseholdDemand,
    calculationSteps,
    calculatedAt: new Date().toISOString(),
  };
}

export function buildMonthlyCollectionSeries(calculationResult) {
  const area = calculationResult?.roofArea ?? 120;
  const coeff = calculationResult?.runoffCoefficient ?? 0.85;
  const hasUserCalc = Boolean(calculationResult);

  return DEMO_MONTHLY_PROFILE.map((item) => {
    const rainfallMm = hasUserCalc
      ? Math.round(calculationResult.rainfallMm * item.share)
      : item.demoMm;
    const harvestLiters = Math.round(area * rainfallMm * coeff);
    return {
      month: item.month,
      rainfallMm,
      harvestLiters,
    };
  });
}
