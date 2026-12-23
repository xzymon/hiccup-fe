import { HttpErrorResponse } from '@angular/common/http';
import { problemMessage } from './error.interceptor';

describe('problemMessage', () => {
  it('pokazuje detail i błędy pól', () => {
    const error = {
      detail: 'Błąd walidacji',
      errors: [{ field: 'questionCount', message: 'min 5' }],
    };
    expect(problemMessage(new HttpErrorResponse({ status: 400, error }))).toBe(
      'Błąd walidacji\nquestionCount: min 5',
    );
  });

  it('rozpoznaje niedostępny backend', () => {
    for (const status of [0, 500, 504]) {
      expect(problemMessage(new HttpErrorResponse({ status, error: '' }))).toContain('połączyć');
    }
  });
});
