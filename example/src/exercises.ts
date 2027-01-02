export type Exercise = {
  tab: string;
  question: string;
  target: string[];
  words: string[];
  rtl?: boolean;
};

export const exercises: Exercise[] = [
  {
    tab: 'Português',
    question: 'Como se diz “I drink coffee every morning”?',
    target: ['Eu', 'tomo', 'café', 'toda', 'manhã'],
    words: ['manhã', 'tomo', 'noite', 'Eu', 'toda', 'chá', 'café'],
  },
  {
    tab: 'Python',
    question: 'Encha três xícaras, uma de cada vez',
    target: ['for', 'xícara', 'in', 'range(3)', ':', 'encher(xícara)'],
    words: [
      'range(3)',
      'while',
      ':',
      'encher(xícara)',
      'for',
      '=',
      'in',
      'xícara',
    ],
  },
  {
    tab: 'Árabe',
    question: 'Agora da direita para a esquerda: “Eu tomo café toda manhã”',
    target: ['أنا', 'أشرب', 'القهوة', 'كل', 'صباح'],
    words: ['القهوة', 'كل', 'أنا', 'الشاي', 'صباح', 'أشرب'],
    rtl: true,
  },
];
