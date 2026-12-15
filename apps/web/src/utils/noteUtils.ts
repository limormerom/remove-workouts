// A note is text between asterisks that contains Hebrew, e.g. "*כבד*".
// Asterisks without Hebrew (such as the tempo "*3*1*3") are left as they are.
const NOTE_PATTERN = /\*([^*]*[֐-׿][^*]*)\*/;

export interface TextPiece {
  text: string;
  isNote: boolean;
}

const toPiece = (text: string, index: number): TextPiece => {
  // split() with a capture group puts every note at an odd index.
  const isNote = index % 2 === 1;
  if (isNote) {
    return { text: text.trim(), isNote };
  }

  return { text, isNote };
};

export const splitNotes = (line: string): TextPiece[] =>
  line
    .split(NOTE_PATTERN)
    .map(toPiece)
    .filter((piece) => piece.text !== "");
