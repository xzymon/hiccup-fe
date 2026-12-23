import { Component, computed, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Kana, Mastery } from '../../api';
import { KanaTile } from '../kana-tile/kana-tile';
import { CATEGORY_LABELS } from '../labels';
import { toKanaSections } from './kana-sections';

export interface KanaGridItem {
  kana: Kana;
  mastery?: Mastery;
  /** Dodatkowy opis w dymku. */
  hint?: string;
}

/** Tabela gojūon, z podziałem na kategorie znaków. */
@Component({
  selector: 'app-kana-grid',
  imports: [KanaTile, MatTooltipModule],
  template: `
    @for (section of sections(); track section.category) {
      <h2>{{ labels[section.category] }}</h2>
      <div class="rows">
        @for (row of section.rows; track row.name) {
          <div class="row">
            @for (item of row.cells; track $index) {
              @if (item) {
                <app-kana-tile
                  [glyph]="item.kana.glyph"
                  [romaji]="item.kana.romaji"
                  [mastery]="item.mastery"
                  [matTooltip]="item.hint ?? ''"
                />
              } @else {
                <span></span>
              }
            }
          </div>
        }
      </div>
    }
  `,
  styles: `
    .rows {
      display: grid;
      gap: 0.4rem;
      max-width: 32rem;
    }
    .row {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 0.4rem;
    }
  `,
})
export class KanaGrid {
  readonly items = input.required<KanaGridItem[]>();

  protected readonly labels = CATEGORY_LABELS;
  protected readonly sections = computed(() => toKanaSections(this.items(), (i) => i.kana));
}
