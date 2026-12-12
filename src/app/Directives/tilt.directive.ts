import { Directive, ElementRef, HostListener, Input, OnDestroy, Renderer2 } from '@angular/core';

@Directive({
    selector: '[appTilt]',
    standalone: false
})
export class TiltDirective implements OnDestroy {
  @Input() tiltMax = 10;
  @Input() tiltScale = 1.02;

  private glare: HTMLElement;
  private frame = 0;
  private enabled = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private el: ElementRef<HTMLElement>, private r: Renderer2) {
    if (!this.enabled) return;
    const host = el.nativeElement;
    host.classList.add('tilt-host');
    this.glare = r.createElement('span');
    this.glare.className = 'tilt-glare';
    r.appendChild(host, this.glare);
  }

  @HostListener('mousemove', ['$event'])
  onMove(e: MouseEvent) {
    if (!this.enabled) return;
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const host = this.el.nativeElement;
      const rect = host.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * this.tiltMax * 2;
      const ry = (px - 0.5) * this.tiltMax * 2;
      host.style.setProperty('transform', `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${this.tiltScale})`, 'important');
      host.style.setProperty('--mx', `${px * 100}%`);
      host.style.setProperty('--my', `${py * 100}%`);
    });
  }

  @HostListener('mouseenter')
  onEnter() {
    if (!this.enabled) return;
    this.el.nativeElement.style.setProperty('transition', 'transform 0.12s ease-out, box-shadow .4s, border-color .4s, background .4s', 'important');
  }

  @HostListener('mouseleave')
  onLeave() {
    if (!this.enabled) return;
    cancelAnimationFrame(this.frame);
    const host = this.el.nativeElement;
    host.style.setProperty('transition', 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), box-shadow .4s, border-color .4s, background .4s', 'important');
    host.style.removeProperty('transform');
  }

  ngOnDestroy() { cancelAnimationFrame(this.frame); }
}
