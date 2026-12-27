import { inject, Pipe, PipeTransform } from '@angular/core';
import { Language } from './language';

/**
 * Impure so it re-evaluates whenever change detection runs, which is how it
 * picks up a locale change even though `Language.translate` isn't a signal
 * read the template binds to directly.
 */
@Pipe({ name: 'translate', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly language = inject(Language);

  transform(key: string, params?: Record<string, string | number | null | undefined>): string {
    return this.language.translate(key, params);
  }
}
