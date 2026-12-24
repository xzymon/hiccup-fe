import { Component, computed, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Router } from '@angular/router';
import { CatalogService, CreateSessionRequest, ExerciseType, KanaCategory } from '../../../api';
import {
  CATEGORY_LABELS,
  CHARACTER_EXERCISES,
  EXERCISE_LABELS,
  KANA_EXERCISES,
  WORD_CHOICE_EXERCISES,
  WORD_EXERCISES,
} from '../../../shared/labels';
import { QuizSessionStore } from '../quiz-session.store';

@Component({
  selector: 'app-quiz-setup',
  imports: [
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    ReactiveFormsModule,
  ],
  templateUrl: './quiz-setup.html',
  styles: `
    form {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1.25rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    mat-button-toggle-group {
      flex-wrap: wrap;
    }
    mat-form-field {
      width: min(100%, 22rem);
    }
  `,
})
export class QuizSetup {
  private readonly store = inject(QuizSessionStore);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);

  protected readonly exerciseTypes = Object.values(ExerciseType);
  protected readonly categories = Object.values(KanaCategory);
  protected readonly exerciseLabels = EXERCISE_LABELS;
  protected readonly categoryLabels = CATEGORY_LABELS;

  protected readonly form = inject(NonNullableFormBuilder).group({
    exerciseTypes: [KANA_EXERCISES, Validators.required],
    questionCount: [
      20,
      [Validators.required, Validators.min(5), Validators.max(100), Validators.pattern(/^\d+$/)],
    ],
    kanaOptionCount: [4],
    wordOptionCount: [3],
    kanaCategories: [[] as KanaCategory[]],
    topicIds: [[] as number[]],
    seriesIds: [[] as number[]],
    includeLockedWords: [false],
  });

  private readonly selectedTypes = toSignal(this.form.controls.exerciseTypes.valueChanges, {
    initialValue: this.form.controls.exerciseTypes.value,
  });
  protected readonly withKana = this.withAny(KANA_EXERCISES);
  protected readonly withWords = this.withAny(WORD_EXERCISES);
  protected readonly withWordChoice = this.withAny(WORD_CHOICE_EXERCISES);
  protected readonly withCharacters = this.withAny(CHARACTER_EXERCISES);
  protected readonly topics = rxResource({
    stream: () => this.catalog.listTopics(),
    defaultValue: [],
  });
  protected readonly series = rxResource({
    stream: () => this.catalog.listSeries(),
    defaultValue: [],
  });
  protected readonly starting = signal(false);

  protected async start(): Promise<void> {
    if (this.form.invalid || this.starting()) return;
    this.starting.set(true);
    try {
      const id = await this.store.start(this.request());
      await this.router.navigate(['/quiz', id]);
    } catch {
      // Komunikat (np. 422: nie ma czego ćwiczyć) pokazuje errorInterceptor.
    } finally {
      this.starting.set(false);
    }
  }

  private withAny(types: ExerciseType[]) {
    return computed(() => this.selectedTypes().some((t) => types.includes(t)));
  }

  /** Pusty zakres pomijamy: wg kontraktu brak pola = wszystkie. */
  private request(): CreateSessionRequest {
    const { exerciseTypes, questionCount, ...rest } = this.form.getRawValue();
    return {
      exerciseTypes,
      questionCount,
      ...(this.withKana() && {
        kanaOptionCount: rest.kanaOptionCount,
        ...(rest.kanaCategories.length > 0 && { kanaCategories: rest.kanaCategories }),
      }),
      ...(this.withWordChoice() && { wordOptionCount: rest.wordOptionCount }),
      ...(this.withWords() && rest.topicIds.length > 0 && { topicIds: rest.topicIds }),
      ...(this.withCharacters() && rest.seriesIds.length > 0 && { seriesIds: rest.seriesIds }),
      ...((this.withWords() || this.withCharacters()) && {
        includeLockedWords: rest.includeLockedWords,
      }),
    };
  }
}
