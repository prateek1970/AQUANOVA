export const SURVEY_OPTIONS = {
  respondentCategory: ['Student', 'Household', 'Working Professional', 'Other'],
  buildingType: ['Individual House', 'Apartment', 'College', 'Office', 'Other'],
  q1Familiar: ['Yes', 'No', 'Heard about it but do not know much'],
  q2HasSystem: ['Yes', 'No', 'Not sure'],
  q3MainSource: [
    'Municipal supply',
    'Borewell',
    'Tanker water',
    'Rainwater harvesting',
    'Other',
  ],
  q4AwareBenefits: ['Yes', 'No', 'Somewhat'],
  q5Shortages: ['Frequently', 'Sometimes', 'Never'],
  q6ConsiderInstall: ['Yes', 'No', 'Maybe'],
  q7BiggestConcern: [
    'Installation cost',
    'Maintenance',
    'Lack of space',
    'Lack of information',
    'Other',
  ],
  q8JoinCampaign: ['Yes', 'No', 'Maybe'],
  q9Importance: ['Very important', 'Important', 'Somewhat important', 'Not important'],
};

export function validateSurveyPayload(body = {}) {
  const errors = {};

  if (!SURVEY_OPTIONS.respondentCategory.includes(body.respondentCategory)) {
    errors.respondentCategory = 'Please select a valid respondent category.';
  }
  if (!SURVEY_OPTIONS.buildingType.includes(body.buildingType)) {
    errors.buildingType = 'Please select a valid building type.';
  }
  if (body.consentGiven !== true) {
    errors.consentGiven = 'Please provide consent before submitting the survey.';
  }

  const answers = body.answers || {};
  const questionChecks = [
    ['q1Familiar', 'Please answer Question 1.'],
    ['q2HasSystem', 'Please answer Question 2.'],
    ['q3MainSource', 'Please answer Question 3.'],
    ['q4AwareBenefits', 'Please answer Question 4.'],
    ['q5Shortages', 'Please answer Question 5.'],
    ['q6ConsiderInstall', 'Please answer Question 6.'],
    ['q7BiggestConcern', 'Please answer Question 7.'],
    ['q8JoinCampaign', 'Please answer Question 8.'],
    ['q9Importance', 'Please answer Question 9.'],
  ];

  for (const [key, msg] of questionChecks) {
    if (!SURVEY_OPTIONS[key].includes(answers[key])) {
      errors[key] = msg;
    }
  }

  if (typeof body.locality === 'string' && body.locality.length > 100) {
    errors.locality = 'Locality must be 100 characters or fewer.';
  }
  if (typeof body.suggestions === 'string' && body.suggestions.length > 1000) {
    errors.suggestions = 'Suggestions must be 1,000 characters or fewer.';
  }

  return errors;
}

function countByOption(records, selectorFn, options) {
  const counts = options.reduce((acc, opt) => ({ ...acc, [opt]: 0 }), {});
  for (const r of records) {
    const val = selectorFn(r);
    if (val && counts[val] !== undefined) {
      counts[val] += 1;
    }
  }
  return options.map((label) => ({
    label,
    count: counts[label],
  }));
}

export function computeSurveyStats(records) {
  const total = records.length;
  if (total === 0) {
    return {
      totalResponses: 0,
      awareCount: 0,
      awarePct: 0,
      interestedCount: 0,
      interestedPct: 0,
      shortageCount: 0,
      shortagePct: 0,
      campaignWillingCount: 0,
      campaignWillingPct: 0,
      mostCommonConcern: null,
      awarenessDistribution: [],
      adoptionDistribution: [],
      waterSourceDistribution: [],
      concernDistribution: [],
    };
  }

  const pct = (count) => Math.round((count / total) * 100);

  const awareCount = records.filter((r) => r.answers?.q1Familiar === 'Yes').length;
  const interestedCount = records.filter((r) => r.answers?.q6ConsiderInstall === 'Yes').length;
  const shortageCount = records.filter(
    (r) => r.answers?.q5Shortages === 'Frequently' || r.answers?.q5Shortages === 'Sometimes'
  ).length;
  const campaignWillingCount = records.filter(
    (r) => r.answers?.q8JoinCampaign === 'Yes'
  ).length;

  const concernDistribution = countByOption(
    records,
    (r) => r.answers?.q7BiggestConcern,
    SURVEY_OPTIONS.q7BiggestConcern
  );
  const topConcern = [...concernDistribution].sort((a, b) => b.count - a.count)[0];

  return {
    totalResponses: total,
    awareCount,
    awarePct: pct(awareCount),
    interestedCount,
    interestedPct: pct(interestedCount),
    shortageCount,
    shortagePct: pct(shortageCount),
    campaignWillingCount,
    campaignWillingPct: pct(campaignWillingCount),
    mostCommonConcern:
      topConcern && topConcern.count > 0 ? topConcern.label : null,
    awarenessDistribution: countByOption(
      records,
      (r) => r.answers?.q1Familiar,
      SURVEY_OPTIONS.q1Familiar
    ),
    adoptionDistribution: countByOption(
      records,
      (r) => r.answers?.q6ConsiderInstall,
      SURVEY_OPTIONS.q6ConsiderInstall
    ),
    waterSourceDistribution: countByOption(
      records,
      (r) => r.answers?.q3MainSource,
      SURVEY_OPTIONS.q3MainSource
    ),
    concernDistribution,
  };
}
