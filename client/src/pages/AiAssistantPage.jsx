import { useState } from 'react';
import { fetchAiRecommendationsApi, sendAiChatApi } from '../services/api.js';

const SUGGESTED_QUESTIONS = [
  'How does rooftop rainwater harvesting work?',
  'How much rainwater can my roof collect?',
  'How should I maintain my storage tank?',
  'How can my family reduce water consumption?',
  'What is the first-flush system?',
];

export default function AiAssistantPage({
  calculationResult,
  storageResult,
  aiRecommendations,
  onSaveAiRecommendations,
}) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am JALRAKSHA AI Assistant. Ask me anything about rooftop rainwater harvesting, filtration, storage maintenance, or household water conservation.',
    },
  ]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  // Personalized recommendations state
  const [roofArea, setRoofArea] = useState(
    calculationResult ? String(calculationResult.roofArea) : '100'
  );
  const [rainfallMm, setRainfallMm] = useState(
    calculationResult ? String(calculationResult.rainfallMm) : '900'
  );
  const [runoffCoefficient, setRunoffCoefficient] = useState(
    calculationResult ? String(calculationResult.runoffCoefficient) : '0.8'
  );
  const [people, setPeople] = useState(storageResult ? String(storageResult.people) : '4');
  const [dailyDemandPerPersonL, setDailyDemandPerPersonL] = useState(
    storageResult ? String(storageResult.dailyDemandPerPerson) : '40'
  );
  const [storageDays, setStorageDays] = useState(
    storageResult ? String(storageResult.storageDays) : '7'
  );
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState('');
  const [recData, setRecData] = useState(aiRecommendations || null);

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || chatLoading) return;

    setChatError('');
    setInput('');
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await sendAiChatApi(trimmed);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: res.reply },
      ]);
    } catch (err) {
      setChatError(err.message);
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClearChat = () => {
    setChatError('');
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Conversation cleared. How can I help you with rainwater harvesting or water conservation today?',
      },
    ]);
  };

  const handleGenerateRecommendations = async (e) => {
    e.preventDefault();
    setRecError('');
    setRecLoading(true);

    try {
      const data = await fetchAiRecommendationsApi({
        roofArea: Number(roofArea),
        rainfallMm: Number(rainfallMm),
        runoffCoefficient: Number(runoffCoefficient),
        people: Number(people),
        dailyDemandPerPersonL: Number(dailyDemandPerPersonL),
        storageDays: Number(storageDays),
      });
      setRecData(data);
      onSaveAiRecommendations?.(data);
    } catch (err) {
      setRecError(err.message);
    } finally {
      setRecLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-emerald-950">JALRAKSHA AI Assistant</h1>
        <p className="text-sm text-slate-600">
          Ask water conservation questions or generate personalized guidance based on your
          calculated rooftop yield and household demand.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Interface */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-emerald-900 text-white">
            <div>
              <h2 className="text-sm font-bold">Water Conservation Chatbot</h2>
              <p className="text-[11px] text-emerald-100">
                Powered by Gemini AI · Educational &amp; planning guidance
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearChat}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
            >
              Clear Conversation
            </button>
          </div>

          {/* Suggested Questions */}
          <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={chatLoading}
                onClick={() => sendMessage(q)}
                className="text-left text-xs px-3 py-1.5 rounded-full bg-white border border-sky-200 text-sky-900 hover:bg-sky-50 disabled:opacity-50 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Message List */}
          <div className="p-5 space-y-4 h-96 overflow-y-auto bg-slate-50/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-emerald-800 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-xs bg-white border border-slate-200 px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-sky-600 animate-pulse" />
                  JALRAKSHA AI is thinking...
                </div>
              </div>
            )}
          </div>

          {chatError && (
            <div className="mx-5 mb-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {chatError}
            </div>
          )}

          {/* Chat Input */}
          <form
            onSubmit={handleChatSubmit}
            className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask about rainwater harvesting, filtration, or tank care..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
            <button
              type="submit"
              disabled={chatLoading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-50 transition-colors"
            >
              Send
            </button>
          </form>
        </section>

        {/* Personalized Recommendations */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-emerald-950">
              AI Personalized Recommendations
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Numerical values are computed by JALRAKSHA&apos;s deterministic engine; Gemini AI
              explains your results and suggests conservation actions.
            </p>
          </div>

          <form onSubmit={handleGenerateRecommendations} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Roof Area (m²)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={roofArea}
                  onChange={(e) => setRoofArea(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Rainfall (mm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={rainfallMm}
                  onChange={(e) => setRainfallMm(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Runoff Coeff
                </label>
                <input
                  type="number"
                  min="0.1"
                  max="1"
                  step="0.01"
                  value={runoffCoefficient}
                  onChange={(e) => setRunoffCoefficient(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Members
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={people}
                  onChange={(e) => setPeople(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Daily Demand (L)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={dailyDemandPerPersonL}
                  onChange={(e) => setDailyDemandPerPersonL(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Storage Days
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={storageDays}
                  onChange={(e) => setStorageDays(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {recError && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {recError}
              </p>
            )}

            <button
              type="submit"
              disabled={recLoading}
              className="w-full px-4 py-2.5 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 disabled:opacity-60 transition-colors"
            >
              {recLoading ? 'Generating Recommendations...' : 'Get AI Recommendations'}
            </button>
          </form>

          {recData && (
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-800 block">Harvested Yield</span>
                  <strong className="text-emerald-950">
                    {recData.calculatedResults.harvestedLiters.toLocaleString()} L (
                    {recData.calculatedResults.kilolitres} kL)
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200">
                  <span className="text-sky-800 block">Storage Demand</span>
                  <strong className="text-sky-950">
                    {recData.calculatedResults.totalStorageDemandL.toLocaleString()} L (
                    {recData.calculatedResults.totalStorageDemandKl} kL)
                  </strong>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                {recData.recommendations}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
