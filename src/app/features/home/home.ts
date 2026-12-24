import { DatePipe, PercentPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { Router, RouterLink } from '@angular/router';
import { ProgressService, ProgressSummary, QuizService } from '../../api';
import { CHARACTER_EXERCISES, KANA_EXERCISES, WORD_EXERCISES } from '../../shared/labels';
import { ResourceStatus } from '../../shared/resource-status/resource-status';
import { QuizSessionStore } from '../quiz/quiz-session.store';

@Component({
  selector: 'app-home',
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatListModule,
    PercentPipe,
    ResourceStatus,
    RouterLink,
  ],
  templateUrl: './home.html',
  styles: `
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
      gap: 0.75rem;
      margin-top: 1.5rem;
    }
    .value {
      font: var(--mat-sys-headline-medium);
    }
  `,
})
export class Home {
  private readonly progress = inject(ProgressService);
  private readonly quiz = inject(QuizService);
  private readonly store = inject(QuizSessionStore);
  private readonly router = inject(Router);

  protected readonly summary = rxResource({ stream: () => this.progress.getProgressSummary() });
  protected readonly sessions = rxResource({ stream: () => this.quiz.listSessions(0, 5) });
  protected readonly starting = signal(false);

  /** Szybki start: backend sam wybiera najpierw zaległe powtórki, potem słabe i nowe elementy. */
  protected async practice(summary: ProgressSummary): Promise<void> {
    this.starting.set(true);
    try {
      const exerciseTypes = [
        ...KANA_EXERCISES,
        ...(summary.wordsUnlocked > 0 ? WORD_EXERCISES : []),
        ...(summary.charactersUnlocked > 0 ? CHARACTER_EXERCISES : []),
      ];
      const id = await this.store.start({ exerciseTypes });
      await this.router.navigate(['/quiz', id]);
    } catch {
      // Komunikat pokazuje errorInterceptor.
    } finally {
      this.starting.set(false);
    }
  }
}
