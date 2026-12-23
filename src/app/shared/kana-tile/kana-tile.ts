import { Component, input } from '@angular/core';
import { Mastery } from '../../api';

/** Kafelek ze znakiem i zapisem romaji; opcjonalnie pokolorowany wg opanowania. */
@Component({
  selector: 'app-kana-tile',
  host: { '[class]': 'mastery()' },
  template: `
    <span class="kana" lang="ja">{{ glyph() }}</span>
    <span class="romaji">{{ romaji() }}</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.4rem 0.25rem;
      border-radius: 0.5rem;
      background: var(--mat-sys-surface-container);
    }
    :host(.LEARNING) {
      background: var(--app-learning-bg);
      color: var(--app-learning);
    }
    :host(.LEARNED) {
      background: var(--app-correct-bg);
      color: var(--app-correct);
    }
    .kana {
      font-size: 1.75rem;
      line-height: 1.3;
      white-space: nowrap;
    }
    .romaji {
      font: var(--mat-sys-body-small);
    }
  `,
})
export class KanaTile {
  readonly glyph = input.required<string>();
  readonly romaji = input.required<string>();
  readonly mastery = input<Mastery>();
}
