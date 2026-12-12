import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Recipe } from '../types/culinary';
import { playTimerChime } from '../utils/imageHelper';

interface CookingModeProps {
  recipe: Recipe;
  onClose: () => void;
}

type TextSizeLevel = 'standard' | 'large' | 'xl';

export const CookingMode: React.FC<CookingModeProps> = ({ recipe, onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [textSize, setTextSize] = useState<TextSizeLevel>('large');
  const [nightSurface, setNightSurface] = useState(true);
  const [showIngredients, setShowIngredients] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<number, boolean>
  >({});

  const steps = recipe.steps.length > 0 ? recipe.steps : [
    {
      stepNumber: 1,
      title: 'Prepare and serve',
      instruction: recipe.chefNote || 'Assemble ingredients and serve warm.',
    },
  ];
  const currentStep = steps[stepIndex];
  const isLastStep = stepIndex === steps.length - 1;

  // Timer state in seconds
  const defaultMinutes = currentStep.durationMinutes ?? 0;
  const [secondsLeft, setSecondsLeft] = useState(defaultMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  // Speech synthesis state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    const mins = currentStep.durationMinutes ?? 0;
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
    setTimerFinished(false);
    if (speechSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [stepIndex, currentStep.durationMinutes, speechSupported]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setTimerRunning(false);
          setTimerFinished(true);
          playTimerChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setStepIndex((idx) => Math.min(steps.length - 1, idx + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((idx) => Math.max(0, idx - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, steps.length]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const toggleSpeak = () => {
    if (!speechSupported) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      `Step ${currentStep.stepNumber}. ${currentStep.title}. ${currentStep.instruction}`
    );
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const formatClock = (totalSeconds: number): string => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const textSizeClasses: Record<TextSizeLevel, string> = {
    standard: 'text-xl sm:text-2xl leading-relaxed',
    large: 'text-2xl sm:text-3xl lg:text-4xl leading-[1.45]',
    xl: 'text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.35]',
  };

  const surfaceTheme = nightSurface
    ? {
        root: 'bg-[#121614] text-[#F7F8F7]',
        muted: 'text-[#A6B0AA]',
        border: 'border-[#262D29]',
        panel: 'bg-[#1A201D]',
        buttonSecondary:
          'bg-[#1E2521] hover:bg-[#28312C] text-[#F7F8F7] border-[#2E3832]',
        progressTrack: 'bg-[#262D29]',
      }
    : {
        root: 'bg-[#F7F8F7] text-[#141816]',
        muted: 'text-[#525D57]',
        border: 'border-[#D7DDD9]',
        panel: 'bg-white',
        buttonSecondary:
          'bg-white hover:bg-[#EFF2F0] text-[#141816] border-[#D7DDD9]',
        progressTrack: 'bg-[#E2E6E3]',
      };

  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Cooking mode: ${recipe.title}`}
      className={`fixed inset-0 z-50 flex flex-col ${surfaceTheme.root}`}
    >
      {/* Top Bar */}
      <div
        className={`px-4 sm:px-8 py-4 border-b ${surfaceTheme.border} flex items-center justify-between gap-4 shrink-0`}
      >
        <div className="min-w-0">
          <p className={`text-xs font-medium ${surfaceTheme.muted} truncate`}>
            Cooking Mode · Step {stepIndex + 1} of {steps.length}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold truncate">
            {recipe.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Text size"
            className={`hidden sm:flex items-center p-1 rounded-lg border ${surfaceTheme.border} ${surfaceTheme.panel}`}
          >
            {(
              [
                { id: 'standard', label: 'A' },
                { id: 'large', label: 'A+' },
                { id: 'xl', label: 'A++' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTextSize(opt.id)}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  textSize === opt.id
                    ? 'bg-[#1B6B4A] text-white'
                    : `${surfaceTheme.muted} hover:opacity-80`
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowIngredients((v) => !v)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${surfaceTheme.buttonSecondary}`}
          >
            <ListChecks className="w-4 h-4" />
            <span>Ingredients ({recipe.ingredients.length})</span>
          </button>

          {speechSupported && (
            <button
              type="button"
              onClick={toggleSpeak}
              aria-label={isSpeaking ? 'Stop reading aloud' : 'Read step aloud'}
              className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                isSpeaking
                  ? 'bg-[#1B6B4A] border-[#1B6B4A] text-white'
                  : surfaceTheme.buttonSecondary
              }`}
            >
              {isSpeaking ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span className="hidden md:inline">
                {isSpeaking ? 'Stop Audio' : 'Read Aloud'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setNightSurface((v) => !v)}
            aria-label={
              nightSurface
                ? 'Switch to bright daylight surface'
                : 'Switch to low-glare dark surface'
            }
            className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${surfaceTheme.buttonSecondary}`}
          >
            {nightSurface ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit cooking mode"
            className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${surfaceTheme.buttonSecondary}`}
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className={`w-full h-1.5 ${surfaceTheme.progressTrack} shrink-0`}>
        <div
          className="h-full bg-[#1B6B4A] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto flex flex-col lg:flex-row">
        <div className="flex-1 flex flex-col justify-center max-w-4xl mx-auto w-full px-6 sm:px-10 py-8 sm:py-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-sm font-medium text-[#2A9D6F] tabular-nums">
              Step {String(currentStep.stepNumber).padStart(2, '0')} /{' '}
              {String(steps.length).padStart(2, '0')}
            </span>

            {/* Mobile text size switcher */}
            <div
              className={`flex sm:hidden items-center p-1 rounded-lg border ${surfaceTheme.border} ${surfaceTheme.panel}`}
            >
              {(
                [
                  { id: 'standard', label: 'A' },
                  { id: 'large', label: 'A+' },
                  { id: 'xl', label: 'A++' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTextSize(opt.id)}
                  className={`min-h-[32px] px-2.5 rounded text-xs font-semibold cursor-pointer ${
                    textSize === opt.id
                      ? 'bg-[#1B6B4A] text-white'
                      : surfaceTheme.muted
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight mb-6">
            {currentStep.title}
          </h3>

          <p className={`font-sans font-normal ${textSizeClasses[textSize]}`}>
            {currentStep.instruction}
          </p>

          {currentStep.tip && (
            <div
              className={`mt-8 p-4 sm:p-5 rounded-xl border ${surfaceTheme.border} ${surfaceTheme.panel}`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2A9D6F] block mb-1">
                Kitchen Tip
              </span>
              <p className={`text-base sm:text-lg ${surfaceTheme.muted}`}>
                {currentStep.tip}
              </p>
            </div>
          )}

          {/* Built-in Step Timer */}
          {(defaultMinutes > 0 || secondsLeft > 0 || timerFinished) && (
            <div
              className={`mt-8 p-5 rounded-2xl border ${
                timerFinished
                  ? 'border-[#D97706] bg-[#D97706]/10'
                  : `${surfaceTheme.border} ${surfaceTheme.panel}`
              } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div className="flex items-center gap-4">
                <Timer
                  className={`w-7 h-7 shrink-0 ${
                    timerFinished ? 'text-[#D97706]' : 'text-[#2A9D6F]'
                  }`}
                />
                <div>
                  <p className={`text-xs font-medium ${surfaceTheme.muted}`}>
                    {timerFinished ? 'Timer finished' : 'Step Timer'}
                  </p>
                  <p className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums">
                    {formatClock(secondsLeft)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (secondsLeft === 0) {
                      setSecondsLeft((defaultMinutes || 5) * 60);
                    }
                    setTimerFinished(false);
                    setTimerRunning((r) => !r);
                  }}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#145339] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                >
                  {timerRunning ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>{secondsLeft === 0 ? 'Restart' : 'Start Timer'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerFinished(false);
                    setSecondsLeft(defaultMinutes * 60);
                  }}
                  aria-label="Reset timer"
                  className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${surfaceTheme.buttonSecondary}`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}

          {defaultMinutes === 0 && secondsLeft === 0 && !timerFinished && (
            <div className="mt-8">
              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(5 * 60);
                  setTimerRunning(true);
                }}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${surfaceTheme.buttonSecondary}`}
              >
                <Timer className="w-4 h-4" />
                <span>Add 5-minute quick timer</span>
              </button>
            </div>
          )}
        </div>

        {/* Collapsible Ingredients Checklist */}
        {showIngredients && (
          <aside
            aria-label="Recipe ingredients checklist"
            className={`w-full lg:w-96 border-t lg:border-t-0 lg:border-l ${surfaceTheme.border} ${surfaceTheme.panel} p-6 overflow-y-auto shrink-0`}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-display text-xl font-semibold">
                Ingredients
              </h4>
              <button
                type="button"
                onClick={() => setShowIngredients(false)}
                className={`text-xs font-medium ${surfaceTheme.muted} hover:underline cursor-pointer`}
              >
                Hide
              </button>
            </div>
            <ul className="space-y-2.5">
              {recipe.ingredients.map((ing, idx) => {
                const checked = Boolean(checkedIngredients[idx]);
                return (
                  <li key={`${ing.name}-${idx}`}>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckedIngredients((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className={`w-full text-left p-3 rounded-xl border ${surfaceTheme.border} flex items-start gap-3 transition-opacity cursor-pointer ${
                        checked ? 'opacity-50' : ''
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border ${
                          checked
                            ? 'bg-[#1B6B4A] border-[#1B6B4A] text-white'
                            : `${surfaceTheme.border}`
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium ${
                            checked ? 'line-through' : ''
                          }`}
                        >
                          {ing.name} · {ing.amount}
                        </div>
                        {!ing.inFridge && ing.substitution && (
                          <div className={`text-xs mt-0.5 ${surfaceTheme.muted}`}>
                            Swap: {ing.substitution}
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}
      </div>

      {/* Bottom Step Controls */}
      <div
        className={`px-4 sm:px-8 py-4 border-t ${surfaceTheme.border} flex items-center justify-between gap-4 shrink-0`}
      >
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          className={`min-h-[52px] px-5 py-3 rounded-xl border text-base font-medium inline-flex items-center gap-2 disabled:opacity-35 transition-colors cursor-pointer ${surfaceTheme.buttonSecondary}`}
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Previous</span>
        </button>

        <div className="hidden md:flex items-center gap-2">
          {steps.map((s, idx) => (
            <button
              key={s.stepNumber}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Go to step ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === stepIndex
                  ? 'w-8 bg-[#1B6B4A]'
                  : `w-2.5 ${surfaceTheme.progressTrack}`
              }`}
            />
          ))}
        </div>

        {isLastStep ? (
          <button
            type="button"
            onClick={onClose}
            className="min-h-[52px] px-6 py-3 rounded-xl bg-[#1B6B4A] hover:bg-[#145339] text-white text-base font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Check className="w-5 h-5" />
            <span>Finish Dish</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              setStepIndex((i) => Math.min(steps.length - 1, i + 1))
            }
            className="min-h-[52px] px-6 py-3 rounded-xl bg-[#1B6B4A] hover:bg-[#145339] text-white text-base font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Next Step</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
