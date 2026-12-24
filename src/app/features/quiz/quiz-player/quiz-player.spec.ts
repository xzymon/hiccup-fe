import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AnswerResult, provideApi, Question, Session } from '../../../api';
import { QuizPlayer } from './quiz-player';

const question = (id: number, extra: Partial<Question> = {}): Question => ({
  id,
  ordinal: id,
  exerciseType: 'KANA_TO_ROMAJI',
  answerMode: 'CHOICE',
  prompt: 'し',
  promptKind: 'KANA',
  optionKind: 'ROMAJI',
  options: [
    { id: id * 10 + 1, label: 'shi' },
    { id: id * 10 + 2, label: 'chi' },
    { id: id * 10 + 3, label: 'sa' },
  ],
  ...extra,
});

const result = (id: number, chosen: number): AnswerResult => ({
  correct: chosen === 1,
  chosenOptionId: id * 10 + chosen,
  correctOptionId: id * 10 + 1,
  feedback: { kana: 'し', romaji: 'shi', romajiKunrei: 'si' },
});

const typedQuestion = (id: number): Question =>
  question(id, {
    exerciseType: 'NAME_TO_ROMAJI_TYPED',
    answerMode: 'TEXT',
    prompt: 'くろさき いちご',
    options: [],
  });

const typedResult = (correct: boolean, answerText?: string): AnswerResult => ({
  correct,
  answerText,
  feedback: {
    kana: 'くろさき いちご',
    romaji: 'Kurosaki Ichigo',
    romajiKunrei: 'Kurosaki Itigo',
    series: 'Bleach',
    imagePath: 'bleach/kurosaki-ichigo.png',
  },
});

describe('QuizPlayer', () => {
  let fixture: ComponentFixture<QuizPlayer>;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  const press = (key: string, target: EventTarget = document.body) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  const answerUrl = (id: number) => `/api/sessions/7/questions/${id}/answer`;

  async function settle() {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  async function open(questions: Question[], extra: Partial<Session> = {}) {
    fixture = TestBed.createComponent(QuizPlayer);
    fixture.componentRef.setInput('sessionId', '7');
    fixture.detectChanges();
    http.expectOne('/api/sessions/7').flush({
      id: 7,
      exerciseTypes: ['KANA_TO_ROMAJI'],
      startedAt: '2026-01-01T00:00:00Z',
      questions,
      ...extra,
    });
    await settle();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideApi(''),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it('wysyła odpowiedź klawiszem, pokazuje wynik i Enterem przechodzi dalej', async () => {
    await open([question(1), question(2)]);
    expect(text()).toContain('Pytanie 1 / 2');
    expect(text()).not.toContain('Kunrei');

    press('2');
    const request = http.expectOne(answerUrl(1));
    expect(request.request.body.optionId).toBe(12);
    expect(Number.isInteger(request.request.body.responseMs)).toBe(true);
    expect(request.request.body.responseMs).toBeGreaterThanOrEqual(0);
    press('1'); // w trakcie wysyłania nie wysyłamy drugi raz
    request.flush(result(1, 2));
    await settle();

    expect(text()).toContain('Kunrei: si');
    expect(fixture.nativeElement.querySelector('button.wrong').textContent).toContain('chi');
    expect(fixture.nativeElement.querySelector('button.correct').textContent).toContain('shi');

    press('Enter');
    await settle();
    expect(text()).toContain('Pytanie 2 / 2');
  });

  it('ignoruje Enter przed odpowiedzią i klawisz bez opcji', async () => {
    await open([question(1), question(2)]);
    press('Enter');
    press('4');
    await settle();
    expect(text()).toContain('Pytanie 1 / 2');
  });

  it('pominięcie wysyła odpowiedź bez optionId', async () => {
    await open([question(1)]);
    const buttons = [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    buttons.find((b) => b.textContent?.includes('Nie wiem'))!.click();
    const request = http.expectOne(answerUrl(1));
    expect(JSON.parse(JSON.stringify(request.request.body))).not.toHaveProperty('optionId');
    request.flush({ ...result(1, 2), chosenOptionId: undefined });
    await settle();
    expect(text()).toContain('Pominięte');
  });

  it('wznawia od pierwszego pytania bez odpowiedzi i po ostatnim zamyka sesję', async () => {
    await open([question(1, { result: result(1, 1) }), question(2)]);
    expect(text()).toContain('Pytanie 2 / 2');

    press('1');
    http.expectOne(answerUrl(2)).flush(result(2, 1));
    await settle();
    expect(text()).toContain('Podsumowanie');

    press('Enter');
    http.expectOne('/api/sessions/7/finish').flush({});
    await settle();
    expect(navigate).toHaveBeenCalledWith(['/quiz', 7, 'summary'], { replaceUrl: false });
  });

  it('po błędzie sieci pozwala odpowiedzieć ponownie', async () => {
    await open([question(1)]);
    press('1');
    http.expectOne(answerUrl(1)).error(new ProgressEvent('error'));
    await settle();
    press('1');
    http.expectOne(answerUrl(1)).flush(result(1, 1));
    await settle();
    expect(text()).toContain('Dobrze');
  });

  it('po 409 wczytuje stan z serwera', async () => {
    await open([question(1), question(2)]);
    press('1');
    http
      .expectOne(answerUrl(1))
      .flush({ title: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    await settle();
    http.expectOne('/api/sessions/7').flush({
      id: 7,
      exerciseTypes: ['KANA_TO_ROMAJI'],
      startedAt: '2026-01-01T00:00:00Z',
      questions: [question(1, { result: result(1, 1) }), question(2)],
    });
    await settle();
    expect(text()).toContain('Pytanie 2 / 2');
  });

  describe('wpisywanie odpowiedzi', () => {
    const field = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const submit = () =>
      field().form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    async function type(value: string) {
      field().value = value;
      field().dispatchEvent(new Event('input', { bubbles: true }));
      await settle();
    }

    it('wysyła tekst bez optionId, pokazuje serię i czyści pole przy następnym pytaniu', async () => {
      await open([typedQuestion(1), typedQuestion(2)]);
      expect(document.activeElement).toBe(field());
      expect(text()).not.toContain('Ichigo');

      await type(' kurosaki itigo ');
      press(' ', field()); // spacja i cyfry to zwykłe znaki
      press('1', field());
      submit();
      const request = http.expectOne(answerUrl(1));
      expect(request.request.body.text).toBe('kurosaki itigo');
      expect(request.request.body).not.toHaveProperty('optionId');
      submit(); // w trakcie wysyłania nie wysyłamy drugi raz
      request.flush(typedResult(false, 'kurosaki itigo'));
      await settle();

      expect(text()).toContain('Źle');
      expect(text()).toContain('Kurosaki Ichigo');
      expect(text()).toContain('Seria: Bleach');
      expect(fixture.nativeElement.querySelector('img')).toBeNull();
      expect(field().readOnly).toBe(true);

      field().blur();
      press('Enter');
      await settle();
      expect(text()).toContain('Pytanie 2 / 2');
      expect(field().value).toBe('');
      expect(field().readOnly).toBe(false);
      expect(document.activeElement).toBe(field());
    });

    it('po poprawnej odpowiedzi pokazuje obrazek, a gdy brakuje pliku, ukrywa go', async () => {
      const image = () => fixture.nativeElement.querySelector('img') as HTMLImageElement | null;
      await open([typedQuestion(1), typedQuestion(2)]);
      expect(image()).toBeNull();

      await type('kurosaki ichigo');
      submit();
      http.expectOne(answerUrl(1)).flush(typedResult(true, 'kurosaki ichigo'));
      await settle();
      expect(image()!.getAttribute('src')).toBe('/images/bleach/kurosaki-ichigo.png');
      expect(image()!.alt).toBe('Kurosaki Ichigo');

      image()!.dispatchEvent(new Event('error'));
      await settle();
      expect(image()).toBeNull();
      expect(text()).toContain('Dobrze');
    });

    it('nie wysyła pustego pola, a "Nie wiem" pomija pytanie', async () => {
      await open([typedQuestion(1)]);
      await type('   ');
      submit();
      http.expectNone(answerUrl(1));

      const buttons = [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
      buttons.find((b) => b.textContent?.includes('Nie wiem'))!.click();
      const request = http.expectOne(answerUrl(1));
      expect(Object.keys(request.request.body)).toEqual(['responseMs']);
      request.flush(typedResult(false));
      await settle();
      expect(text()).toContain('Pominięte');
    });
  });

  it('zakończoną sesję przekierowuje do podsumowania', async () => {
    await open([question(1)], { finishedAt: '2026-01-01T00:01:00Z' });
    expect(navigate).toHaveBeenCalledWith(['/quiz', 7, 'summary'], { replaceUrl: true });
  });
});
