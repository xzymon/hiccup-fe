import { Kana, KanaCategory } from '../../api';

export interface KanaRow<T> {
  name: string;
  /** Komórki w kolejności kolumn; `null` = luka w tabeli (np. brak "yi"). */
  cells: (T | null)[];
}

export interface KanaSection<T> {
  category: KanaCategory;
  rows: KanaRow<T>[];
}

const CATEGORIES: KanaCategory[] = ['BASIC', 'DAKUTEN', 'HANDAKUTEN', 'YOON'];
const VOWELS = ['a', 'i', 'u', 'e', 'o'];

/** Układa znaki w tabele gojūon: sekcja na kategorię, wiersz na rząd, kolumna na samogłoskę. */
export function toKanaSections<T>(items: T[], kanaOf: (item: T) => Kana): KanaSection<T>[] {
  const sorted = [...items].sort((a, b) => kanaOf(a).sortOrder - kanaOf(b).sortOrder);
  return CATEGORIES.map((category) => {
    const rows = new Map<string, KanaRow<T>>();
    for (const item of sorted) {
      const kana = kanaOf(item);
      if (kana.category !== category) continue;
      let row = rows.get(kana.gojuonRow);
      if (!row) {
        row = { name: kana.gojuonRow, cells: kana.gojuonCol ? VOWELS.map(() => null) : [] };
        rows.set(kana.gojuonRow, row);
      }
      const column = kana.gojuonCol ? VOWELS.indexOf(kana.gojuonCol) : -1;
      if (column >= 0) row.cells[column] = item;
      else row.cells.push(item); // ん i yōon nie mają kolumny
    }
    return { category, rows: [...rows.values()] };
  }).filter((section) => section.rows.length > 0);
}
