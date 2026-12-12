import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
    selector: '[appMagnetic]',
    standalone: false
})
export class MagneticDirective {
  @Input() magneticStrength = 0.35;

  private enabled = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private el: ElementRef<HTMLElement>) {}

  @HostListener('mousemove', ['$event'])
  onMove(e: MouseEvent) {
    if (!this.enabled) return;
    const host = this.el.nativeElement;
    const rect = host.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    host.style.transition = 'transform 0.15s ease-out';
    host.style.transform = `translate(${dx * this.magneticStrength}px, ${dy * this.magneticStrength}px)`;
  }

  @HostListener('mouseleave')
  onLeave() {
    if (!this.enabled) return;
    const host = this.el.nativeElement;
    host.style.transition = 'transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)';
    host.style.transform = '';
  }
}
