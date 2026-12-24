import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ExerciseType, provideApi } from '../../../api';
import { QuizSetup } from './quiz-setup';

describe('QuizSetup', () => {
  let fixture: ComponentFixture<QuizSetup>;
  let http: HttpTestingController;

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideApi(''),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(QuizSetup);
    fixture.detectChanges();
    http.expectOne('/api/topics').flush([]);
    http.expectOne('/api/series').flush([{ id: 1, name: 'Bleach', characterCount: 19 }]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  async function start(exerciseTypes: ExerciseType[]) {
    const form = fixture.componentInstance['form'];
    form.patchValue({ exerciseTypes, topicIds: [3], seriesIds: [1], includeLockedWords: true });
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    const request = http.expectOne('/api/sessions');
    request.flush({ id: 7 });
    await fixture.whenStable();
    return request.request.body;
  }

  it('dla postaci wysyła serie bez ustawień słówek', async () => {
    expect(await start(['NAME_TO_ROMAJI_TYPED'])).toEqual({
      exerciseTypes: ['NAME_TO_ROMAJI_TYPED'],
      questionCount: 20,
      seriesIds: [1],
      includeLockedWords: true,
    });
    expect(text()).toContain('Serie anime');
    expect(text()).not.toContain('Tematy słówek');
  });

  it('dla wpisywania słówek wysyła tematy bez liczby opcji', async () => {
    expect(await start(['WORD_TO_ROMAJI_TYPED'])).toEqual({
      exerciseTypes: ['WORD_TO_ROMAJI_TYPED'],
      questionCount: 20,
      topicIds: [3],
      includeLockedWords: true,
    });
    expect(text()).not.toContain('Liczba opcji');
  });
});
