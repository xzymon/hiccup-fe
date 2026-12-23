import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { TextKind } from '../../api';

export type OptionState = 'neutral' | 'correct' | 'wrong';

/** Przycisk odpowiedzi z numerem skrótu klawiszowego. */
@Component({
  selector: 'app-option-button',
  imports: [MatButtonModule],
  // aria-disabled zamiast disabled: wyłączony przycisk z fokusem połyka naciśnięcia klawiszy.
  template: `
    <button
      matButton="outlined"
      type="button"
      [class]="state()"
      [attr.aria-disabled]="locked()"
      (click)="locked() || chosen.emit()"
    >
      <span class="shortcut" aria-hidden="true">{{ shortcut() }}</span>
      <span
        class="label"
        [class.kana]="kind() === 'KANA'"
        [attr.lang]="kind() === 'KANA' ? 'ja' : null"
        >{{ label() }}</span
      >
      @if (state() === 'correct') {
        <span class="mark" role="img" aria-label="poprawna">✔</span>
      } @else if (state() === 'wrong') {
        <span class="mark" role="img" aria-label="błędna">✘</span>
      }
    </button>
  `,
  styles: `
    button {
      width: 100%;
      height: auto;
      min-height: 4.5rem;
      border-radius: 0.75rem;
      color: var(--mat-sys-on-surface);
    }
    button[aria-disabled='true'] {
      cursor: default;
    }
    .correct {
      background: var(--app-correct-bg);
      border-color: var(--app-correct);
      color: var(--app-correct);
    }
    .wrong {
      background: var(--app-wrong-bg);
      border-color: var(--app-wrong);
      color: var(--app-wrong);
    }
    .shortcut {
      margin-right: 0.75rem;
      opacity: 0.7;
    }
    .label {
      font-size: 1.25rem;
    }
    .label.kana {
      font-size: 2rem;
      line-height: 1.4;
    }
    .mark {
      margin-left: 0.75rem;
    }
  `,
})
export class OptionButton {
  readonly label = input.required<string>();
  readonly kind = input.required<TextKind>();
  readonly shortcut = input.required<number>();
  readonly state = input<OptionState>('neutral');
  readonly locked = input(false);
  readonly chosen = output<void>();
}
