// Sequences (goal-based content paths) live in the "Sequence" table, each with
// an ordered list of templates in "SequenceTemplate". Read them on the server
// with lib/content.ts. Sequence ids match the keys of SEQUENCE_QUESTION_MAP in
// lib/brandProfile.ts so suggestions stay tied to the right questions.

export interface Sequence {
  id: string;
  title: string;
  goal: string;
  description: string;
}
