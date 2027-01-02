/** `*word*` marks a highlighted word. Returns the word without the marks */
export const plainText = (word: string) => word.replace(/^\*(.+)\*$/, '$1');
