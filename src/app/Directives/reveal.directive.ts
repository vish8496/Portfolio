import { Directive, ElementRef, NgZone, OnDestroy, OnInit } from '@angular/core';

let sharedObserver: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          sharedObserver!.unobserve(e.target);
        }
      }),
      { threshold: 0.08, rootMargin: '0px 0px -60px 0px' }
    );
  }
  return sharedObserver;
}

/** Any element with class="reveal" animates in when it scrolls into view. */
@Directive({
    selector: '.reveal',
    standalone: false
})
export class RevealDirective implements OnInit, OnDestroy {
  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit() {
    this.zone.runOutsideAngular(() => getObserver().observe(this.el.nativeElement));
  }

  ngOnDestroy() {
    sharedObserver?.unobserve(this.el.nativeElement);
  }
}
