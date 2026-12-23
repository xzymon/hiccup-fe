import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, inject, input, numberAttribute } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../../api';
import { EXERCISE_LABELS } from '../../../shared/labels';
import { ResourceStatus } from '../../../shared/resource-status/resource-status';

@Component({
  selector: 'app-quiz-summary',
  imports: [DecimalPipe, MatButtonModule, MatTableModule, PercentPipe, ResourceStatus, RouterLink],
  template: `
    <h1>Podsumowanie</h1>
    <app-resource-status [resource]="summary" />
    @if (summary.hasValue()) {
      @let s = summary.value();
      <p class="score">
        <strong>{{ s.correctCount }} / {{ s.answeredCount }}</strong>
        @if (s.accuracy !== undefined) {
          ({{ s.accuracy | percent }})
        }
      </p>
      <p class="muted">
        Odpowiedzi: {{ s.answeredCount }} z {{ s.questionCount }} pytań.
        @if (s.avgResponseMs !== undefined) {
          Średni czas: {{ s.avgResponseMs / 1000 | number: '1.1-1' }} s.
        }
      </p>

      @if (s.mistakes.length > 0) {
        <h2>Pomyłki</h2>
        <div class="table-scroll">
          <table mat-table [dataSource]="s.mistakes">
            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef>Ćwiczenie</th>
              <td mat-cell *matCellDef="let m">{{ labels[m.exerciseType] }}</td>
            </ng-container>
            <ng-container matColumnDef="prompt">
              <th mat-header-cell *matHeaderCellDef>Pytanie</th>
              <td mat-cell *matCellDef="let m" class="kana">{{ m.prompt }}</td>
            </ng-container>
            <ng-container matColumnDef="chosen">
              <th mat-header-cell *matHeaderCellDef>Twoja odpowiedź</th>
              <td mat-cell *matCellDef="let m" class="kana">{{ m.chosenLabel ?? 'pominięte' }}</td>
            </ng-container>
            <ng-container matColumnDef="correct">
              <th mat-header-cell *matHeaderCellDef>Poprawna</th>
              <td mat-cell *matCellDef="let m" class="kana">
                <strong>{{ m.correctLabel }}</strong>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
        </div>
      } @else if (s.answeredCount > 0) {
        <p>Bez pomyłek!</p>
      }

      <p class="actions">
        @if (!s.finishedAt) {
          <a matButton="filled" [routerLink]="['/quiz', s.sessionId]">Wróć do sesji</a>
        }
        <a [matButton]="s.finishedAt ? 'filled' : 'text'" routerLink="/quiz/new">Nowa sesja</a>
        <a matButton routerLink="/">Pulpit</a>
      </p>
    }
  `,
  styles: `
    .score {
      font: var(--mat-sys-headline-large);
      margin: 0;
    }
    td.kana {
      font-size: 1.15rem;
    }
    .actions {
      margin-top: 1.5rem;
    }
  `,
})
export class QuizSummary {
  readonly sessionId = input.required({ transform: numberAttribute });

  private readonly quiz = inject(QuizService);
  protected readonly labels: Record<string, string> = EXERCISE_LABELS;
  protected readonly columns = ['type', 'prompt', 'chosen', 'correct'];
  protected readonly summary = rxResource({
    params: () => this.sessionId(),
    stream: ({ params }) => this.quiz.getSessionSummary(params),
  });
}
