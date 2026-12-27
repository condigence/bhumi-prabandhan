import { inject, Pipe, PipeTransform } from '@angular/core';
import { Language } from './language';

/** Impure so it re-evaluates whenever change detection runs, like `translate`. */
@Pipe({ name: 'personName', pure: false })
export class PersonNamePipe implements PipeTransform {
  private readonly language = inject(Language);

  transform(name: string): string {
    return this.language.transliterateName(name);
  }
}
