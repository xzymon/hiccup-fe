import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatTableModule } from '@angular/material/table';
import { ProgressService } from '../../../api';
import { EXERCISE_LABELS } from '../../../shared/labels';
import { ResourceStatus } from '../../../shared/resource-status/resource-status';

@Component({
  selector: 'app-confusions',
  imports: [DatePipe, MatTableModule, ResourceStatus],
  template: `
    <app-resource-status [resource]="confusions" />
    @if (confusions.hasValue()) {
      @if (confusions.value().length === 0) {
        <p>Brak pomyłek do pokazania.</p>
      } @else {
        <div class="table-scroll">
          <table mat-table [dataSource]="confusions.value()">
            <ng-container matColumnDef="pair">
              <th mat-header-cell *matHeaderCellDef>Mylisz</th>
              <td mat-cell *matCellDef="let c">
                <span class="kana">{{ c.expected }}</span> z
                <span class="kana">{{ c.chosen }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="prompt">
              <th mat-header-cell *matHeaderCellDef>Pytanie</th>
              <td mat-cell *matCellDef="let c">
                <span class="kana">{{ c.prompt }}</span>
                <span class="muted"> ({{ labels[c.exerciseType] }})</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="count">
              <th mat-header-cell *matHeaderCellDef>Ile razy</th>
              <td mat-cell *matCellDef="let c">{{ c.count }}×</td>
            </ng-container>
            <ng-container matColumnDef="lastAt">
              <th mat-header-cell *matHeaderCellDef>Ostatnio</th>
              <td mat-cell *matCellDef="let c">{{ c.lastAt | date: 'd MMM y' }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
        </div>
      }
    }
  `,
  styles: `
    td .kana {
      font-size: 1.35rem;
    }
  `,
})
export class Confusions {
  private readonly api = inject(ProgressService);

  protected readonly labels: Record<string, string> = EXERCISE_LABELS;
  protected readonly columns = ['pair', 'prompt', 'count', 'lastAt'];
  protected readonly confusions = rxResource({ stream: () => this.api.getConfusions() });
}
