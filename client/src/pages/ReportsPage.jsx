import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { generateFeasibilityPdf, PDF_FILENAME } from '../utils/pdfReportGenerator.js';

export default function ReportsPage({
  calculationResult,
  calculationHistory,
  storageResult,
  rainfallRecord,
  aiRecommendations,
}) {
  const [selectedCalcId, setSelectedCalcId] = useState(null);
  const activeCalc =
    calculationHistory.find((c) => c.id === selectedCalcId) || calculationResult;

  // Report Metadata Form (all personal fields optional)
  const [reportTitle, setReportTitle] = useState(
    'Rooftop Rainwater Harvesting Feasibility Report'
  );
  const [userName, setUserName] = useState('');
  const [location, setLocation] = useState('');
  const [reportYear, setReportYear] = useState(String(new Date().getFullYear()));
  const [projectDescription, setProjectDescription] = useState('');

  // PDF generation state
  const [pdfResult, setPdfResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    return () => {
      if (pdfResult?.blobUrl) {
        URL.revokeObjectURL(pdfResult.blobUrl);
      }
    };
  }, [pdfResult]);

  const handleGeneratePdf = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsGenerating(true);

    try {
      if (pdfResult?.blobUrl) {
        URL.revokeObjectURL(pdfResult.blobUrl);
      }

      const generated = generateFeasibilityPdf({
        meta: {
          reportTitle,
          userName,
          location,
          reportYear,
          projectDescription,
        },
        calculation: activeCalc,
        storage: storageResult,
        rainfallRecord,
        aiRecommendations,
      });

      setPdfResult(generated);
      setSuccessMsg(
        `PDF generated successfully (${generated.pageCount} pages). Preview below or click Download PDF.`
      );
    } catch (err) {
      setErrorMsg(`Failed to generate PDF: ${err.message || 'Unknown error'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!pdfResult?.doc) {
      handleGeneratePdf();
      return;
    }
    pdfResult.doc.save(PDF_FILENAME);
  };

  const harvestedL = activeCalc
    ? activeCalc.harvestedLiters ?? activeCalc.annualLiters
    : null;
  const harvestedKl = activeCalc
    ? activeCalc.kilolitres ?? activeCalc.annualCubicMeters
    : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">
            Rainwater Harvesting Feasibility Report
          </h1>
          <p className="text-sm text-slate-600">
            Generate, preview, and download a personalised multi-page PDF feasibility report
            combining your JALRAKSHA module results.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleGeneratePdf}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 transition-colors"
          >
            {isGenerating ? (
              <>
                <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Generating PDF...
              </>
            ) : pdfResult ? (
              'Regenerate PDF'
            ) : (
              'Generate PDF'
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!pdfResult || isGenerating}
            className="px-4 py-2.5 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 disabled:opacity-40 transition-colors"
          >
            Download PDF
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {successMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 font-medium">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 font-medium">
          {errorMsg}
        </div>
      )}

      {/* Connected Module Data Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-500">
            Rainwater Calculator
          </span>
          <p className="text-sm font-bold text-slate-900">
            {activeCalc
              ? `${harvestedL.toLocaleString()} L (${harvestedKl} kL)`
              : 'Data not provided'}
          </p>
          <p className="text-xs text-slate-500">
            {activeCalc
              ? `${activeCalc.roofArea} m² · ${activeCalc.rainfallMm} mm · Coeff ${activeCalc.runoffCoefficient}`
              : 'Run Calculator to include'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-500">
            Storage Estimator
          </span>
          <p className="text-sm font-bold text-slate-900">
            {storageResult
              ? `${storageResult.totalDemandLiters.toLocaleString()} L (${storageResult.recommendedTankCubicMeters} kL)`
              : 'Data not provided'}
          </p>
          <p className="text-xs text-slate-500">
            {storageResult
              ? `${storageResult.people} people · ${storageResult.storageDays} days`
              : 'Run Storage Estimator to include'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-500">
            Rainfall Analytics
          </span>
          <p className="text-sm font-bold text-slate-900">
            {rainfallRecord
              ? `${rainfallRecord.totalAnnualMm.toLocaleString()} mm/yr`
              : 'Data not provided'}
          </p>
          <p className="text-xs text-slate-500">
            {rainfallRecord
              ? `${rainfallRecord.locationName} (${rainfallRecord.year})`
              : 'Page 5 omitted until rainfall data exists'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-500">
            AI Recommendations
          </span>
          <p className="text-sm font-bold text-slate-900">
            {aiRecommendations?.recommendations
              ? 'Available (Gemini AI)'
              : 'Data not provided'}
          </p>
          <p className="text-xs text-slate-500">
            {aiRecommendations?.recommendations
              ? 'Included in Recommendations section'
              : 'Generate in AI Assistant to include'}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Report Generation Form */}
        <form
          onSubmit={handleGeneratePdf}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 print:hidden"
        >
          <h2 className="text-base font-bold text-emerald-950">
            Personalise Report Details
          </h2>
          <p className="text-xs text-slate-500">
            Personal fields are optional and used only inside your locally generated PDF.
          </p>

          <div>
            <label htmlFor="rep-title" className="block text-xs font-medium text-slate-700">
              Report Title
            </label>
            <input
              id="rep-title"
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="rep-name" className="block text-xs font-medium text-slate-700">
                User / Household Name (Optional)
              </label>
              <input
                id="rep-name"
                type="text"
                placeholder="e.g., Green Valley Home"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="rep-loc" className="block text-xs font-medium text-slate-700">
                Location (Optional)
              </label>
              <input
                id="rep-loc"
                type="text"
                placeholder="e.g., Bengaluru"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rep-year" className="block text-xs font-medium text-slate-700">
              Report Year
            </label>
            <input
              id="rep-year"
              type="number"
              min="1900"
              max="2100"
              value={reportYear}
              onChange={(e) => setReportYear(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="rep-desc" className="block text-xs font-medium text-slate-700">
              Project Description (Optional)
            </label>
            <textarea
              id="rep-desc"
              rows={3}
              placeholder="Brief note about the building, roof, or community purpose..."
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full px-4 py-2.5 rounded-lg bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 transition-colors"
          >
            {isGenerating ? 'Generating PDF...' : 'Generate PDF Preview'}
          </button>
        </form>

        {/* Report Preview Section */}
        <div className="lg:col-span-7 space-y-5">
          {pdfResult?.blobUrl ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Live PDF Preview ({pdfResult.filename})
                </h2>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="text-xs font-semibold text-sky-700 hover:underline"
                >
                  Download PDF →
                </button>
              </div>
              <iframe
                title="JALRAKSHA PDF Report Preview"
                src={pdfResult.blobUrl}
                className="w-full h-[540px] rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="border-b border-slate-200 pb-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  Report Preview
                </span>
                <h2 className="mt-1 text-xl font-bold text-emerald-950">
                  {reportTitle || 'Rooftop Rainwater Harvesting Feasibility Report'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Prepared For: {userName.trim() || 'Data not provided'} · Location:{' '}
                  {location.trim() || 'Data not provided'} · Year: {reportYear}
                </p>
              </div>

              <div className="space-y-3 text-sm text-slate-700">
                <p>
                  <strong>1. Rainwater Harvesting Potential:</strong>{' '}
                  {activeCalc
                    ? `${harvestedL.toLocaleString()} Litres (${harvestedKl} kL) from ${activeCalc.roofArea} m² roof at ${activeCalc.rainfallMm} mm rainfall and ${activeCalc.runoffCoefficient} coefficient.`
                    : 'Data not provided'}
                </p>
                <p>
                  <strong>2. Household Storage Estimation:</strong>{' '}
                  {storageResult
                    ? `${storageResult.totalDemandLiters.toLocaleString()} Litres (${storageResult.recommendedTankCubicMeters} kL) for ${storageResult.people} people over ${storageResult.storageDays} days.`
                    : 'Data not provided'}
                </p>
                <p>
                  <strong>3. Rainfall Analysis:</strong>{' '}
                  {rainfallRecord
                    ? `${rainfallRecord.locationName} (${rainfallRecord.year}) — ${rainfallRecord.totalAnnualMm} mm/year (includes 12-month table & charts in PDF).`
                    : 'Data not provided (Page 5 will be omitted automatically).'}
                </p>
                <p>
                  <strong>4. AI Recommendations:</strong>{' '}
                  {aiRecommendations?.recommendations
                    ? 'Included from JALRAKSHA Gemini AI.'
                    : 'Data not provided'}
                </p>
              </div>

              <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 text-xs text-sky-900">
                Click <strong>Generate PDF</strong> to render the formatted multi-page PDF with
                cover page, tables, charts, and page numbers.
              </div>
            </div>
          )}

          {/* Calculation History Selector */}
          {calculationHistory.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3 print:hidden">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Select Calculation for Report ({calculationHistory.length})
                </h2>
                <Link
                  to="/calculator"
                  className="text-xs font-semibold text-emerald-800 hover:underline"
                >
                  + New Calculation
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase">
                      <th className="py-2 pr-3">Material</th>
                      <th className="py-2 pr-3">Area</th>
                      <th className="py-2 pr-3">Rainfall</th>
                      <th className="py-2 pr-3">Yield</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {calculationHistory.map((item) => {
                      const isSelected = activeCalc?.id === item.id;
                      return (
                        <tr key={item.id} className={isSelected ? 'bg-emerald-50/50' : ''}>
                          <td className="py-2 pr-3 font-medium text-slate-900">
                            {item.roofTypeLabel || item.roofMaterial}
                          </td>
                          <td className="py-2 pr-3 text-slate-700">{item.roofArea} m²</td>
                          <td className="py-2 pr-3 text-slate-700">{item.rainfallMm} mm</td>
                          <td className="py-2 pr-3 font-semibold text-emerald-900">
                            {(item.harvestedLiters ?? item.annualLiters).toLocaleString()} L
                          </td>
                          <td className="py-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCalcId(item.id)}
                              className={`px-2.5 py-1 rounded-lg font-semibold ${
                                isSelected
                                  ? 'bg-emerald-800 text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
