import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { Problem } from '../api';

/** Pokazuje błędy API (Problem Details) w snackbarze i przekazuje je dalej. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        snackBar.open(problemMessage(error), 'OK', { duration: 6000 });
      }
      return throwError(() => error);
    }),
  );
};

export function problemMessage(error: HttpErrorResponse): string {
  const body: unknown = error.error;
  if (body !== null && typeof body === 'object' && ('detail' in body || 'title' in body)) {
    const problem = body as Problem;
    const fields = (problem.errors ?? []).map((e) => `${e.field}: ${e.message}`);
    return [problem.detail ?? problem.title, ...fields].filter(Boolean).join('\n');
  }
  // Brak Problem Details = odpowiedź nie pochodzi z backendu (np. proxy, gdy backend nie działa).
  return error.status === 0 || error.status >= 500
    ? 'Nie można połączyć się z serwerem.'
    : `Nieoczekiwany błąd (${error.status}).`;
}
