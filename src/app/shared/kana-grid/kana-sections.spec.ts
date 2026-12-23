import { Kana } from '../../api';
import { toKanaSections } from './kana-sections';

const kana = (sortOrder: number, romaji: string, extra: Partial<Kana>): Kana => ({
  id: sortOrder,
  sortOrder,
  romaji,
  romajiKunrei: romaji,
  glyph: romaji,
  script: 'HIRAGANA',
  category: 'BASIC',
  gojuonRow: 'ya',
  ...extra,
});

describe('toKanaSections', () => {
  it('zostawia luki w rzędach i dokleja znaki bez kolumny', () => {
    const items = [
      kana(4, 'kya', { category: 'YOON', gojuonRow: 'kya' }),
      kana(3, 'n', { gojuonRow: 'n' }),
      kana(2, 'yu', { gojuonCol: 'u' }),
      kana(1, 'ya', { gojuonCol: 'a' }),
    ];
    const sections = toKanaSections(items, (k) => k);
    expect(sections.map((s) => s.category)).toEqual(['BASIC', 'YOON']);
    expect(sections[0].rows.map((r) => r.cells.map((c) => c?.romaji ?? null))).toEqual([
      ['ya', null, 'yu', null, null],
      ['n'],
    ]);
  });
});
