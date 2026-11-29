const hasBatchim = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 > 0;
};

export const eulReul = (word: string) => (hasBatchim(word) ? "을" : "를");
