import { Component, input, ResourceRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';

/** Wskaźnik ładowania albo błąd z ponowieniem; nic, gdy dane są gotowe. */
@Component({
  selector: 'app-resource-status',
  imports: [MatButtonModule, MatProgressBarModule],
  template: `
    @if (resource().isLoading()) {
      <mat-progress-bar mode="indeterminate" aria-label="Ładowanie" />
    } @else if (resource().error()) {
      <p>
        Nie udało się pobrać danych.
        <button matButton type="button" (click)="resource().reload()">Spróbuj ponownie</button>
      </p>
    }
  `,
})
export class ResourceStatus {
  readonly resource =
    input.required<Pick<ResourceRef<unknown>, 'isLoading' | 'error' | 'reload'>>();
}
