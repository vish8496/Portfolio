import { Component, HostListener } from '@angular/core';
import { MenuActionService } from 'src/app/Services/menu-action.service';

@Component({
    selector: 'app-nav-mob',
    templateUrl: './nav-mob.component.html',
    styleUrls: ['./nav-mob.component.scss'],
    standalone: false
})
export class NavMobComponent {
  open = false;
  scrolled = false;

  links = [
    { id: 'section1', label: 'Home',      icon: 'bi-house-fill' },
    { id: 'section2', label: 'About Me',  icon: 'bi-person-fill' },
    { id: 'section3', label: 'What I Do', icon: 'bi-lightning-fill' },
    { id: 'section4', label: 'Resume',    icon: 'bi-file-earmark-text-fill' },
    { id: 'section5', label: 'Portfolio', icon: 'bi-grid-fill' },
    { id: 'section6', label: 'Contact',   icon: 'bi-envelope-fill' },
  ];

  constructor(public menuActionService: MenuActionService) {}

  toggle() {
    this.open = !this.open;
    document.body.style.overflow = this.open ? 'hidden' : '';
  }

  close() {
    this.open = false;
    document.body.style.overflow = '';
  }

  @HostListener('window:scroll')
  onScroll() { this.scrolled = window.scrollY > 20; }

  @HostListener('document:keydown.escape')
  onEsc() { if (this.open) this.close(); }
}
