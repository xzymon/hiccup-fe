import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Character, provideApi } from '../../api';
import { Catalog } from './catalog';

const character: Character = {
  id: 1,
  seriesId: 1,
  familyKana: 'くろさき',
  givenKana: 'いちご',
  kana: 'くろさき いちご',
  romaji: 'Kurosaki Ichigo',
  romajiKunrei: 'Kurosaki Itigo',
  imagePath: 'bleach/kurosaki-ichigo.png',
};

describe('Catalog', () => {
  const overlay = () => document.querySelector('mat-dialog-container');

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  async function openCharacter(item: Character) {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideApi('')],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Catalog);
    const element = fixture.nativeElement as HTMLElement;
    const settle = async () => {
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    };
    fixture.detectChanges();
    http.match((r) => /kana|words|topics/.test(r.url)).forEach((r) => r.flush([]));
    http.expectOne('/api/series').flush([{ id: 1, name: 'Bleach', characterCount: 1 }]);
    http.expectOne('/api/characters').flush([item]);
    await settle();

    const tabs = [...element.querySelectorAll<HTMLElement>('[role=tab]')];
    tabs.find((t) => t.textContent?.includes('Postacie'))!.click();
    await settle();
    // Zakładka renderuje się leniwie, w kilku krokach.
    const row = await vi.waitFor(() => {
      fixture.detectChanges();
      const found = element.querySelector<HTMLElement>('tr.clickable');
      if (!found) throw new Error(`Brak wiersza postaci: ${element.innerHTML.slice(-1500)}`);
      return found;
    });
    expect(element.querySelector('img')).toBeNull(); // w tabeli bez obrazków
    row.click();
    await settle();
  }

  it('po kliknięciu postaci pokazuje okno z obrazkiem', async () => {
    await openCharacter(character);
    expect(overlay()?.textContent).toContain('Seria: Bleach');
    expect(overlay()?.querySelector('img')?.getAttribute('src')).toBe(
      '/images/bleach/kurosaki-ichigo.png',
    );
  });

  it('postać bez obrazka ma napis zastępczy', async () => {
    await openCharacter({ ...character, imagePath: undefined });
    expect(overlay()?.querySelector('img')).toBeNull();
    expect(overlay()?.textContent).toContain('Brak obrazka');
  });
});
