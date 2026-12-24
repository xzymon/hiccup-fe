import { ExerciseType, KanaCategory, Mastery } from '../api';

export const EXERCISE_LABELS: Record<ExerciseType, string> = {
  ROMAJI_TO_KANA: 'Romaji → znak',
  KANA_TO_ROMAJI: 'Znak → romaji',
  PL_TO_WORD: 'Polski → słowo',
  WORD_TO_ROMAJI: 'Słowo → romaji',
  WORD_TO_ROMAJI_TYPED: 'Słowo → wpisz romaji',
  NAME_TO_ROMAJI_TYPED: 'Postać z anime → wpisz romaji',
};

export const KANA_EXERCISES: ExerciseType[] = ['ROMAJI_TO_KANA', 'KANA_TO_ROMAJI'];
/** Ćwiczenia ze słówek z wyborem opcji (tylko ich dotyczy `wordOptionCount`). */
export const WORD_CHOICE_EXERCISES: ExerciseType[] = ['PL_TO_WORD', 'WORD_TO_ROMAJI'];
export const WORD_EXERCISES: ExerciseType[] = [...WORD_CHOICE_EXERCISES, 'WORD_TO_ROMAJI_TYPED'];
export const CHARACTER_EXERCISES: ExerciseType[] = ['NAME_TO_ROMAJI_TYPED'];

export const CATEGORY_LABELS: Record<KanaCategory, string> = {
  BASIC: 'Podstawowe',
  DAKUTEN: 'Dakuten (゛)',
  HANDAKUTEN: 'Handakuten (゜)',
  YOON: 'Yōon (ゃ ゅ ょ)',
};

export const MASTERY_LABELS: Record<Mastery, string> = {
  NEW: 'nowy',
  LEARNING: 'w trakcie nauki',
  LEARNED: 'opanowany',
};
