import { AfterViewInit, Directive, ElementRef } from '@angular/core';

/** Wraps each character in a span so titles can animate letter-by-letter on reveal. */
@Directive({
    selector: '[appSplitText]',
    standalone: false
})
export class SplitTextDirective implements AfterViewInit {
  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit() {
    const host = this.el.nativeElement;
    const text = host.textContent ?? '';
    host.setAttribute('aria-label', text);
    host.textContent = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'split-char';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', String(i));
      span.textContent = ch === ' ' ? ' ' : ch;
      host.appendChild(span);
    });
  }
}
