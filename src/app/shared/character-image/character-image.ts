import { Component, computed, input, linkedSignal } from '@angular/core';

/** Obrazek postaci z serwera obrazków (`hiccup-images`); bez pliku nic albo napis zastępczy. */
@Component({
  selector: 'app-character-image',
  template: `
    @if (src() && !failed()) {
      <!-- Na niskim ekranie obrazek może wypaść poza widok, więc po wczytaniu przewijamy do niego. -->
      <img
        #image
        [src]="src()"
        [alt]="name()"
        (load)="image.scrollIntoView({ block: 'nearest' })"
        (error)="failed.set(true)"
      />
    } @else if (placeholder()) {
      <p class="muted">Brak obrazka</p>
    }
  `,
  styles: `
    :host {
      display: block;
      text-align: center;
    }
    img {
      max-width: 100%;
      max-height: min(20rem, 50vh);
      border-radius: 0.75rem;
    }
  `,
})
export class CharacterImage {
  /** `imagePath` z API; brak = postać bez obrazka. */
  readonly path = input<string>();
  readonly name = input.required<string>();
  /** Czy zamiast brakującego obrazka pokazać napis. */
  readonly placeholder = input(false);

  // Ten sam origin; w dev przez proxy.conf.json.
  protected readonly src = computed(() => (this.path() ? `/images/${this.path()}` : null));
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });
}
