import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const FOREST_GREEN = [22, 101, 52];
const WATER_BLUE = [2, 132, 199];
const SLATE_DARK = [15, 23, 42];
const SLATE_MUTED = [71, 85, 105];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const PDF_FILENAME = 'JALRAKSHA_Rainwater_Feasibility_Report.pdf';

/**
 * Renders a clean bar or line chart onto an offscreen canvas and returns a PNG data URL.
 */
function renderChartDataUrl({ title, labels, values, type = 'bar', color = '#0284c7', unit = '' }) {
  const width = 820;
  const height = 320;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Title
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(title, 56, 28);

  const padLeft = 68;
  const padRight = 24;
  const padTop = 48;
  const padBottom = 42;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(...values, 1);

  // Horizontal grid lines
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#64748b';
  ctx.font = '11px sans-serif';

  for (let i = 0; i <= 4; i += 1) {
    const y = padTop + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();

    const tickVal = Math.round(maxVal * (1 - i / 4));
    ctx.fillText(`${tickVal.toLocaleString()}${unit ? ` ${unit}` : ''}`, 8, y + 4);
  }

  // Axes
  ctx.strokeStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop);
  ctx.lineTo(padLeft, padTop + chartH);
  ctx.lineTo(width - padRight, padTop + chartH);
  ctx.stroke();

  const stepX = chartW / labels.length;

  if (type === 'bar') {
    const barW = Math.min(34, stepX * 0.56);
    labels.forEach((lbl, idx) => {
      const val = values[idx];
      const barH = (val / maxVal) * chartH;
      const x = padLeft + idx * stepX + (stepX - barW) / 2;
      const y = padTop + chartH - barH;

      ctx.fillStyle = color;
      ctx.fillRect(x, y, barW, barH);

      ctx.fillStyle = '#334155';
      ctx.font = '11px sans-serif';
      ctx.fillText(lbl, padLeft + idx * stepX + stepX / 2 - 10, padTop + chartH + 18);
    });
  } else {
    // Line chart
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    const points = labels.map((lbl, idx) => {
      const val = values[idx];
      const x = padLeft + idx * stepX + stepX / 2;
      const y = padTop + chartH - (val / maxVal) * chartH;
      return { x, y, lbl };
    });

    points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    points.forEach((pt) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.font = '11px sans-serif';
      ctx.fillText(pt.lbl, pt.x - 10, padTop + chartH + 18);
    });
  }

  return canvas.toDataURL('image/png');
}

function addSectionHeading(doc, title, yPos) {
  doc.setFillColor(...FOREST_GREEN);
  doc.rect(14, yPos, 4, 8, 'F');
  doc.setTextColor(...FOREST_GREEN);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(title, 21, yPos + 6.2);
  doc.setDrawColor(226, 232, 240);
  doc.line(14, yPos + 10, 196, yPos + 10);
  return yPos + 16;
}

function addWrappedParagraph(doc, text, x, y, maxWidth = 182, lineHeight = 5.5) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_DARK);
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight + 2;
}

function ensureSpace(doc, currentY, neededHeight) {
  if (currentY + neededHeight > 272) {
    doc.addPage();
    return 20;
  }
  return currentY;
}

export function generateFeasibilityPdf({
  meta,
  calculation,
  storage,
  rainfallRecord,
  aiRecommendations,
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const generatedDate = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const reportTitle =
    meta.reportTitle?.trim() || 'Rooftop Rainwater Harvesting Feasibility Report';
  const userName = meta.userName?.trim() || '';
  const location = meta.location?.trim() || '';
  const reportYear = meta.reportYear?.trim() || String(new Date().getFullYear());
  const projectDescription =
    meta.projectDescription?.trim() ||
    'Preliminary rooftop rainwater harvesting feasibility, storage demand estimation, and water conservation assessment.';

  // =========================================================================
  // PAGE 1 – COVER PAGE
  // =========================================================================
  doc.setFillColor(...FOREST_GREEN);
  doc.rect(0, 0, 210, 52, 'F');
  doc.setFillColor(...WATER_BLUE);
  doc.rect(0, 52, 210, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text('JALRAKSHA', 18, 26);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.text('Smart Rooftop Rainwater Harvesting Feasibility & Awareness System', 18, 36);
  doc.setFontSize(9.5);
  doc.text('VTU Community Project (1BCP308 · Topic 53) · SDG 6 & SDG 13', 18, 44);

  doc.setTextColor(...SLATE_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(reportTitle, 174);
  doc.text(titleLines, 18, 84);

  let coverY = 84 + titleLines.length * 9 + 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(...SLATE_MUTED);
  const descLines = doc.splitTextToSize(projectDescription, 174);
  doc.text(descLines, 18, coverY);

  coverY += descLines.length * 6 + 14;
  doc.setDrawColor(...WATER_BLUE);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(18, coverY, 174, 52, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...FOREST_GREEN);
  doc.text('Report Metadata', 24, coverY + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_DARK);
  doc.text(`Prepared For: ${userName || 'Data not provided'}`, 24, coverY + 20);
  doc.text(`Location: ${location || 'Data not provided'}`, 24, coverY + 28);
  doc.text(`Assessment Year: ${reportYear}`, 24, coverY + 36);
  doc.text(`Generated Date: ${generatedDate}`, 24, coverY + 44);

  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_MUTED);
  doc.text(
    'Note: Values in this report are based on user inputs and JALRAKSHA deterministic formulas.',
    18,
    265
  );

  // =========================================================================
  // PAGE 2 – PROJECT OVERVIEW
  // =========================================================================
  doc.addPage();
  let y = 20;
  y = addSectionHeading(doc, '1. Project Overview', y);

  y = addWrappedParagraph(
    doc,
    'Rainwater harvesting captures clean rainfall from rooftop catchments, filters out suspended debris through a first-flush and sand-gravel filter, and directs water into storage tanks or groundwater recharge pits.',
    14,
    y
  );
  y = addWrappedParagraph(
    doc,
    'Key Objectives: (1) Quantify harvestable rooftop rainwater potential, (2) Estimate household storage demand for dry periods, (3) Analyze seasonal rainfall patterns where available, and (4) Promote safe, sustainable water conservation.',
    14,
    y + 1
  );

  y += 4;
  autoTable(doc, {
    startY: y,
    head: [['Module / Input Parameter', 'Available Value']],
    body: [
      [
        'Rainwater Calculator',
        calculation
          ? `${calculation.roofArea} m² roof, ${calculation.rainfallMm} mm rainfall, Coeff ${calculation.runoffCoefficient}`
          : 'Data not provided',
      ],
      [
        'Household Storage Estimator',
        storage
          ? `${storage.people} people, ${storage.dailyDemandPerPerson} L/person/day, ${storage.storageDays} days`
          : 'Data not provided',
      ],
      [
        'Rainfall Analytics',
        rainfallRecord
          ? `${rainfallRecord.locationName} (${rainfallRecord.year}) — ${rainfallRecord.totalAnnualMm} mm/year`
          : 'Data not provided',
      ],
      [
        'AI Recommendations',
        aiRecommendations?.recommendations
          ? 'Included (Generated by JALRAKSHA Gemini AI)'
          : 'Data not provided',
      ],
    ],
    headStyles: { fillColor: FOREST_GREEN, textColor: 255 },
    styles: { fontSize: 9.5, cellPadding: 3.5 },
    margin: { left: 14, right: 14 },
  });

  // =========================================================================
  // PAGE 3 – RAINWATER HARVESTING CALCULATIONS (when available)
  // =========================================================================
  if (calculation) {
    doc.addPage();
    y = 20;
    y = addSectionHeading(doc, '2. Rainwater Harvesting Calculations', y);

    const harvestedL = calculation.harvestedLiters ?? calculation.annualLiters;
    const harvestedKl = calculation.kilolitres ?? calculation.annualCubicMeters;

    y = addWrappedParagraph(
      doc,
      'Formula: Harvested Water (Litres) = Roof Area (m²) × Rainfall (mm) × Runoff Coefficient',
      14,
      y
    );

    autoTable(doc, {
      startY: y + 2,
      head: [['Parameter', 'Value']],
      body: [
        ['Roof Material', calculation.roofTypeLabel || calculation.roofMaterial || 'Concrete'],
        ['Roof Catchment Area', `${calculation.roofArea} m²`],
        ['Rainfall Period', calculation.rainfallPeriod || calculation.periodLabel || 'Annual'],
        ['Rainfall Input', `${calculation.rainfallMm} mm`],
        ['Runoff Coefficient', `${calculation.runoffCoefficient}`],
        ['Estimated Harvested Water (Litres)', `${harvestedL.toLocaleString()} L`],
        ['Equivalent Volume (Kilolitres)', `${harvestedKl} kL`],
        ['Feasibility Classification', calculation.feasibility || 'Evaluated'],
      ],
      headStyles: { fillColor: WATER_BLUE, textColor: 255 },
      styles: { fontSize: 10, cellPadding: 3.5 },
      margin: { left: 14, right: 14 },
    });

    y = doc.lastAutoTable.finalY + 8;
    y = addWrappedParagraph(
      doc,
      `Calculation Breakdown: ${calculation.roofArea} m² × ${calculation.rainfallMm} mm × ${calculation.runoffCoefficient} = ${harvestedL.toLocaleString()} Litres (${harvestedKl} kL).`,
      14,
      y
    );
  }

  // =========================================================================
  // PAGE 4 – HOUSEHOLD STORAGE ESTIMATION (when available)
  // =========================================================================
  if (storage) {
    doc.addPage();
    y = 20;
    y = addSectionHeading(doc, '3. Household Storage Estimation', y);

    y = addWrappedParagraph(
      doc,
      'Formula: Total Water Demand (Litres) = Number of People × Daily Water Requirement × Storage Days',
      14,
      y
    );

    autoTable(doc, {
      startY: y + 2,
      head: [['Parameter', 'Value']],
      body: [
        ['Household Type', storage.householdType || 'Individual house'],
        ['Number of People', `${storage.people}`],
        ['Daily Water Requirement per Person', `${storage.dailyDemandPerPerson} L/day`],
        ['Daily Household Demand', `${storage.dailyHouseholdDemand.toLocaleString()} L/day`],
        ['Storage Duration', `${storage.storageDays} days`],
        ['Estimated Storage Capacity Required (Litres)', `${storage.totalDemandLiters.toLocaleString()} L`],
        ['Equivalent Volume (Kilolitres)', `${storage.recommendedTankCubicMeters} kL`],
      ],
      headStyles: { fillColor: FOREST_GREEN, textColor: 255 },
      styles: { fontSize: 10, cellPadding: 3.5 },
      margin: { left: 14, right: 14 },
    });

    y = doc.lastAutoTable.finalY + 8;
    y = addWrappedParagraph(
      doc,
      `Calculation Breakdown: ${storage.people} people × ${storage.dailyDemandPerPerson} L/day × ${storage.storageDays} days = ${storage.totalDemandLiters.toLocaleString()} Litres (${storage.recommendedTankCubicMeters} kL). Note: This is a preliminary planning indicator, not a certified engineering design.`,
      14,
      y
    );
  }

  // =========================================================================
  // PAGE 5 – RAINFALL ANALYSIS (only when rainfall data is available)
  // =========================================================================
  if (rainfallRecord && rainfallRecord.monthlyRainfall) {
    doc.addPage();
    y = 20;
    y = addSectionHeading(doc, '4. Rainfall Analysis', y);

    const roofAreaForRain = calculation?.roofArea || 100;
    const coeffForRain = calculation?.runoffCoefficient || 0.8;
    const monthlyValues = MONTHS.map((m) => Number(rainfallRecord.monthlyRainfall[m] || 0));
    const monthlyHarvest = monthlyValues.map((mm) =>
      Math.round(roofAreaForRain * mm * coeffForRain)
    );

    y = addWrappedParagraph(
      doc,
      `Dataset: ${rainfallRecord.locationName} (${rainfallRecord.year}) · Annual Total: ${rainfallRecord.totalAnnualMm} mm · Monthly Average: ${rainfallRecord.averageMonthlyMm} mm · Source: ${rainfallRecord.sourceType}.`,
      14,
      y
    );

    autoTable(doc, {
      startY: y + 1,
      head: [['Month', 'Rainfall (mm)', `Est. Harvest (${roofAreaForRain} m² × ${coeffForRain}) (L)`]],
      body: MONTHS.map((m, idx) => [
        m,
        `${monthlyValues[idx]} mm`,
        `${monthlyHarvest[idx].toLocaleString()} L`,
      ]),
      headStyles: { fillColor: WATER_BLUE, textColor: 255 },
      styles: { fontSize: 8.5, cellPadding: 2.2 },
      margin: { left: 14, right: 14 },
    });

    const barImg = renderChartDataUrl({
      title: `Monthly Rainfall (${rainfallRecord.year})`,
      labels: MONTHS,
      values: monthlyValues,
      type: 'bar',
      color: '#0284c7',
      unit: 'mm',
    });

    const lineImg = renderChartDataUrl({
      title: `Monthly Harvesting Potential (${roofAreaForRain} m² roof)`,
      labels: MONTHS,
      values: monthlyHarvest,
      type: 'line',
      color: '#166534',
      unit: 'L',
    });

    y = doc.lastAutoTable.finalY + 6;
    y = ensureSpace(doc, y, 62);
    doc.addImage(barImg, 'PNG', 14, y, 182, 58);

    y += 62;
    y = ensureSpace(doc, y, 62);
    doc.addImage(lineImg, 'PNG', 14, y, 182, 58);
  }

  // =========================================================================
  // PAGE 6 – RECOMMENDATIONS
  // =========================================================================
  doc.addPage();
  y = 20;
  y = addSectionHeading(doc, '5. Recommendations', y);

  const staticRecs = [
    'Install gutters with coarse leaf-mesh screens and a first-flush diverter to discard the initial 1–2 mm of dirty roof runoff.',
    'Use a multi-layer sand, gravel, and charcoal filtration unit before directing rainwater into a covered storage tank or recharge pit.',
    'Keep storage tank lids tightly sealed and cover overflow vents with fine mosquito-proof mesh.',
    'Sweep rooftops and clean gutters before the monsoon season, and inspect filter media annually.',
  ];

  staticRecs.forEach((rec) => {
    y = ensureSpace(doc, y, 12);
    y = addWrappedParagraph(doc, `• ${rec}`, 14, y);
  });

  if (aiRecommendations?.recommendations) {
    y = ensureSpace(doc, y + 4, 24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...WATER_BLUE);
    doc.text('AI-Generated Recommendations (JALRAKSHA Gemini Assistant):', 14, y);
    y += 6;

    const cleanAiText = aiRecommendations.recommendations.replace(/\*\*/g, '');
    const paragraphs = cleanAiText.split('\n').filter((line) => line.trim());
    for (const para of paragraphs) {
      y = ensureSpace(doc, y, 14);
      y = addWrappedParagraph(doc, para, 14, y, 182, 5);
    }
  }

  // =========================================================================
  // PAGE 7 – CONCLUSION
  // =========================================================================
  doc.addPage();
  y = 20;
  y = addSectionHeading(doc, '6. Conclusion & Safety Reminder', y);

  const harvestedSummary = calculation
    ? `${(calculation.harvestedLiters ?? calculation.annualLiters).toLocaleString()} Litres`
    : 'Data not provided';
  const storageSummary = storage
    ? `${storage.totalDemandLiters.toLocaleString()} Litres (${storage.storageDays} days)`
    : 'Data not provided';

  y = addWrappedParagraph(
    doc,
    `Summary: Estimated rooftop rainwater harvesting potential is ${harvestedSummary}, and estimated household storage demand is ${storageSummary}.`,
    14,
    y
  );
  y = addWrappedParagraph(
    doc,
    'Potential Benefits: Adopting rooftop rainwater harvesting reduces dependence on municipal and borewell water, lowers pumping energy costs, mitigates urban waterlogging, and supports groundwater recharge.',
    14,
    y + 2
  );
  y = addWrappedParagraph(
    doc,
    'Important Limitations: All estimates are preliminary planning figures based on user-entered inputs and assumed runoff coefficients. Final structural tank sizing, plumbing, and recharge pit design should be verified by a qualified civil engineer.',
    14,
    y + 2
  );
  y = addWrappedParagraph(
    doc,
    'Water Safety Reminder: Collected rooftop rainwater is NOT automatically safe to drink. Appropriate treatment (filtration + disinfection) and water-quality testing are mandatory before potable use.',
    14,
    y + 2
  );

  // Add consistent page numbers and footer to all pages (except cover page 1)
  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 282, 196, 282);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(
      'JALRAKSHA — Smart Rooftop Rainwater Harvesting Feasibility & Awareness System',
      14,
      288
    );
    doc.text(`Page ${p} of ${totalPages}`, 196, 288, { align: 'right' });
  }

  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);

  return { doc, blobUrl, filename: PDF_FILENAME, pageCount: totalPages };
}
