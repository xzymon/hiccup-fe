import {
  afterRenderEffect,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { CharacterImage } from '../../../shared/character-image/character-image';
import { OptionButton, OptionState } from '../../../shared/option-button/option-button';
import { Answer, QuizSessionStore } from '../quiz-session.store';

@Component({
  selector: 'app-quiz-player',
  imports: [
    CharacterImage,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    OptionButton,
  ],
  templateUrl: './quiz-player.html',
  styleUrl: './quiz-player.scss',
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class QuizPlayer {
  readonly sessionId = input.required({ transform: numberAttribute });

  protected readonly store = inject(QuizSessionStore);
  private readonly router = inject(Router);

  protected readonly loadFailed = signal(false);
  protected readonly progress = computed(
    () => (100 * this.store.answeredCount()) / (this.store.total() || 1),
  );
  private readonly questionId = computed(() => this.store.question()?.id);
  /** Wpisywana odpowiedź (pytania `TEXT`); czyszczona przy każdym nowym pytaniu. */
  protected readonly text = linkedSignal({ source: this.questionId, computation: () => '' });
  private readonly textInput = viewChild<ElementRef<HTMLInputElement>>('textInput');

  constructor() {
    effect(() => {
      const id = this.sessionId();
      untracked(() => void this.load(id));
    });
    // Czas odpowiedzi liczymy od chwili, gdy pytanie jest już na ekranie.
    afterRenderEffect(() => {
      if (this.questionId() !== undefined) this.store.markShown();
    });
    // Nowe pytanie z wpisywaniem: od razu można pisać.
    afterRenderEffect(() => {
      if (this.questionId() !== undefined) this.textInput()?.nativeElement.focus();
    });
  }

  protected async load(id: number): Promise<void> {
    this.loadFailed.set(false);
    try {
      await this.store.load(id);
      if (this.store.completed()) await this.finish(true);
    } catch {
      this.loadFailed.set(true); // komunikat pokazuje errorInterceptor
    }
  }

  protected optionState(optionId: number): OptionState {
    const result = this.store.result();
    if (result?.correctOptionId === optionId) return 'correct';
    return result?.chosenOptionId === optionId ? 'wrong' : 'neutral';
  }

  /** Pustego pola nie wysyłamy, bo liczyłoby się jako błąd; do pominięcia służy "Nie wiem". */
  protected submitText(event: Event): void {
    event.preventDefault();
    const text = this.text().trim();
    if (text) void this.answer({ text });
  }

  protected async answer(answer?: Answer): Promise<void> {
    try {
      await this.store.answer(answer);
      // Po 409 sesja mogła okazać się zamknięta.
      if (this.store.session()?.finishedAt) await this.finish(true);
    } catch {
      // Komunikat pokazuje errorInterceptor; pytanie zostaje bez odpowiedzi i można ponowić.
    }
  }

  protected async next(): Promise<void> {
    if (this.store.completed()) await this.finish();
    else this.store.next();
  }

  protected async finish(replaceUrl = false): Promise<void> {
    try {
      await this.store.finish();
      await this.router.navigate(['/quiz', this.sessionId(), 'summary'], { replaceUrl });
    } catch {
      // Komunikat pokazuje errorInterceptor.
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    // isComposing: Enter zatwierdza wtedy tekst w japońskiej klawiaturze (IME).
    if (event.isComposing || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const question = this.store.question();
    if (!question) return;

    if (/^[1-4]$/.test(event.key)) {
      const option = question.options[Number(event.key) - 1];
      if (option) void this.answer({ optionId: option.id });
    } else if ((event.key === 'Enter' || event.key === ' ') && this.store.result()) {
      // Nie przejmujemy klawisza, gdy fokus jest na kontrolce spoza pytania (np. w nawigacji).
      const control = (event.target as Element | null)?.closest?.('a, button');
      if (control && !control.closest('.question')) return;
      event.preventDefault();
      if (!this.store.busy()) void this.next();
    }
  }
}
