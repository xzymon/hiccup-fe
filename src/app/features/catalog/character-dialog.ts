import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Character } from '../../api';
import { CharacterImage } from '../../shared/character-image/character-image';

export interface CharacterDialogData {
  character: Character;
  series?: string;
}

/** Szczegóły postaci z katalogu, z obrazkiem. */
@Component({
  selector: 'app-character-dialog',
  imports: [CharacterImage, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title class="kana" lang="ja">{{ character.kana }}</h2>
    <mat-dialog-content>
      <app-character-image
        [path]="character.imagePath"
        [name]="character.romaji"
        [placeholder]="true"
      />
      <p>
        <strong>{{ character.romaji }}</strong>
        @if (character.romajiKunrei !== character.romaji) {
          <span class="muted">
            (Kunrei: <em>{{ character.romajiKunrei }}</em>)</span
          >
        }
        @if (data.series) {
          <br />Seria: {{ data.series }}
        }
      </p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>Zamknij</button>
    </mat-dialog-actions>
  `,
})
export class CharacterDialog {
  protected readonly data = inject<CharacterDialogData>(MAT_DIALOG_DATA);
  protected readonly character = this.data.character;
}
