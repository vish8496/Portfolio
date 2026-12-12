import { AfterViewInit, ChangeDetectorRef, Component, ElementRef } from '@angular/core';
import { constant } from 'src/app/Constants/constant';

@Component({
    selector: 'app-about-me',
    templateUrl: './about-me.component.html',
    styleUrls: ['./about-me.component.scss'],
    standalone: false
})
export class AboutMeComponent implements AfterViewInit {
  name: string;
  email: string;
  age: string;
  from: string;
  summary: string;

  stats = [
    { label: 'Years Experience', target: 4, current: 0, suffix: '', icon: 'bi-hourglass-split' },
    { label: 'Happy Clients',    target: 3, current: 0, suffix: '+', icon: 'bi-emoji-smile' },
    { label: 'Projects Done',    target: 5, current: 0, suffix: '+', icon: 'bi-rocket-takeoff' },
    { label: 'Get Awards',       target: 2, current: 0, suffix: '', icon: 'bi-trophy' },
  ];

  info: { label: string; value: string; icon: string; href?: string }[] = [];
  expYears = 0;

  constructor(private el: ElementRef, private cdr: ChangeDetectorRef) {
    this.name    = constant.fullName;
    this.age     = constant.getAge();
    this.email   = constant.personalEmail;
    this.from    = constant.location;
    this.summary = constant.summary;
 const startDate = new Date('2019-07-01');
const currentDate = new Date();
const totalMonths = (currentDate.getFullYear() - startDate.getFullYear()) * 12 
                  + (currentDate.getMonth() - startDate.getMonth());
                  const decimalYears = totalMonths / 12;
        this.stats[0].target = Number(decimalYears.toFixed(1));
    this.expYears = Math.floor(decimalYears);
    this.info = [
      { label: 'Name',  value: this.name,  icon: 'bi-person' },
      { label: 'Email', value: this.email, icon: 'bi-envelope', href: 'mailto:' + this.email },
      { label: 'Age',   value: this.age,   icon: 'bi-calendar-heart' },
      { label: 'From',  value: this.from,  icon: 'bi-geo-alt' },
    ];
  }

  ngAfterViewInit() {
    setTimeout(() => {
      const statsRow = this.el.nativeElement.querySelector('.stats-row');
      if (!statsRow) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              this.animateCounters();
              observer.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );
      observer.observe(statsRow);
    }, 400);
  }

  private animateCounters() {
    const duration = 2000;
    const start = performance.now();
    const ease = (t: number) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      this.stats.forEach(stat => {
        const v = stat.target * ease(t);
        stat.current = Number.isInteger(stat.target) ? Math.round(v) : Number(v.toFixed(1));
      });
      this.cdr.detectChanges();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}
