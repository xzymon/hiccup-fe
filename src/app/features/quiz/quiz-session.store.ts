import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AnswerRequest, AnswerResult, CreateSessionRequest, QuizService, Session } from '../../api';

/** `optionId` w pytaniach `CHOICE`, `text` w pytaniach `TEXT`; brak obu = pytanie pominięte. */
export type Answer = Pick<AnswerRequest, 'optionId' | 'text'>;

/** Stan trwającej sesji ćwiczeń. Poprawność odpowiedzi zna tylko backend. */
@Injectable({ providedIn: 'root' })
export class QuizSessionStore {
  private readonly api = inject(QuizService);

  private readonly _session = signal<Session | null>(null);
  private readonly index = signal(0);
  private readonly _busy = signal(false);
  private shownAt = 0;

  readonly session = this._session.asReadonly();
  /** Trwa wysyłanie odpowiedzi lub zamykanie sesji. */
  readonly busy = this._busy.asReadonly();
  readonly question = computed(() => this._session()?.questions[this.index()] ?? null);
  readonly result = computed(() => this.question()?.result ?? null);
  readonly total = computed(() => this._session()?.questions.length ?? 0);
  readonly answeredCount = computed(
    () => this._session()?.questions.filter((q) => q.result).length ?? 0,
  );
  /** Sesja zamknięta albo bez pytań do zadania. */
  readonly completed = computed(() => {
    const session = this._session();
    return !!session && (!!session.finishedAt || this.answeredCount() === this.total());
  });

  /** Tworzy sesję i zwraca jej id. */
  async start(request: CreateSessionRequest): Promise<number> {
    return (await firstValueFrom(this.api.createSession(request))).id;
  }

  /** Wczytuje sesję i ustawia się na pierwszym pytaniu bez odpowiedzi. */
  async load(sessionId: number): Promise<void> {
    this._session.set(null);
    const session = await firstValueFrom(this.api.getSession(sessionId));
    this.index.set(
      Math.max(
        0,
        session.questions.findIndex((q) => !q.result),
      ),
    );
    this._session.set(session);
  }

  /** Początek pomiaru czasu; wywoływać po wyrenderowaniu pytania. */
  markShown(): void {
    this.shownAt = performance.now();
  }

  /** Wysyła odpowiedź; pusta = pytanie pominięte. */
  async answer(answer: Answer = {}): Promise<void> {
    const session = this._session();
    const question = this.question();
    if (!session || !question || question.result || this._busy()) return;

    const responseMs = Math.round(performance.now() - this.shownAt);
    await this.whileBusy(async () => {
      try {
        const result = await firstValueFrom(
          this.api.answerQuestion(session.id, question.id, { ...answer, responseMs }),
        );
        this.setResult(question.id, result);
      } catch (error) {
        // 409: odpowiedziano już np. w innej karcie, więc bierzemy stan z serwera.
        if (error instanceof HttpErrorResponse && error.status === 409) {
          await this.load(session.id);
        } else {
          throw error;
        }
      }
    });
  }

  next(): void {
    if (this.result() && !this.completed()) this.index.update((i) => i + 1);
  }

  async finish(): Promise<void> {
    const session = this._session();
    if (!session || session.finishedAt || this._busy()) return;
    await this.whileBusy(() => firstValueFrom(this.api.finishSession(session.id)));
  }

  private setResult(questionId: number, result: AnswerResult): void {
    this._session.update(
      (session) =>
        session && {
          ...session,
          questions: session.questions.map((q) => (q.id === questionId ? { ...q, result } : q)),
        },
    );
  }

  private async whileBusy(action: () => Promise<unknown>): Promise<void> {
    this._busy.set(true);
    try {
      await action();
    } finally {
      this._busy.set(false);
    }
  }
}
