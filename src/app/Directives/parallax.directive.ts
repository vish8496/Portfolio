import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit } from '@angular/core';

const items = new Set<ParallaxDirective>();
let ticking = false;
let listening = false;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function update() {
  ticking = false;
  const vh = window.innerHeight;
  items.forEach(item => item.apply(vh));
}

function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

/** Moves the element at a different rate than the scroll (speed 0.2 = slower, -0.2 = opposite). */
@Directive({
    selector: '[appParallax]',
    standalone: false
})
export class ParallaxDirective implements OnInit, OnDestroy {
  @Input('appParallax') speed: number | string = 0.15;
  @Input() parallaxX = 0;
  @Input() parallaxRotate = 0;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit() {
    if (reduced) return;
    items.add(this);
    if (!listening) {
      listening = true;
      this.zone.runOutsideAngular(() => {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
      });
    }
    onScroll();
  }

  apply(vh: number) {
    const host = this.el.nativeElement;
    const parent = host.offsetParent as HTMLElement | null;
    const rect = (parent ?? host).getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > vh + 200) return;
    const offset = (rect.top + rect.height / 2) - vh / 2;
    const s = Number(this.speed) || 0;
    host.style.translate = `${(-offset * this.parallaxX).toFixed(1)}px ${(-offset * s).toFixed(1)}px`;
    if (this.parallaxRotate) host.style.rotate = `${(offset * this.parallaxRotate).toFixed(2)}deg`;
  }

  ngOnDestroy() { items.delete(this); }
}
