import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type IconName =
  | 'bed'
  | 'bath'
  | 'area'
  | 'phone'
  | 'mail'
  | 'contract'
  | 'card'
  | 'wrench'
  | 'receipt'
  | 'users'
  | 'hourglass'
  | 'chart-up'
  | 'alert-triangle'
  | 'alert-circle'
  | 'paperclip'
  | 'lightbulb'
  | 'building'
  | 'door'
  | 'bell'
  | 'settings'
  | 'sparkles'
  | 'star'
  | 'pencil'
  | 'printer'
  | 'paw'
  | 'search'
  | 'clipboard'
  | 'help-circle'
  | 'check'
  | 'close'
  | 'calendar'
  | 'timer'
  | 'currency';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg
      [attr.class]="svgClass"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.85"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      @switch (name) {
        @case ('bed') {
          <!-- Bed (Icons8 line style) -->
          <path d="M2 9v11M22 13v7M2 17h20M2 13h18a2 2 0 002-2V9a2 2 0 00-2-2H4a2 2 0 00-2 2v4z" />
          <path d="M6 9h4a1 1 0 011 1v3H5v-3a1 1 0 011-1z" />
        }
        @case ('bath') {
          <!-- Bath / Shower (Icons8 line style) -->
          <path d="M4 12h16a1 1 0 011 1v3a4 4 0 01-4 4H7a4 4 0 01-4-4v-3a1 1 0 011-1z" />
          <path d="M6 12V5a2 2 0 012-2h3a1 1 0 011 1v1" />
          <path d="M5 20l-1 2M19 20l1 2" />
        }
        @case ('area') {
          <!-- Area / Square Meters (Ruler & Geometry) -->
          <path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2" />
          <path d="M7 17l10-10M17 11V7h-4M7 13v4h4" />
        }
        @case ('phone') {
          <!-- Telephone receiver line -->
          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
        }
        @case ('mail') {
          <!-- Envelope / Mail line -->
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 7l9 6 9-6" />
        }
        @case ('contract') {
          <!-- Contract / Legal document with seal -->
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
          <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
        }
        @case ('card') {
          <!-- Credit card / Payment voucher -->
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M2 10h20M6 15h2M10 15h4" />
        }
        @case ('wrench') {
          <!-- Wrench / Maintenance -->
          <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
        }
        @case ('receipt') {
          <!-- Receipt with zigzag bottom -->
          <path d="M4 2v19l2.5-1.5 2.5 1.5 2.5-1.5 2.5 1.5 2.5-1.5 2.5 1.5 2.5-1.5 1.5.9V2a1 1 0 00-1-1H5a1 1 0 00-1 1z" />
          <path d="M8 6h8M8 10h8M8 14h5" />
        }
        @case ('users') {
          <!-- Users / Inquilinos -->
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        }
        @case ('hourglass') {
          <!-- Hourglass / Vencimientos -->
          <path d="M5 2h14M5 22h14" />
          <path d="M6 2v4a7 7 0 004 6 7 7 0 00-4 6v4" />
          <path d="M18 2v4a7 7 0 01-4 6 7 7 0 014 6v4" />
        }
        @case ('chart-up') {
          <!-- Trending Up / Ajustes de Alquiler -->
          <path d="M23 6l-9.5 9.5-5-5L1 18" />
          <path d="M17 6h6v6" />
        }
        @case ('alert-triangle') {
          <!-- Alert triangle / Warning -->
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" stroke-width="2.5" />
        }
        @case ('alert-circle') {
          <!-- Alert circle / Debt status -->
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" stroke-width="2.5" />
        }
        @case ('paperclip') {
          <!-- Paperclip / File attachment -->
          <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
        }
        @case ('lightbulb') {
          <!-- Lightbulb / Tips / Help widget -->
          <path d="M9 18h6M10 22h4" />
          <path d="M12 2a7 7 0 00-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 001 1h6a1 1 0 001-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 00-7-7z" />
        }
        @case ('building') {
          <!-- Complex / Building -->
          <path d="M3 21h18M5 21V5a2 2 0 012-2h10a2 2 0 012 2v16" />
          <path d="M9 7h1M9 11h1M9 15h1M14 7h1M14 11h1M14 15h1" />
        }
        @case ('door') {
          <!-- Door / Unit / Apartment -->
          <path d="M4 21h16M6 21V4a1 1 0 011-1h10a1 1 0 011 1v17" />
          <circle cx="15" cy="12" r="1" fill="currentColor" />
        }
        @case ('bell') {
          <!-- Notification Bell -->
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 01-3.46 0" />
        }
        @case ('settings') {
          <!-- Settings / Cog -->
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
        }
        @case ('sparkles') {
          <!-- Sparkles / Star featured -->
          <path d="M12 2l2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4z" />
          <path d="M19 16l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" />
        }
        @case ('star') {
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        }
        @case ('pencil') {
          <!-- Edit pencil -->
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
        }
        @case ('printer') {
          <!-- Printer line -->
          <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
          <path d="M6 14h12v8H6z" />
        }
        @case ('paw') {
          <!-- Pet paw print -->
          <path d="M12 14c-1.8 0-3.5 1.3-3.5 3.2 0 1.6 1.4 2.8 3.5 2.8s3.5-1.2 3.5-2.8c0-1.9-1.7-3.2-3.5-3.2z" />
          <circle cx="8" cy="10" r="1.5" fill="currentColor" />
          <circle cx="12" cy="7.5" r="1.5" fill="currentColor" />
          <circle cx="16" cy="10" r="1.5" fill="currentColor" />
        }
        @case ('search') {
          <!-- Search magnifying glass -->
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        }
        @case ('clipboard') {
          <!-- Clipboard / Step checklist -->
          <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M9 12l2 2 4-4M9 17h6" />
        }
        @case ('help-circle') {
          <!-- Question circle -->
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" stroke-width="2.5" />
        }
        @case ('check') {
          <polyline points="20 6 9 17 4 12" />
        }
        @case ('close') {
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        }
        @case ('calendar') {
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        }
        @case ('timer') {
          <!-- Stopwatch / Timer -->
          <circle cx="12" cy="14" r="8" />
          <line x1="12" y1="2" x2="12" y2="6" />
          <line x1="12" y1="14" x2="15" y2="11" />
        }
        @case ('currency') {
          <!-- Cash / Dollar bill -->
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M6 12h.01M18 12h.01" />
        }
      }
    </svg>
  `,
})
export class AppIconComponent {
  @Input({ required: true }) name!: IconName | string;
  @Input() class = 'w-5 h-5';

  get svgClass(): string {
    return `inline-block shrink-0 ${this.class}`;
  }
}
