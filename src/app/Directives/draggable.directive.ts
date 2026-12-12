import { Directive, ElementRef, HostListener, Input, OnDestroy } from '@angular/core';

/** Pointer-drag (mouse + touch) with optional spring-back to origin. */
@Directive({
    selector: '[appDraggable]',
    standalone: false
})
export class DraggableDirective implements OnDestroy {
  @Input() springBack = false;

  private startX = 0;
  private startY = 0;
  private x = 0;
  private y = 0;
  private baseX = 0;
  private baseY = 0;
  private dragging = false;
  private pointerId: number | null = null;

  constructor(private el: ElementRef<HTMLElement>) {
    el.nativeElement.classList.add('draggable');
    el.nativeElement.style.touchAction = 'none';
  }

  @HostListener('pointerdown', ['$event'])
  onDown(e: PointerEvent) {
    if (e.button !== 0) return;
    const host = this.el.nativeElement;
    this.dragging = true;
    this.pointerId = e.pointerId;
    host.setPointerCapture(e.pointerId);
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.baseX = this.x;
    this.baseY = this.y;
    host.classList.add('is-dragging');
    host.style.transition = 'none';
  }

  @HostListener('pointermove', ['$event'])
  onMove(e: PointerEvent) {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    this.x = this.baseX + e.clientX - this.startX;
    this.y = this.baseY + e.clientY - this.startY;
    this.apply();
  }

  @HostListener('pointerup', ['$event'])
  @HostListener('pointercancel', ['$event'])
  onUp(e: PointerEvent) {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    const host = this.el.nativeElement;
    this.dragging = false;
    host.releasePointerCapture(e.pointerId);
    host.classList.remove('is-dragging');
    if (this.springBack) {
      host.style.transition = 'translate 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';
      this.x = this.y = 0;
      this.apply();
    }
  }

  private apply() {
    this.el.nativeElement.style.translate = `${this.x}px ${this.y}px`;
  }

  ngOnDestroy() { this.dragging = false; }
}
