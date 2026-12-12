import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { constant } from 'src/app/Constants/constant';
import Typewriter from 't-writer.js';

@Component({
    selector: 'app-welcome',
    templateUrl: './welcome.component.html',
    styleUrls: ['./welcome.component.scss'],
    standalone: false
})
export class WelcomeComponent implements AfterViewInit, OnDestroy {
  from: string;

  techBadges = [
    { label: 'Angular',  icon: 'bi-triangle-fill',  x: 12, y: 22, depth: 0.6, color: '#dd0031' },
    { label: '.NET Core', icon: 'bi-code-slash',    x: 78, y: 18, depth: 0.9, color: '#6161c7' },
    { label: 'Azure',    icon: 'bi-microsoft',      x: 84, y: 62, depth: 0.5, color: '#0089d6' },
    { label: 'SQL',      icon: 'bi-database-fill',  x: 8,  y: 66, depth: 0.8, color: '#e8823a' },
    { label: 'TypeScript', icon: 'bi-filetype-tsx', x: 22, y: 84, depth: 0.4, color: '#3178c6' },
    { label: 'Python',   icon: 'bi-filetype-py',    x: 70, y: 84, depth: 0.7, color: '#ffd43b' },
  ];

  @ViewChild('hero') hero: ElementRef<HTMLElement>;

  private raf = 0;
  private mouse = { px: 0, py: 0 };
  private parallax = { x: 0, y: 0 };
  private visible = true;
  private cleanups: (() => void)[] = [];
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private zone: NgZone) {
    this.from = constant.location;
  }

  ngAfterViewInit() {
    const target = this.hero.nativeElement.querySelector('.twTest');
    new Typewriter(target, {
      loop: true,
      typeColor: '#20c997',
      cursorColor: '#20c997',
      cursorClassName: 'cursor-span'
    })
      .type('Full Stack Web Developer').rest(1400).clear()
      .type('Angular & .Net Core Expert').rest(1400).clear()
      .type('Azure DevOps Practitioner').rest(1400).clear()
      .start();

    this.zone.runOutsideAngular(() => this.initParallax());
  }

  private initParallax() {
    const hero = this.hero.nativeElement;
    const onMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      this.mouse.px = (e.clientX - rect.left) / rect.width - 0.5;
      this.mouse.py = (e.clientY - rect.top) / rect.height - 0.5;
    };
    const onLeave = () => { this.mouse.px = this.mouse.py = 0; };
    const io = new IntersectionObserver(([e]) => this.visible = e.isIntersecting);
    io.observe(hero);
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    this.cleanups.push(() => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      io.disconnect();
    });

    const tick = () => {
      this.raf = requestAnimationFrame(tick);
      if (!this.visible || this.reducedMotion) return;
      this.parallax.x += (this.mouse.px - this.parallax.x) * 0.06;
      this.parallax.y += (this.mouse.py - this.parallax.y) * 0.06;
      hero.style.setProperty('--px', this.parallax.x.toFixed(4));
      hero.style.setProperty('--py', this.parallax.y.toFixed(4));
    };
    tick();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach(fn => fn());
  }
}
