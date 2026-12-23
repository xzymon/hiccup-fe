import { Component } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Confusions } from './confusions/confusions';
import { KanaHeatmap } from './kana-heatmap/kana-heatmap';

@Component({
  selector: 'app-progress',
  imports: [Confusions, KanaHeatmap, MatTabsModule],
  template: `
    <h1>Postępy</h1>
    <mat-tab-group>
      <mat-tab label="Mapa znaków"><app-kana-heatmap /></mat-tab>
      <mat-tab label="Pomyłki">
        <ng-template matTabContent><app-confusions /></ng-template>
      </mat-tab>
    </mat-tab-group>
  `,
})
export class Progress {}
