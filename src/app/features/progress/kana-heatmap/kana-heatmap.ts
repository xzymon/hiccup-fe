import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { KanaProgress, Mastery, ProgressService } from '../../../api';
import { KanaGrid, KanaGridItem } from '../../../shared/kana-grid/kana-grid';
import { EXERCISE_LABELS, MASTERY_LABELS } from '../../../shared/labels';
import { ResourceStatus } from '../../../shared/resource-status/resource-status';

/** Tabela gojūon pokolorowana wg opanowania. */
@Component({
  selector: 'app-kana-heatmap',
  imports: [KanaGrid, ResourceStatus],
  template: `
    <app-resource-status [resource]="progress" />
    @if (progress.hasValue()) {
      <ul class="legend">
        @for (level of levels(); track level.mastery) {
          <li>
            <span [class]="'swatch ' + level.mastery"></span>{{ level.label }}: {{ level.count }}
          </li>
        }
      </ul>
      <app-kana-grid [items]="items()" />
    }
  `,
  styles: `
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1.25rem;
      margin: 1rem 0 0;
      padding: 0;
      list-style: none;
    }
    .swatch {
      display: inline-block;
      width: 1rem;
      height: 1rem;
      margin-right: 0.4rem;
      border: 1px solid var(--mat-sys-outline);
      border-radius: 0.25rem;
      vertical-align: -0.15rem;
      background: var(--mat-sys-surface-container);
    }
    .LEARNING {
      background: var(--app-learning-bg);
    }
    .LEARNED {
      background: var(--app-correct-bg);
    }
  `,
})
export class KanaHeatmap {
  private readonly api = inject(ProgressService);

  protected readonly progress = rxResource({ stream: () => this.api.getKanaProgress() });
  private readonly entries = computed(() =>
    this.progress.hasValue() ? this.progress.value() : [],
  );
  protected readonly items = computed<KanaGridItem[]>(() =>
    this.entries().map((p) => ({ kana: p.kana, mastery: p.mastery, hint: describe(p) })),
  );
  protected readonly levels = computed(() =>
    Object.values(Mastery).map((mastery) => ({
      mastery,
      label: MASTERY_LABELS[mastery],
      count: this.entries().filter((p) => p.mastery === mastery).length,
    })),
  );
}

function describe(progress: KanaProgress): string {
  const stats = progress.stats
    .filter((s) => s.attempts > 0)
    .map((s) => `${EXERCISE_LABELS[s.exerciseType]}: ${s.correct}/${s.attempts}`);
  return [MASTERY_LABELS[progress.mastery], ...stats].join(', ');
}
