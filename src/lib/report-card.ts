/**
 * Slide 2 (report / Pass card) content from the good-advice LLM call.
 */

import type { PassPersonalityId } from "@/lib/pass-card";
import type { AdviceChoice } from "@/lib/quiz-prompt-inputs";

export interface ReportCardCopy {
  opener: string;
  step_1: string;
  step_2: string;
  step_3: string;
  keepsake: string;
  cta: string;
}

const FALLBACK_BY_PERSONALITY: Record<
  PassPersonalityId,
  Omit<ReportCardCopy, "opener">
> = {
  "certified-overthinker": {
    step_1: "Prepared isn't started. Read one program page instead.",
    step_2: "You don't need the best option. You need one you'll actually finish.",
    step_3:
      "Browse many online programs in the app and save a few that fit your life.",
    keepsake: "Best prepared. Still not started.",
    cta: "Find online programs in the app.",
  },
  "certified-yapper": {
    step_1: "Loud isn't the same as right. You pick.",
    step_2: "You don't need the best option. You need one you'll actually finish.",
    step_3:
      "Cut the list to three online programs in the app and get guidance on the fit.",
    keepsake: "Loud isn't a qualification.",
    cta: "Explore online programs in the app.",
  },
  "the-never-settler": {
    step_1: "'One more year' is how a year becomes twenty.",
    step_2: "Looking isn't leaving. You're only collecting information.",
    step_3:
      "Online runs alongside work, a masters is a bigger reset. Save both kinds in the app.",
    keepsake: "'One more year' isn't a plan.",
    cta: "Explore online and masters programs in the app.",
  },
  "the-thorough-planner": {
    step_1: "Plans don't age into action. They just age.",
    step_2: "You don't need a plan. You need one page to read. That's the start.",
    step_3:
      "Online suits keeping your job, a masters suits a bigger reset. Browse both in the app.",
    keepsake: "Plans expire. Starts don't.",
    cta: "Start with online and masters programs in the app.",
  },
  "the-impulsive-one": {
    step_1: "Speed is fine. Skip the details and you pay later.",
    step_2: "A wrong pick teaches you something. No pick teaches you nothing.",
    step_3:
      "Browse online programs in the app and save a few before you commit.",
    keepsake: "Fast is fine. Blind isn't.",
    cta: "Find online programs in the app.",
  },
  "the-free-spirit": {
    step_1: "Open doors are nice. One choice still moves you.",
    step_2: "Nobody finds time. They take twenty minutes and start there.",
    step_3:
      "Browse online and masters programs in the app and save what fits now.",
    keepsake: "Open is good. Moving is better.",
    cta: "Explore online and masters programs in the app.",
  },
};

const OPENER_WANTS_BETTER: Record<PassPersonalityId, (name: string) => string> =
  {
    "certified-overthinker": (n) => `Good call, ${n}. Preparation can retire.`,
    "certified-yapper": (n) => `Good call, ${n}. Loud isn't the same as right.`,
    "the-never-settler": (n) => `Good call, ${n}. Skip the watch.`,
    "the-thorough-planner": (n) =>
      `Good call, ${n}. Even achaar gets eaten eventually.`,
    "the-impulsive-one": (n) => `Good call, ${n}. One check first.`,
    "the-free-spirit": (n) => `Good call, ${n}. Pick for the life you have now.`,
  };

const OPENER_SATISFIED: Record<PassPersonalityId, (name: string) => string> = {
  "certified-overthinker": (n) =>
    `You're satisfied. We're not. Preparation can wait, ${n}.`,
  "certified-yapper": (n) =>
    `You're satisfied. We're not. Skip the poll, ${n}.`,
  "the-never-settler": (n) =>
    `You're satisfied. We're not. Skip the watch, ${n}.`,
  "the-thorough-planner": (n) =>
    `You're satisfied. We're not. Achaar can wait, ${n}.`,
  "the-impulsive-one": (n) =>
    `You're satisfied. We're not. One check first, ${n}.`,
  "the-free-spirit": (n) =>
    `You're satisfied. We're not. One choice first, ${n}.`,
};

export function fallbackReportCard(
  personalityId: PassPersonalityId,
  name: string,
  choice: AdviceChoice,
): ReportCardCopy {
  const body =
    FALLBACK_BY_PERSONALITY[personalityId] ??
    FALLBACK_BY_PERSONALITY["certified-overthinker"];
  const openerFn =
    choice === "satisfied"
      ? OPENER_SATISFIED[personalityId]
      : OPENER_WANTS_BETTER[personalityId];

  return {
    opener:
      openerFn?.(name) ??
      (choice === "satisfied"
        ? `You're satisfied. We're not. Here's better advice, ${name}.`
        : `Good call, ${name}. Here's the better advice.`),
    ...body,
  };
}

export function choiceBadgeLabel(choice: AdviceChoice): string {
  return choice === "satisfied" ? "Bad Choice" : "Good Choice";
}

export function isReportCardCopy(value: unknown): value is ReportCardCopy {
  if (!value || typeof value !== "object") return false;
  const card = value as Partial<ReportCardCopy>;
  return Boolean(
    card.opener?.trim() &&
      card.step_1?.trim() &&
      card.step_2?.trim() &&
      card.step_3?.trim() &&
      card.keepsake?.trim() &&
      card.cta?.trim(),
  );
}
