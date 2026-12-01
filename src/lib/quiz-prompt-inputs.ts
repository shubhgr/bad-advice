/**
 * Maps quiz answers → prompt template variables for slide 1 / slide 2 LLM calls.
 * Food, situation, roadblock, power, character, next_move are passed as typed (as-is).
 */

import {
  buildPassFromResponses,
  type PassPersonalityId,
} from "@/lib/pass-card";
import type { UserResponses } from "@/lib/types";

export type AdviceChoice = "wants_better" | "satisfied";

/** Exact service labels for the Pass report-card prompt. */
export type ProgramService =
  | "online programs"
  | "online programs and masters programs"
  | "masters programs";

export interface QuizPromptInputs {
  name: string;
  title: string;
  personalityId: PassPersonalityId;
  situation: string;
  character: string;
  power: string;
  food: string;
  goal: string;
  goalPlural: string;
  roadblock: string;
  nextMove: string;
  syndromeHeading: string;
  memberNo: string;
  service: ProgramService;
}

/**
 * Map quiz answers → which program types the Pass copy may mention.
 * Online-only never mentions masters; masters-only never mentions online.
 */
export function resolveProgramService(
  responses: UserResponses,
): ProgramService {
  const move = responses.nextBigMove.trim();
  const blocker = responses.whatsStoppingYou.trim().toLowerCase();
  const stage = responses.careerStage.trim().toLowerCase();

  if (move === "Going back to college") return "masters programs";
  if (move === "Grow in my current role") return "online programs";
  if (
    blocker.includes("can't leave") ||
    blocker.includes("cant leave") ||
    stage.includes("corporate") ||
    stage.includes("working") ||
    stage.includes("business")
  ) {
    return "online programs";
  }
  if (move === "Switch career paths") {
    return "online programs and masters programs";
  }
  return "online programs and masters programs";
}

/** Last clause of slide 1 copy — used as {{bad_move}} for the report prompt. */
export function badMoveFromParagraph(paragraph: string): string {
  const cleaned = stripHighlightMarkers(paragraph).trim();
  if (!cleaned) return "the bad advice";
  const parts = cleaned
    .split(/[.!?]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const last = parts[parts.length - 1] || cleaned;
  return last.length > 120 ? `${last.slice(0, 117).trim()}...` : last;
}

const SYNDROME_BY_TITLE: Record<string, string> = {
  "Certified Overthinker": "Peak Overthinking Syndrome",
  "Certified Yapper": "Peak Yapper Syndrome",
  "The Never-Settler": "Peak Never-Settler Syndrome",
  "The Thorough Planner": "Peak Planning Syndrome",
  "The Impulsive One": "Peak Impulse Syndrome",
  "The Free Spirit": "Peak Free Spirit Syndrome",
};

export function syndromeHeadingForTitle(title: string): string {
  return SYNDROME_BY_TITLE[title] ?? `Peak ${title} Syndrome`;
}

export function buildQuizPromptInputs(
  responses: UserResponses,
): QuizPromptInputs {
  const pass = buildPassFromResponses(responses);
  const title = pass.personalityTitle;
  const personalityId =
    pass.personalityId ?? ("certified-overthinker" as PassPersonalityId);

  const service = resolveProgramService(responses);

  return {
    name: responses.name.trim() || "Friend",
    title,
    personalityId,
    // As typed in the quiz — do not rewrite casing or punctuation
    situation: responses.careerStage.trim(),
    character: responses.bollywoodCharacter.trim(),
    power: responses.superpower.trim(),
    food: responses.weirdCombination.trim(),
    goal: "online program",
    goalPlural: "online programs",
    roadblock: responses.whatsStoppingYou.trim(),
    nextMove: responses.nextBigMove.trim(),
    syndromeHeading: syndromeHeadingForTitle(title),
    memberNo: pass.memberNo,
    service,
  };
}

/** Strip **highlight** markers for slide 2 paragraph input. */
export function stripHighlightMarkers(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1");
}

export function issuedStampLabel(spaceName = "GradRight"): string {
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
  return `Issued at ${spaceName} · ${date}`;
}
