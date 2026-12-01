"use client";

import type { AdviceChoice } from "@/lib/quiz-prompt-inputs";

interface FunnyAdviceProps {
  headline: string;
  advice: string;
  onShowRealAdvice: (choice: AdviceChoice) => void;
  isLoadingRecommendations: boolean;
}

export default function FunnyAdvice({
  headline,
  advice,
  onShowRealAdvice,
  isLoadingRecommendations,
}: FunnyAdviceProps) {
  return (
    <div className="advice-screen animate-fade-in">
      <div className="advice-screen-body">
        <div className="advice-main">
          <h3 className="advice-reveal-headline">{headline}</h3>

          <div className="advice-quote-card">
            <span className="advice-quote-mark" aria-hidden="true">
              &ldquo;
            </span>
            <p className="advice-quote-text">{advice}</p>
          </div>

          <p className="advice-footer-plug">
            Sounds terrible, right? I know.
          </p>

          <div className="advice-cta-stack">
            <button
              type="button"
              onClick={() => onShowRealAdvice("wants_better")}
              disabled={isLoadingRecommendations}
              className="btn-accent disabled:opacity-60"
            >
              {isLoadingRecommendations
                ? "Please wait..."
                : "No, I need better advice"}
            </button>
            <button
              type="button"
              onClick={() => onShowRealAdvice("satisfied")}
              disabled={isLoadingRecommendations}
              className="btn-text-cta"
            >
              Yes Satisfied !
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
