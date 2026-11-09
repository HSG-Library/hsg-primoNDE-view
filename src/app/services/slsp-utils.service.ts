// slsp-utils.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SlspUtilsService {

  // sanitize html: Only a few html tags and attributes are allowed.
  sanitizeHtml(text: string | null): string | null {
    try {
      if (!text) return null;
      const allowedTags = ['a', 'strong', 'em', 'p', 'br','div'];
      const allowedAttributes: Record<string, string[]> = {
        a: ['href', 'target', 'rel'],
      };
      const safeProtocols = ['http:', 'https:', 'mailto:'];

      const div = document.createElement('div');
      div.innerHTML = text;
      div.querySelectorAll('*').forEach(el => {
        const tag = el.tagName.toLowerCase();
        if (!allowedTags.includes(tag)) {
          el.replaceWith(...Array.from(el.childNodes));
          return;
        }
        // Remove disallowed attributes (incl. event handlers)
        Array.from(el.attributes).forEach(attr => {
          const allowed = allowedAttributes[tag] ?? [];
          if (!allowed.includes(attr.name)) {
            el.removeAttribute(attr.name);
          }
        });
        // Validate href protocol
        if (tag === 'a') {
          const href = el.getAttribute('href');
          if (href) {
            try {
              const url = new URL(href, window.location.href);
              if (!safeProtocols.includes(url.protocol)) {
                el.removeAttribute('href');
              }
            } catch {
              el.removeAttribute('href');
            }
          }
          // Enforce rel="noopener noreferrer" for target="_blank" (reverse tabnapping)
          if (el.getAttribute('target') === '_blank') {
            el.setAttribute('rel', 'noopener noreferrer');
          }
        }
      });
      return div.innerHTML;
    }
    catch (error: unknown) {
      console.error('**SLSP** : SlspUtilsService.sanitizeHtml()');
      console.error(error);
      return null;
    }
  }


}
