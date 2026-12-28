import { useState } from 'react';
import {
  AWARENESS_AI_QUESTIONS,
  AWARENESS_FAQS,
  COMMUNITY_AWARENESS_CONTENT,
  EDUCATIONAL_MODULES,
} from '../data/awarenessData.js';
import { sendAiChatApi } from '../services/api.js';
import AwarenessQuiz from '../components/AwarenessQuiz.jsx';

export default function AwarenessPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModuleId, setActiveModuleId] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);

  // Gemini AI educational Q&A state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredModules = EDUCATIONAL_MODULES.filter((mod) => {
    const matchesTab = activeModuleId === 'all' || mod.id === activeModuleId;
    if (!matchesTab) return false;
    if (!normalizedQuery) return true;
    return (
      mod.title.toLowerCase().includes(normalizedQuery) ||
      mod.summary.toLowerCase().includes(normalizedQuery) ||
      mod.keywords.some((k) => k.includes(normalizedQuery))
    );
  });

  const filteredFaqs = AWARENESS_FAQS.filter((faq) => {
    if (!normalizedQuery) return true;
    return (
      faq.question.toLowerCase().includes(normalizedQuery) ||
      faq.answer.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleAskAi = async (questionText) => {
    const q = questionText.trim();
    if (!q || aiLoading) return;
    setAiQuestion(q);
    setAiError('');
    setAiReply('');
    setAiLoading(true);
    try {
      const res = await sendAiChatApi(q);
      setAiReply(res.reply);
    } catch (err) {
      setAiError(err.message || 'AI Assistant is currently unavailable.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. Awareness Centre Homepage Header */}
      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-900 via-emerald-800 to-sky-900 text-white p-8 sm:p-10 shadow-xs space-y-5">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-sky-100 border border-white/20">
            Educational Hub · VTU 1BCP308
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            JALRAKSHA Awareness Centre
          </h1>
          <p className="text-base sm:text-lg font-semibold text-sky-200">
            &ldquo;Every Drop Counts – Save Water, Secure Tomorrow&rdquo;
          </p>
          <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
            Explore how rooftop rainwater harvesting works, learn system components and
            installation steps, follow safe maintenance practices, and test your knowledge
            with our interactive 10-question quiz.
          </p>
        </div>

        {/* Search & Quick Jump Navigation */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics or FAQs (e.g., first-flush, filter, recharge pit, mosquito)..."
            className="flex-1 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-300"
          />
          <a
            href="#awareness-quiz"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold transition-colors shrink-0"
          >
            Take 10-Question Quiz ↓
          </a>
        </div>
      </section>

      {/* Topic Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveModuleId('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
            activeModuleId === 'all'
              ? 'bg-emerald-800 text-white border-emerald-800'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Modules (A–F)
        </button>
        {EDUCATIONAL_MODULES.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => setActiveModuleId(mod.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              activeModuleId === mod.id
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {mod.code}: {mod.title.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* 2. Educational Modules (A–F) */}
      <section className="space-y-6">
        {filteredModules.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-600">
            No educational topics matched &ldquo;{searchQuery}&rdquo;. Try clearing your search filter.
          </div>
        ) : (
          filteredModules.map((mod) => (
            <article
              key={mod.id}
              id={`module-${mod.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                    {mod.code}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-emerald-950">{mod.title}</h2>
                  <p className="text-sm text-slate-600">{mod.summary}</p>
                </div>
              </div>

              {mod.safetyWarning && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 font-medium">
                  {mod.safetyWarning}
                </div>
              )}

              {mod.steps && (
                <ol className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {mod.steps.map((stepText, idx) => (
                    <li
                      key={stepText}
                      className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700"
                    >
                      <span className="h-6 w-6 shrink-0 rounded-full bg-emerald-800 text-white text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span>{stepText}</span>
                    </li>
                  ))}
                </ol>
              )}

              {mod.sections && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mod.sections.map((sec) => (
                    <div
                      key={sec.heading}
                      className="rounded-xl bg-slate-50/70 border border-slate-200 p-4 space-y-2"
                    >
                      <h3 className="text-sm font-bold text-sky-900">{sec.heading}</h3>
                      {sec.text && (
                        <p className="text-sm text-slate-600 leading-relaxed">{sec.text}</p>
                      )}
                      {sec.bullets && (
                        <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                          {sec.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))
        )}
      </section>

      {/* 3. Interactive Learning: 10-Question Quiz */}
      <section id="awareness-quiz" className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-emerald-950">
            Interactive Rainwater Harvesting Quiz
          </h2>
          <p className="text-sm text-slate-600">
            Test your understanding across 10 questions based on the modules above.
          </p>
        </div>
        <AwarenessQuiz />
      </section>

      {/* 4. FAQ Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-xl font-bold text-emerald-950">
          Frequently Asked Questions (FAQ)
        </h2>
        <div className="divide-y divide-slate-200">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.question} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-slate-900 hover:text-emerald-800"
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <span className="text-sky-700 text-lg shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Community Awareness */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-emerald-950">
            Community &amp; Campus Awareness
          </h2>
          <p className="text-sm text-slate-600">
            Campaign ideas, college activities, slogans, and practical adoption tips.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
            <h3 className="text-sm font-bold text-emerald-900">
              Campaign Ideas &amp; Activities
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
              {COMMUNITY_AWARENESS_CONTENT.campaigns.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
            <h3 className="text-sm font-bold text-sky-900">
              College Awareness Programs
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
              {COMMUNITY_AWARENESS_CONTENT.collegePrograms.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-5 space-y-2">
            <h3 className="text-sm font-bold text-emerald-950">
              Poster &amp; Slogan Content
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
              {COMMUNITY_AWARENESS_CONTENT.slogans.map((item) => (
                <li key={item} className="font-medium">
                  &ldquo;{item}&rdquo;
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-sky-50/70 rounded-2xl border border-sky-200 p-5 space-y-2">
            <h3 className="text-sm font-bold text-sky-950">
              Practical Adoption Tips
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
              {COMMUNITY_AWARENESS_CONTENT.adoptionTips.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Gemini AI Educational Q&A */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
        <div>
          <h2 className="text-lg font-bold text-emerald-950">
            Ask JALRAKSHA AI About Rainwater Harvesting
          </h2>
          <p className="text-xs text-slate-600">
            Click a suggested question below to get an instant explanation from our backend Gemini AI service.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {AWARENESS_AI_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={aiLoading}
              onClick={() => handleAskAi(q)}
              className="text-left text-xs font-medium px-3.5 py-2 rounded-full bg-sky-50 border border-sky-200 text-sky-900 hover:bg-sky-100 disabled:opacity-50 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {aiLoading && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sky-600 animate-pulse" />
            Asking JALRAKSHA AI: &ldquo;{aiQuestion}&rdquo;...
          </div>
        )}

        {aiError && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
            {aiError} (All Awareness Centre modules, quiz, and FAQs remain available offline.)
          </div>
        )}

        {aiReply && !aiLoading && (
          <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-5 space-y-2">
            <p className="text-xs font-bold text-emerald-900">Q: {aiQuestion}</p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {aiReply}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
