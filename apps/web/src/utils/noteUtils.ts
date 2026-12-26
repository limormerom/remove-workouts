const NOTE_PATTERN = /\*([^*]*[֐-׿][^*]*)\*/;

export interface TextPiece {
  text: string;
  isNote: boolean;
}

const toPiece = (text: string, index: number): TextPiece => {
  const isNote = index % 2 === 1;
  if (isNote) {
    return { text: text.trim(), isNote };
  }

  return { text, isNote };
};

const WHOLE_NOTE_PATTERN = /^\s*\*([^*]+)\*\s*$/;

export const splitNotes = (line: string): TextPiece[] => {
  const wholeNote = WHOLE_NOTE_PATTERN.exec(line);
  if (wholeNote) {
    return [{ text: wholeNote[1].trim(), isNote: true }];
  }

  return line
    .split(NOTE_PATTERN)
    .map(toPiece)
    .filter((piece) => piece.text !== "");
};
