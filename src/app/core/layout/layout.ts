import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout',
  imports: [MatButtonModule, MatToolbarModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <mat-toolbar>
      <a class="brand" routerLink="/">Hiccup <span class="kana" lang="ja">ひ</span></a>
      <nav aria-label="Główna nawigacja">
        <a matButton routerLink="/quiz/new" routerLinkActive="active">Ćwicz</a>
        <a matButton routerLink="/progress" routerLinkActive="active">Postępy</a>
        <a matButton routerLink="/catalog" routerLinkActive="active">Katalog</a>
      </nav>
    </mat-toolbar>
    <main><router-outlet /></main>
  `,
  styles: `
    mat-toolbar {
      gap: 1rem;
      background: var(--mat-sys-surface-container);
    }
    .brand {
      color: inherit;
      text-decoration: none;
    }
    nav {
      display: flex;
    }
    .active {
      background: var(--mat-sys-secondary-container);
    }
    main {
      box-sizing: border-box;
      max-width: 60rem;
      margin: 0 auto;
      padding: 1.5rem 1rem 3rem;
    }
  `,
})
export class Layout {}
