import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { CatalogService, Character } from '../../api';
import { KanaGrid } from '../../shared/kana-grid/kana-grid';
import { ResourceStatus } from '../../shared/resource-status/resource-status';
import { CharacterDialog, CharacterDialogData } from './character-dialog';

@Component({
  selector: 'app-catalog',
  imports: [
    KanaGrid,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    MatTabsModule,
    ResourceStatus,
  ],
  template: `
    <h1>Katalog</h1>
    <mat-tab-group>
      <mat-tab label="Znaki">
        <app-resource-status [resource]="kana" />
        <app-kana-grid [items]="kanaItems()" />
      </mat-tab>
      <mat-tab label="Słówka">
        <ng-template matTabContent>
          <mat-form-field>
            <mat-label>Temat</mat-label>
            <mat-select [value]="topicId()" (valueChange)="topicId.set($event)">
              <mat-option [value]="undefined">wszystkie</mat-option>
              @for (topic of topics.hasValue() ? topics.value() : []; track topic.id) {
                <mat-option [value]="topic.id">{{ topic.name }} ({{ topic.wordCount }})</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <app-resource-status [resource]="words" />
          <div class="table-scroll">
            <table mat-table [dataSource]="words.hasValue() ? words.value() : []">
              <ng-container matColumnDef="kana">
                <th mat-header-cell *matHeaderCellDef>Słowo</th>
                <td mat-cell *matCellDef="let w" class="kana" lang="ja">{{ w.kana }}</td>
              </ng-container>
              <ng-container matColumnDef="romaji">
                <th mat-header-cell *matHeaderCellDef>Romaji</th>
                <td mat-cell *matCellDef="let w">{{ w.romaji }}</td>
              </ng-container>
              <ng-container matColumnDef="translations">
                <th mat-header-cell *matHeaderCellDef>Znaczenie</th>
                <td mat-cell *matCellDef="let w">{{ w.translations.join(', ') }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columns"></tr>
              <tr mat-row *matRowDef="let row; columns: columns"></tr>
            </table>
          </div>
        </ng-template>
      </mat-tab>
      <mat-tab label="Postacie">
        <ng-template matTabContent>
          <mat-form-field>
            <mat-label>Seria</mat-label>
            <mat-select [value]="seriesId()" (valueChange)="seriesId.set($event)">
              <mat-option [value]="undefined">wszystkie</mat-option>
              @for (item of series.hasValue() ? series.value() : []; track item.id) {
                <mat-option [value]="item.id"
                  >{{ item.name }} ({{ item.characterCount }})</mat-option
                >
              }
            </mat-select>
          </mat-form-field>
          <app-resource-status [resource]="characters" />
          <div class="table-scroll">
            <table mat-table [dataSource]="characters.hasValue() ? characters.value() : []">
              <ng-container matColumnDef="kana">
                <th mat-header-cell *matHeaderCellDef>Nazwisko i imię</th>
                <td mat-cell *matCellDef="let c" class="kana" lang="ja">{{ c.kana }}</td>
              </ng-container>
              <ng-container matColumnDef="romaji">
                <th mat-header-cell *matHeaderCellDef>Romaji</th>
                <td mat-cell *matCellDef="let c">{{ c.romaji }}</td>
              </ng-container>
              <ng-container matColumnDef="series">
                <th mat-header-cell *matHeaderCellDef>Seria</th>
                <td mat-cell *matCellDef="let c">{{ seriesNames().get(c.seriesId) }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="characterColumns"></tr>
              <tr
                mat-row
                *matRowDef="let row; columns: characterColumns"
                class="clickable"
                tabindex="0"
                aria-haspopup="dialog"
                (click)="showCharacter(row)"
                (keydown.enter)="showCharacter(row)"
              ></tr>
            </table>
          </div>
        </ng-template>
      </mat-tab>
    </mat-tab-group>
  `,
  styles: `
    mat-form-field {
      margin-top: 1rem;
    }
    td.kana {
      font-size: 1.35rem;
    }
    .clickable {
      cursor: pointer;
    }
    .clickable:hover,
    .clickable:focus-visible {
      background: var(--mat-sys-surface-container-high);
    }
  `,
})
export class Catalog {
  private readonly catalog = inject(CatalogService);
  private readonly dialog = inject(MatDialog);

  protected readonly columns = ['kana', 'romaji', 'translations'];
  protected readonly topicId = signal<number | undefined>(undefined);
  protected readonly kana = rxResource({ stream: () => this.catalog.listKana() });
  protected readonly kanaItems = computed(() =>
    this.kana.hasValue() ? this.kana.value().map((kana) => ({ kana })) : [],
  );
  protected readonly topics = rxResource({ stream: () => this.catalog.listTopics() });
  protected readonly words = rxResource({
    params: () => ({ topicId: this.topicId() }),
    stream: ({ params }) => this.catalog.listWords(params.topicId),
  });

  protected readonly characterColumns = ['kana', 'romaji', 'series'];
  protected readonly seriesId = signal<number | undefined>(undefined);
  protected readonly series = rxResource({ stream: () => this.catalog.listSeries() });
  protected readonly seriesNames = computed(
    () => new Map(this.series.hasValue() ? this.series.value().map((s) => [s.id, s.name]) : []),
  );
  protected readonly characters = rxResource({
    params: () => ({ seriesId: this.seriesId() }),
    stream: ({ params }) => this.catalog.listCharacters(params.seriesId),
  });

  protected showCharacter(character: Character): void {
    this.dialog.open<CharacterDialog, CharacterDialogData>(CharacterDialog, {
      data: { character, series: this.seriesNames().get(character.seriesId) },
    });
  }
}
