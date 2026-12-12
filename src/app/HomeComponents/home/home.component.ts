import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy } from '@angular/core';
import { MenuActionService } from '../../Services/menu-action.service';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    standalone: false
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  public year = new Date().getFullYear();
  private observer: IntersectionObserver;
  private sections: HTMLElement[] = [];

  constructor(private menuActionService: MenuActionService, private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit() {
    this.sections = Array.from(this.el.nativeElement.querySelectorAll<HTMLElement>('.section-wrap'));

    this.observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) this.zone.run(() => this.menuActionService.currentSection = e.target.id);
      }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    this.sections.forEach(s => this.observer.observe(s));

  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
