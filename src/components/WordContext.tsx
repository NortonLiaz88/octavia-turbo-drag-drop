import { createContext } from 'react';

export default createContext<{
  wordHeight: number;
  text: string;
  wordGap: number;
  wordsOfKnowledge?: string[];
}>({
  wordHeight: 45,
  text: '',
  wordGap: 4,
});
