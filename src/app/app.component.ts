import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent implements AfterViewInit, OnDestroy {
  title = 'Portfolio';
  showTop = false;
  loaded = false;
  preloaderGone = false;
  loadPct = 0;

  @ViewChild('progress') progress: ElementRef<HTMLElement>;
  @ViewChild('cursor') cursor: ElementRef<HTMLElement>;
  @ViewChild('cursorDot') cursorDot: ElementRef<HTMLElement>;

  private raf = 0;
  private mouse = { x: -100, y: -100 };
  private ring = { x: -100, y: -100 };
  private cleanups: (() => void)[] = [];

  constructor(private zone: NgZone) {}

  ngAfterViewInit() {
    this.runPreloader();
    this.zone.runOutsideAngular(() => {
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? window.scrollY / max : 0;
        this.progress.nativeElement.style.transform = `scaleX(${pct})`;
        const show = window.scrollY > window.innerHeight * 0.8;
        if (show !== this.showTop) this.zone.run(() => this.showTop = show);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this.cleanups.push(() => window.removeEventListener('scroll', onScroll));
      onScroll();

      const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (!finePointer) return;
      document.body.classList.add('has-cursor');

      const onMove = (e: MouseEvent) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        this.cursorDot.nativeElement.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        const t = e.target as HTMLElement;
        const interactive = !!t.closest('a, button, input, textarea, .project-card, .draggable, [appTilt]');
        this.cursor.nativeElement.classList.toggle('cursor--hover', interactive);
      };
      const onDown = () => this.cursor.nativeElement.classList.add('cursor--down');
      const onUp = () => this.cursor.nativeElement.classList.remove('cursor--down');
      const onLeave = () => { this.mouse.x = this.mouse.y = -100; };
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('mousedown', onDown);
      window.addEventListener('mouseup', onUp);
      document.addEventListener('mouseleave', onLeave);
      this.cleanups.push(() => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mousedown', onDown);
        window.removeEventListener('mouseup', onUp);
        document.removeEventListener('mouseleave', onLeave);
      });

      const loop = () => {
        this.ring.x += (this.mouse.x - this.ring.x) * 0.18;
        this.ring.y += (this.mouse.y - this.ring.y) * 0.18;
        this.cursor.nativeElement.style.transform = `translate(${this.ring.x}px, ${this.ring.y}px)`;
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    });
  }

  private runPreloader() {
    document.body.classList.add('is-loading');
    const start = performance.now();
    const minTime = 1500;
    let pageReady = document.readyState === 'complete';
    let done = false;
    if (!pageReady) window.addEventListener('load', () => pageReady = true, { once: true });

    const finish = () => {
      if (done) return;
      done = true;
      this.loadPct = 100;
      setTimeout(() => {
        this.loaded = true;
        document.body.classList.remove('is-loading');
        setTimeout(() => this.preloaderGone = true, 1200);
      }, 250);
    };
    // Background tabs pause rAF; never leave the visitor stuck behind the loader.
    setTimeout(finish, 4000);

    const step = (now: number) => {
      if (done) return;
      const t = Math.min((now - start) / minTime, 1);
      this.loadPct = Math.round((pageReady ? 100 : 90) * (1 - Math.pow(1 - t, 3)));
      if (t < 1 || !pageReady) requestAnimationFrame(step);
      else finish();
    };
    requestAnimationFrame(step);
  }

  scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach(fn => fn());
  }
}
