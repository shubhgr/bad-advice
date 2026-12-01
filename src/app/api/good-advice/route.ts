import { NextRequest, NextResponse } from "next/server";
import { callGroq, GROQ_MODELS } from "@/lib/groq";
import type { PassPersonalityId } from "@/lib/pass-card";
import {
  badMoveFromParagraph,
  buildQuizPromptInputs,
  stripHighlightMarkers,
  type AdviceChoice,
  type QuizPromptInputs,
} from "@/lib/quiz-prompt-inputs";
import {
  choiceBadgeLabel,
  fallbackReportCard,
  type ReportCardCopy,
} from "@/lib/report-card";
import { UserResponses } from "@/lib/types";

export const dynamic = "force-dynamic";

const REQUEST_TIMEOUT_MS = 15000;

interface GoodAdviceRequest {
  responses: UserResponses;
  badAdvice: string;
  choice?: AdviceChoice;
}

function buildReportCardPrompt(
  inputs: QuizPromptInputs,
  paragraph: string,
  choice: AdviceChoice,
  badMove: string,
): string {
  return `ROLE
You are the same friend, now switching from joking to helping. This page undoes the bad advice with a kind, true insight, then makes the app feel like the obvious next move. The goal is for the user to tap "Download the app".

CONTEXT
After slide 1 the user tapped "No, I need better advice" (Good Choice page) or "Yes, satisfied" (Bad Choice page). Either way, the page gives real advice for their roadblock and pitches one service. The app can: save and browse programs, line programs up so the differences are visible, give personalised guidance on which fit, and help users apply.

INPUTS
- name: ${inputs.name}
- situation: ${inputs.situation || "(missing)"}
- next_move: ${inputs.nextMove || "(missing)"}
- roadblock: ${inputs.roadblock || "(missing)"}
- choice: ${choice}
- paragraph: ${paragraph}
- bad_move: ${badMove}
- service: ${inputs.service}

{{service}} is set in code and is exactly one of: "online programs", "online programs and masters programs", "masters programs". Mention only the programs it names. "online programs" never mentions masters. "masters programs" never mentions online.

HOW THIS PAGE WORKS
The funny part is one callback: take the punchline of the slide 1 paragraph (the last few words or the single most memorable image) and knock it down with the plain truth. That is all the humour you need. Everything else is clear, kind and useful. A friend who made you laugh and then said something true.

FIELDS (character limits)
- callback: scratch field. The slide 1 punchline you are knocking down.
- opener (60): addressed to ${inputs.name}. wants_better: a playful callback ("Good call, [name]. ..."). satisfied: start with exactly "You're satisfied. We're not." then a short callback clause ending with ${inputs.name}.
- step_1 (75): flips the punchline. Kind, short, funny.
- step_2 (80): the kind truth for their roadblock (see bank). One sentence of real insight.
- step_3 (90): names ${inputs.service} and gives ONE concrete app action (see menu). Plain.
- keepsake (50): the callback as a quotable rule. Short enough to screenshot.
- cta (55): names ${inputs.service}, ends pointing to the app. Must not reuse the verb in step_3.
If choice is "satisfied", only the opener changes. Everything else is identical to the wants_better version.

KIND TRUTH BANK (rephrase every time, never copy)
- don't know where to start: you don't need a plan, you need one program page to read. That is the start.
- too many options: you don't need the best option, you need one you'll actually finish. Three is plenty.
- no time: nobody finds time. People take twenty minutes from somewhere and start there.
- can't leave my job: looking isn't leaving. You're only collecting information.
- scared of picking wrong: a wrong pick teaches you something. No pick teaches you nothing. Looking commits you to nothing.

SERVICE LINES (rotate and rephrase)
- both: "Online if you're keeping your job, a masters for a bigger reset."
- online only: speak about learning alongside work. Say "many online programs", never "all".
- masters only: speak about exploring masters programs.

ACTION MENU for step_3 (pick one, phrase it freshly)
browse and save programs you like / line programs up and see what differs / get guidance on which fit / cut a long list down to three / start an application when one clicks.
Never write "shortlist 3" or "side by side". If two fields share a verb, rewrite one. Never open two fields with the same word.

STYLE
Plain words, contractions, short sentences, clear in three seconds. Warm and respectful, never talking down. The advice is real. Keep the Indian texture only if slide 1 used it.
Banned: journey, unlock, level up, take the first step, universe, exclamation marks, emojis, em dashes, motivational-poster phrasing, and the slide 1 kill-list props.

ACCURACY
Only claim the app can save and browse programs, line them up, give guidance and help users apply. Never promise time savings, acceptance, outcomes, scholarships, costs or rankings. No university names.

OUTPUT
Only this JSON (the app ignores "callback"):
{"callback":"","opener":"","step_1":"","step_2":"","step_3":"","keepsake":"","cta":""}

STUDY THESE. Never copy a line or a structure.
Example 1 (service: online programs and masters programs; wants_better):
{"callback":"plans, like achaar, get better with age","opener":"Good call, meera. Even achaar gets eaten eventually.","step_1":"Plans don't age like achaar. They just age.","step_2":"Nobody finds time. They take twenty minutes and start there.","step_3":"Online if you're keeping your job, a masters for a bigger reset. Save a few in the app.","keepsake":"Plans, unlike achaar, expire.","cta":"Browse online and masters programs in the app."}
Same user, satisfied: opener "You're satisfied. We're not. Achaar can wait, meera." Everything else identical.
Example 2 (service: online programs; wants_better):
{"callback":"confidence is basically a qualification","opener":"Good call, riya. Loud isn't the same as right.","step_1":"Confidence isn't a qualification, even from your favourite uncle.","step_2":"You don't need the best option. You need one you'll actually finish.","step_3":"Cut the list to three online programs in the app and get guidance on the fit.","keepsake":"Loud isn't a qualification.","cta":"Find online programs in the app. Skip the uncle poll."}
Example 3 (service: masters programs; wants_better):
{"callback":"if it goes well, it was your idea","opener":"Good call, neha. Your cousin can keep his opinions.","step_1":"Your cousin won't be the one living it. You pick.","step_2":"A wrong pick teaches you something. No pick teaches you nothing.","step_3":"Browse masters programs in the app and save a few that interest you.","keepsake":"Share the advice, not the decision.","cta":"Explore masters programs in the app. Cousin optional."}
Example 4 (service: online programs and masters programs; wants_better):
{"callback":"the best-prepared person who hasn't started","opener":"Good call, arjun. Preparation can retire.","step_1":"Prepared isn't started. Read one program page instead.","step_2":"You don't need a plan. You need one page to read. That's the start.","step_3":"Online suits keeping your job, a masters suits a bigger reset. Browse both in the app.","keepsake":"Best prepared. Still not started.","cta":"Start with online and masters programs in the app."}
Example 5 (service: online programs and masters programs; wants_better):
{"callback":"until they give you a retirement watch","opener":"Good call, kabir. Skip the watch.","step_1":"'One more year' is how a year becomes twenty.","step_2":"Looking isn't leaving. You're only collecting information.","step_3":"Online runs alongside work, a masters is a bigger reset. Save both kinds in the app.","keepsake":"'One more year' isn't a plan.","cta":"Explore online and masters programs in the app."}

NAME CASING
Use the name exactly as given in the inputs (preserve capital letters). Do not force the name to lowercase.

Write copy for choice "${choice}" and service "${inputs.service}" only. Output JSON only.`;
}

function parseReportCard(raw: string): ReportCardCopy | null {
  try {
    const match = raw.trim().match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]) as Partial<ReportCardCopy> & {
      callback?: string;
    };
    if (
      !parsed.opener?.trim() ||
      !parsed.step_1?.trim() ||
      !parsed.step_2?.trim() ||
      !parsed.step_3?.trim() ||
      !parsed.keepsake?.trim() ||
      !parsed.cta?.trim()
    ) {
      return null;
    }
    return {
      opener: parsed.opener.trim(),
      step_1: parsed.step_1.trim(),
      step_2: parsed.step_2.trim(),
      step_3: parsed.step_3.trim(),
      keepsake: parsed.keepsake.trim(),
      cta: parsed.cta.trim(),
    };
  } catch {
    return null;
  }
}

function validateResponses(responses: UserResponses): boolean {
  return Boolean(
    responses.name.trim() &&
      responses.careerStage &&
      responses.bollywoodCharacter.trim() &&
      responses.superpower &&
      responses.weirdCombination &&
      responses.nextBigMove &&
      responses.whatsStoppingYou,
  );
}

async function generateReportCard(
  prompt: string,
  apiKey: string,
): Promise<ReportCardCopy | null> {
  const temperature = 0.85 + Math.random() * 0.1;
  for (const model of GROQ_MODELS) {
    const result = await callGroq(model, prompt, apiKey, {
      temperature,
      topP: 0.95,
      maxTokens: 420,
      timeoutMs: REQUEST_TIMEOUT_MS,
    });
    if (!result) continue;
    const parsed = parseReportCard(result);
    if (parsed) return parsed;
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body: GoodAdviceRequest = await request.json();
    const { responses, badAdvice } = body;
    const choice: AdviceChoice =
      body.choice === "satisfied" ? "satisfied" : "wants_better";
    const apiKey = process.env.GROQ_API_KEY;

    if (!validateResponses(responses)) {
      return NextResponse.json(
        { error: "Please complete all questions" },
        { status: 400 },
      );
    }

    if (!badAdvice?.trim()) {
      return NextResponse.json(
        { error: "Bad advice is required" },
        { status: 400 },
      );
    }

    const inputs = buildQuizPromptInputs(responses);
    const paragraph = stripHighlightMarkers(badAdvice);
    const badMove = badMoveFromParagraph(paragraph);
    let report = fallbackReportCard(
      inputs.personalityId as PassPersonalityId,
      inputs.name,
      choice,
    );
    let source = "fallback";

    if (apiKey) {
      const generated = await generateReportCard(
        buildReportCardPrompt(inputs, paragraph, choice, badMove),
        apiKey,
      );
      if (generated) {
        report = generated;
        source = "groq";
      }
    }

    return NextResponse.json({
      ...report,
      advice: [report.step_1, report.step_2, report.step_3].join(" "),
      aspirationalHeading: report.opener,
      badge: choiceBadgeLabel(choice),
      choice,
      service: inputs.service,
      title: inputs.title,
      personalityId: inputs.personalityId,
      source,
    });
  } catch (error) {
    console.error("Good advice generation error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}
