/**
 * Last-screen "Good Choice" result card content.
 * Built from quiz answers + personality mapping shared with Pass.
 */

import {
  buildPassFromResponses,
  getPassPersonalityMascot,
  type PassPersonalityId,
} from "@/lib/pass-card";
import type { UserResponses } from "@/lib/types";

export interface ResultAdvicePair {
  bad: string;
  good: string;
}

export interface ResultCardContent {
  badge: string;
  name: string;
  memberNo: string;
  headline: string;
  mascotSrc: string;
  answerChips: string[];
  advicePairs: ResultAdvicePair[];
  closer: string;
  issuedLabel: string;
  contextLine: string;
  personalityId?: PassPersonalityId;
}

const HEADLINE_BY_PERSONALITY: Record<PassPersonalityId, string> = {
  "certified-overthinker": "MAIN CHARACTER, NO SCRIPT",
  "certified-yapper": "LOUD IDEAS, CLEAR NEXT STEP",
  "the-never-settler": "ALWAYS MOVING, NOW AIMED",
  "the-thorough-planner": "PLAN READY, START SMALLER",
  "the-impulsive-one": "FAST START, SMARTER PICK",
  "the-free-spirit": "OPEN PLAN, ONE COMMITMENT",
};

const CLOSER_BY_PERSONALITY: Record<PassPersonalityId, string> = {
  "certified-overthinker": "Main characters don't wait to be picked.",
  "certified-yapper": "Say it once. Then ship the choice.",
  "the-never-settler": "The next path starts with one shortlist.",
  "the-thorough-planner": "A good plan needs a first step, not a perfect one.",
  "the-impulsive-one": "Speed is a gift — aim it at one option.",
  "the-free-spirit": "Stay open. Still pick something today.",
};

function foodChip(weirdCombination: string): string {
  const first = weirdCombination.split("+")[0]?.trim();
  if (!first) return "";
  return first.split(/\s+/)[0] || first;
}

function buildAnswerChips(responses: UserResponses): string[] {
  // Keep full answer labels — chips wrap; CSS handles long text without ellipsis.
  const chips = [
    responses.bollywoodCharacter.trim(),
    responses.careerStage.trim(),
    foodChip(responses.weirdCombination),
    responses.nextBigMove.trim(),
    responses.whatsStoppingYou.trim(),
  ].filter(Boolean);

  return chips.slice(0, 5);
}

function advicePairsForResponses(responses: UserResponses): ResultAdvicePair[] {
  const move = responses.nextBigMove.trim();
  const blocker = responses.whatsStoppingYou.trim();
  const working =
    /professional|job|working|employed/i.test(responses.careerStage) ||
    move === "Grow in my current role";

  if (blocker === "Too many options" || blocker === "Scared of picking wrong") {
    return [
      {
        bad: working
          ? "Open every online program at once."
          : "Open every option tab and panic-scroll.",
        good: working
          ? "Shortlist 3 that fit around a full-time job."
          : "Shortlist 3 that fit your next 90 days.",
      },
      {
        bad: "Compare them until midnight. Pick none.",
        good: "Compare over one weekend. Pick one.",
      },
      {
        bad: "The right one will notice you.",
        good: "It won't. Pick it first.",
      },
    ];
  }

  if (blocker === "Don't know where to start") {
    return [
      {
        bad: "Research until the plan feels perfect.",
        good: "Write a 3-step plan. Start step one today.",
      },
      {
        bad: "Wait for clarity before applying.",
        good: "Apply to one program while you refine.",
      },
      {
        bad: "Collect more opinions first.",
        good: "Ask two people. Then decide.",
      },
    ];
  }

  if (blocker === "No time") {
    return [
      {
        bad: "Wait until life gets quieter.",
        good: working
          ? "Block two 45-minute windows this week."
          : "Protect two short study blocks this week.",
        },
      {
        bad: "Only full-time programs count.",
        good: "Pick a flexible format you can finish.",
      },
      {
        bad: "Skip tonight — start next month.",
        good: "Do the smallest useful step tonight.",
      },
    ];
  }

  if (blocker === "Can't leave my job" || move === "Grow in my current role") {
    return [
      {
        bad: "Quit first, figure learning later.",
        good: "Learn beside the job with a realistic load.",
      },
      {
        bad: "Ignore work constraints.",
        good: "Choose programs built for working schedules.",
      },
      {
        bad: "Wait for the perfect transfer moment.",
        good: "Build proof in parallel, then move.",
      },
    ];
  }

  if (move === "Switch career paths") {
    return [
      {
        bad: "Burn the old path overnight.",
        good: "Bridge with one skill stack employers recognize.",
      },
      {
        bad: "Study everything in the new field.",
        good: "Pick the 20% that unlocks interviews.",
      },
      {
        bad: "Announce the switch before you practice.",
        good: "Ship a small portfolio piece first.",
      },
    ];
  }

  return [
    {
      bad: "Open every online program at once.",
      good: "Shortlist 3 that fit your real week.",
    },
    {
      bad: "Compare them until midnight. Pick none.",
      good: "Compare over one weekend. Pick one.",
    },
    {
      bad: "The right one will notice you.",
      good: "It won't. Pick it first.",
    },
  ];
}

function contextLineForResponses(responses: UserResponses): string {
  const move = responses.nextBigMove.trim();
  if (move === "Grow in my current role" || /job|professional|working/i.test(responses.careerStage)) {
    return "Find programs that fit around your job.";
  }
  if (move === "Switch career paths") {
    return "Find programs that open the next lane.";
  }
  if (move === "Going back to college") {
    return "Find programs that restart learning with focus.";
  }
  return "Find programs that fit your next move.";
}

function issuedLabel(): string {
  const date = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
  return `Issued at GradRight • ${date}`;
}

export const PLACEHOLDER_RESULT: ResultCardContent = {
  badge: "Good Choice",
  name: "Khushi",
  memberNo: "5732",
  headline: "MAIN CHARACTER, NO SCRIPT",
  mascotSrc: "/images/pass/personalities/certified-overthinker.png",
  answerChips: [
    "Rani",
    "Corporate job",
    "Maggi",
    "Online program",
    "Too many options",
  ],
  advicePairs: [
    {
      bad: "Open every online program at once.",
      good: "Shortlist 3 that fit around a full-time job.",
    },
    {
      bad: "Compare them until midnight. Pick none.",
      good: "Compare over one weekend. Pick one.",
    },
    {
      bad: "The right one will notice you.",
      good: "It won't. Pick it first.",
    },
  ],
  closer: "Main characters don't wait to be picked.",
  issuedLabel: "Issued at GradRight • 27 Nov 2026",
  contextLine: "Find programs that fit around your job.",
  personalityId: "certified-overthinker",
};

/** Build the Good Choice result card from live quiz answers. */
export function buildResultFromResponses(
  responses: UserResponses | null | undefined,
): ResultCardContent {
  if (!responses) return { ...PLACEHOLDER_RESULT };

  const pass = buildPassFromResponses(responses);
  const personalityId = pass.personalityId ?? "certified-overthinker";
  const mascotSrc =
    getPassPersonalityMascot(pass.personalityTitle) ??
    "/images/pass/personalities/certified-overthinker.png";

  return {
    badge: "Good Choice",
    name: pass.name || "Friend",
    memberNo: pass.memberNo,
    headline: HEADLINE_BY_PERSONALITY[personalityId],
    mascotSrc,
    answerChips: buildAnswerChips(responses),
    advicePairs: advicePairsForResponses(responses),
    closer: CLOSER_BY_PERSONALITY[personalityId],
    issuedLabel: issuedLabel(),
    contextLine: contextLineForResponses(responses),
    personalityId,
  };
}
