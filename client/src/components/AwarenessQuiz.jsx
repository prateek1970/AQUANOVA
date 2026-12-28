import { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/awarenessData.js';

export default function AwarenessQuiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const hasAnsweredCurrent = selectedOption !== null;
  const isCorrect = hasAnsweredCurrent && selectedOption === currentQuestion.correctIndex;

  const handleSelectOption = (optionIdx) => {
    if (hasAnsweredCurrent) return;
    setSelectedOption(optionIdx);
    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        selected: optionIdx,
        correct: optionIdx === currentQuestion.correctIndex,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
    }
  };

  const handleRetake = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setIsFinished(false);
  };

  const score = answers.filter((a) => a.correct).length;
  const progressPct = Math.round(
    ((isFinished ? QUIZ_QUESTIONS.length : currentIndex + (hasAnsweredCurrent ? 1 : 0)) /
      QUIZ_QUESTIONS.length) *
      100
  );

  if (isFinished) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs text-center space-y-5">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          Quiz Completed
        </span>
        <h3 className="text-2xl font-bold text-emerald-950">
          Your Score: {score} / {QUIZ_QUESTIONS.length}
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          {score >= 8
            ? 'Excellent work! You have a strong understanding of rooftop rainwater harvesting and safe maintenance.'
            : score >= 5
              ? 'Good effort! Review the educational modules above to strengthen your rainwater harvesting knowledge.'
              : 'Keep learning! Explore Modules A–F above and retake the quiz to test your understanding.'}
        </p>
        <button
          type="button"
          onClick={handleRetake}
          className="px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 transition-colors"
        >
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>
            Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
          </span>
          <span>Score: {score} / {QUIZ_QUESTIONS.length}</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-emerald-700 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <h3 className="text-base sm:text-lg font-bold text-slate-900">
        {currentQuestion.question}
      </h3>

      {/* 4 Options */}
      <div className="grid grid-cols-1 gap-2.5">
        {currentQuestion.options.map((opt, idx) => {
          let optionClasses =
            'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50/40';
          if (hasAnsweredCurrent) {
            if (idx === currentQuestion.correctIndex) {
              optionClasses = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
            } else if (idx === selectedOption) {
              optionClasses = 'border-rose-500 bg-rose-50 text-rose-900';
            } else {
              optionClasses = 'border-slate-200 bg-slate-50 text-slate-500 opacity-75';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={hasAnsweredCurrent}
              onClick={() => handleSelectOption(idx)}
              className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${optionClasses}`}
            >
              <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
              {opt}
            </button>
          );
        })}
      </div>

      {/* Immediate Feedback + Explanation */}
      {hasAnsweredCurrent && (
        <div
          className={`rounded-xl p-4 border text-sm space-y-1.5 ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <p className="font-bold">
            {isCorrect ? '✓ Correct!' : '✕ Incorrect.'}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed">
            {currentQuestion.explanation}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 rounded-lg bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 transition-colors"
            >
              {currentIndex + 1 < QUIZ_QUESTIONS.length ? 'Next Question →' : 'See Final Score'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
