import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import { Marked } from 'marked';

/** `breaks` : un simple retour à la ligne dans le texte produit un `<br>`. */
const parser = new Marked({ breaks: true });

/**
 * Affiche un texte Markdown. Le HTML produit passe par le sanitizer d'Angular (`[innerHTML]`).
 *
 * Sans encapsulation : les styles d'un composant n'atteignent pas le HTML injecté.
 */
@Component({
  selector: 'app-rich-text',
  templateUrl: './rich-text.html',
  styleUrl: './rich-text.css',
  encapsulation: ViewEncapsulation.None,
})
export class RichText {
  readonly markdown = input.required<string>();

  protected readonly html = computed(() => parser.parse(this.markdown(), { async: false }));
}
