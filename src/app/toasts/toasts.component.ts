import { Component } from '@angular/core';
import { NotificationService } from '../Services/notification.service';

@Component({
    selector: 'app-toasts',
    template: `
    <div class="toast-stack" role="status" aria-live="polite">
      @for (t of notifications.toasts; track trackId($index, t)) {
        <div
          class="toast" [ngClass]="'toast--' + t.type" [class.toast--leaving]="t.leaving"
          (click)="notifications.dismiss(t.id)">
          <i class="bi" [ngClass]="icon(t.type)"></i>
          <span class="toast-msg">{{ t.message }}</span>
          <button class="toast-close" aria-label="Dismiss"><i class="bi bi-x"></i></button>
          <span class="toast-timer"></span>
        </div>
      }
    </div>
    `,
    styles: [`
    .toast-stack { position: fixed; top: 16px; right: 16px; z-index: 20001; display: flex; flex-direction: column; gap: 10px; width: min(360px, calc(100vw - 32px)); }
    .toast {
      --c: #20c997;
      position: relative; overflow: hidden; display: flex; align-items: center; gap: 0.75rem;
      padding: 0.9rem 1rem; border-radius: 14px; cursor: pointer;
      background: rgba(12,21,40,0.88); backdrop-filter: blur(14px);
      border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid var(--c);
      color: #fff; font-size: 0.85rem; box-shadow: 0 18px 40px rgba(0,0,0,0.5);
      animation: toast-in .45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    }
    .toast > .bi { color: var(--c); font-size: 1.1rem; }
    .toast--info { --c: #6161c7; }
    .toast--warning { --c: #e8823a; }
    .toast--error { --c: #e74c3c; }
    .toast--leaving { animation: toast-out .3s ease forwards; }
    .toast-msg { flex: 1; line-height: 1.4; }
    .toast-close { background: none; border: none; color: rgba(255,255,255,0.4); font-size: 1.1rem; padding: 0; cursor: pointer; }
    .toast-timer { position: absolute; left: 0; bottom: 0; height: 2px; width: 100%; background: var(--c); transform-origin: left; animation: toast-timer 5s linear forwards; opacity: 0.6; }
    @keyframes toast-in { from { opacity: 0; transform: translateX(40px) scale(0.95); } }
    @keyframes toast-out { to { opacity: 0; transform: translateX(40px); } }
    @keyframes toast-timer { to { transform: scaleX(0); } }
  `],
    standalone: false
})
export class ToastsComponent {
  constructor(public notifications: NotificationService) {}

  trackId = (_: number, t: { id: number }) => t.id;

  icon(type: string) {
    return {
      success: 'bi-check-circle-fill',
      info: 'bi-info-circle-fill',
      warning: 'bi-exclamation-triangle-fill',
      error: 'bi-x-octagon-fill',
    }[type] ?? 'bi-bell-fill';
  }
}
