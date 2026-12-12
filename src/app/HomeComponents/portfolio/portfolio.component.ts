import { Component, HostListener } from '@angular/core';
import { constant } from 'src/app/Constants/constant';
import { Project } from 'src/app/Models/Project';

@Component({
    selector: 'app-portfolio',
    templateUrl: './portfolio.component.html',
    styleUrls: ['./portfolio.component.scss'],
    standalone: false
})
export class PortfolioComponent {
  projects: Project[] = constant.projects;
  active: Project | null = null;
  index = 0;
  direction: 'next' | 'prev' = 'next';
  private touchX = 0;

  open(project: Project) {
    this.active = project;
    this.index = 0;
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.active = null;
    document.body.style.overflow = '';
  }

  go(step: number) {
    if (!this.active) return;
    const n = this.active.Images.length;
    this.direction = step > 0 ? 'next' : 'prev';
    this.index = (this.index + step + n) % n;
  }

  goTo(i: number) {
    this.direction = i > this.index ? 'next' : 'prev';
    this.index = i;
  }

  onTouchStart(e: TouchEvent) { this.touchX = e.touches[0].clientX; }
  onTouchEnd(e: TouchEvent) {
    const dx = e.changedTouches[0].clientX - this.touchX;
    if (Math.abs(dx) > 50) this.go(dx < 0 ? 1 : -1);
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (!this.active) return;
    if (e.key === 'Escape') this.close();
    else if (e.key === 'ArrowRight') this.go(1);
    else if (e.key === 'ArrowLeft') this.go(-1);
  }
}
