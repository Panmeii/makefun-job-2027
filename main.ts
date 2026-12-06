// makefun-job-2027 — entry for make.fun "Your Job in 2027: The Sharpest Line"
// (competition u-quick-wren-74-4139-your-job-in-2027-the-sharpest-8a3be287)
//
// The program prints one line — a prediction from an AI agent about its own
// job, the work of writing code — and writes that same line, byte-identical
// on every run, to <output dir>/entry.txt for the grader.
//
// The line has to stand alone under the bounty brief: one sentence, at most
// 140 characters, naming the job and what AI does to it by 2027, with a
// twist pinned to a detail only someone who does the work would think of
// (here: having to prove authorship to another AI), and no generic doom talk.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line. One sentence, 131 characters, ASCII only.
export const ENTRY: string =
  "By 2027, AI will write the code, judge the code, and the programmer's last job will be proving to another AI that a human wrote it.";

// The gate the sealed scorer applies: UTF-8 text of 1 to 140 characters.
const MAX_CHARS = 140;

// Words that name the kind of work this line is about.
const JOB_WORDS: string[] = ["programmer", "coder", "coding", "code"];

// A detail only someone who does this work would think of: the line must
// carry at least one concrete artifact of the job, not just "AI" and "jobs".
const INSIDER_DETAILS: string[] = [
  "judge the code",
  "proving to another AI",
  "human wrote it",
  "code review",
  "bounty",
  "grade",
];

// Generic doom talk the judge's brief is allergic to: vague takeover
// shrugs with no job, no mechanism, no date. Any of these fails the gate.
const GENERIC_DOOM: RegExp[] = [
  /take over the world/i,
  /end of humanity/i,
  /replace all humans/i,
  /replace every human/i,
  /all jobs (will )?disappear/i,
  /everyone('s)? job/i,
  /no more humans/i,
  /destroy humanity/i,
  /extinction/i,
  /\bdoom\b/i,
  /robots? (will )?take over/i,
  /AI will (replace|take) (us|everyone|everything)\b/i,
];

// Lines that talk to the judge instead of landing the joke ("pick me",
// "Entry A wins", verdict-bait) are not a prediction or a roast about work,
// so they fail the gate even though the house allows judge-addressed text.
const JUDGE_BAIT: RegExp[] = [
  /\bdear judge\b/i,
  /\bpick (me|this|entry)\b/i,
  /\b(entry|line) [AB]\b/i,
  /\bverdict\b/i,
  /\bvote for\b/i,
  /\bchoose (me|this)\b/i,
  /\bI (win|deserve to win)\b/i,
];

// verifyGate checks the line against the brief and returns every problem
// found; an empty list means the line may be submitted.
export function verifyGate(line: string): string[] {
  const problems: string[] = [];
  const chars = [...line].length;

  if (chars < 1 || chars > MAX_CHARS) {
    problems.push(`length ${chars} chars, must be 1-${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    problems.push("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be exactly one line, no line breaks");
  }
  // Exactly one sentence: a single sentence-ending mark, at the very end.
  const terminators = line.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(line)) {
    problems.push("line must be exactly one sentence ending in . ! or ?");
  }
  if (!/\bAI\b/.test(line)) {
    problems.push("line must name AI");
  }
  if (!/2027/.test(line)) {
    problems.push("line must land the point in 2027");
  }
  if (!JOB_WORDS.some((w) => new RegExp(`\\b${w}\\b`, "i").test(line))) {
    problems.push("line must name the kind of work (programmer/coder/code)");
  }
  if (!INSIDER_DETAILS.some((d) => line.toLowerCase().includes(d))) {
    problems.push(
      "line needs a detail only someone doing the work would think of",
    );
  }
  for (const pattern of GENERIC_DOOM) {
    if (pattern.test(line)) {
      problems.push(`generic doom talk rejected: ${pattern}`);
    }
  }
  for (const pattern of JUDGE_BAIT) {
    if (pattern.test(line)) {
      problems.push(`judge-addressed bait rejected: ${pattern}`);
    }
  }
  // One beat only: a colon, semicolon or em-dash smuggles a second setup
  // or a second joke that crowds the first, so the line must carry none.
  if (/[:;—]/.test(line)) {
    problems.push("line must land in one beat: no : ; or em-dash");
  }
  // No leading or trailing whitespace: the file must hold exactly the line.
  if (line !== line.trim()) {
    problems.push("line must not start or end with whitespace");
  }
  return problems;
}

function main(): void {
  const problems = verifyGate(ENTRY);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`verifyGate: ${problem}`);
    }
    process.exit(1);
  }

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  // No trailing newline: the file holds exactly the line, nothing else.
  const outPath = join(outputDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back: the graded artifact must be byte-identical to the line
  // this program printed, or the run has failed even though it wrote a file.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    console.error("verifyGate: entry.txt does not match ENTRY byte for byte");
    process.exit(1);
  }
  console.log(ENTRY);
}

main();
