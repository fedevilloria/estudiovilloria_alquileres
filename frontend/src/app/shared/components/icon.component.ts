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
  host: {
    '[class]': 'hostClasses',
    'style': 'display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; line-height: 0;',
  },
  template: `
    <svg
      class="w-full h-full block pointer-events-none"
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
          <!-- Bed (perfectly centered X=12, Y=12) -->
          <path d="M2 9v11M22 13v7M2 17h20M2 13h18a2 2 0 002-2V9a2 2 0 00-2-2H4a2 2 0 00-2 2v4z" />
          <path d="M6 9h4a1 1 0 011 1v3H5v-3a1 1 0 011-1z" />
        }
        @case ('bath') {
          <!-- Bath / Shower (centered X=12, Y=12) -->
          <path d="M4 11h16a1 1 0 011 1v4a4 4 0 01-4 4H7a4 4 0 01-4-4v-4a1 1 0 011-1z" />
          <path d="M6 11V5a2 2 0 012-2h3a1 1 0 011 1v1" />
          <path d="M5 20l-1 2M19 20l1 2" />
        }
        @case ('area') {
          <!-- Square Area / Dimension corners (centered X=12, Y=12) -->
          <path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2" />
          <path d="M7 17l10-10M17 11V7h-4M7 13v4h4" />
        }
        @case ('phone') {
          <!-- Telephone receiver (centered X=12, Y=12) -->
          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
        }
        @case ('mail') {
          <!-- Envelope (centered X=12, Y=12) -->
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 7l9 6 9-6" />
        }
        @case ('contract') {
          <!-- Contract / Legal document (centered X=12, Y=12) -->
          <path d="M15 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7z" />
          <path d="M14 2v5h5M8 12h8M8 16h6" />
        }
        @case ('card') {
          <!-- Credit card (centered X=12, Y=12) -->
          <rect x="2" y="5" width="20" height="14" rx="2.5" />
          <path d="M2 10h20M6 15h3M11 15h4" />
        }
        @case ('wrench') {
          <!-- Wrench / Tool (centered X=12, Y=12) -->
          <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
        }
        @case ('receipt') {
          <!-- Receipt with zigzag bottom (centered X=12, Y=12) -->
          <path d="M4 2v19l2.5-1.5 2.5 1.5 2.5-1.5 2.5 1.5 2.5-1.5 2.5 1.5 2.5-1.5 1.5.9V2a1 1 0 00-1-1H5a1 1 0 00-1 1z" />
          <path d="M8 6h8M8 10h8M8 14h5" />
        }
        @case ('users') {
          <!-- Users group (centered X=12, Y=12) -->
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        }
        @case ('hourglass') {
          <!-- Hourglass (centered X=12, Y=12) -->
          <path d="M5 2h14M5 22h14" />
          <path d="M6 2v4a7 7 0 004 6 7 7 0 00-4 6v4" />
          <path d="M18 2v4a7 7 0 01-4 6 7 7 0 014 6v4" />
        }
        @case ('chart-up') {
          <!-- Trending Up Chart (centered X=12, Y=12) -->
          <path d="M23 6l-9.5 9.5-5-5L1 18" />
          <path d="M17 6h6v6" />
        }
        @case ('alert-triangle') {
          <!-- Alert triangle (centered X=12, Y=12) -->
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" stroke-width="2.5" />
        }
        @case ('alert-circle') {
          <!-- Alert circle (centered X=12, Y=12) -->
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" stroke-width="2.5" />
        }
        @case ('paperclip') {
          <!-- Paperclip (centered X=12, Y=12) -->
          <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
        }
        @case ('lightbulb') {
          <!-- Lightbulb (centered X=12, Y=12) -->
          <path d="M9 18h6M10 22h4" />
          <path d="M12 2a7 7 0 00-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 001 1h6a1 1 0 001-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 00-7-7z" />
        }
        @case ('building') {
          <!-- Complex / Building (Icons8 style with clean square windows and door, centered at X=12, Y=12) -->
          <rect x="4" y="2.5" width="16" height="19" rx="2" />
          <path d="M9.5 21.5v-3.5h5v3.5" />
          <rect x="7.5" y="5.5" width="3" height="2.5" rx="0.5" />
          <rect x="13.5" y="5.5" width="3" height="2.5" rx="0.5" />
          <rect x="7.5" y="9.5" width="3" height="2.5" rx="0.5" />
          <rect x="13.5" y="9.5" width="3" height="2.5" rx="0.5" />
          <rect x="7.5" y="13.5" width="3" height="2.5" rx="0.5" />
          <rect x="13.5" y="13.5" width="3" height="2.5" rx="0.5" />
        }
        @case ('door') {
          <!-- Door / Unit / Apartment (centered X=12, Y=12) -->
          <rect x="5" y="2" width="14" height="20" rx="1.5" />
          <path d="M5 22h14" />
          <circle cx="15" cy="12" r="1.25" fill="currentColor" />
        }
        @case ('bell') {
          <!-- Notification Bell (centered X=12, Y=12) -->
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 01-3.46 0" />
        }
        @case ('settings') {
          <!-- Settings / Cog (centered X=12, Y=12) -->
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
        }
        @case ('sparkles') {
          <!-- Sparkles / Star (centered X=12, Y=12) -->
          <path d="M12 2l2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4z" />
          <path d="M19 16l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" />
        }
        @case ('star') {
          <!-- Classic Star (centered X=12, Y=12) -->
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        }
        @case ('pencil') {
          <!-- Edit pencil (centered X=12, Y=12) -->
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
        }
        @case ('printer') {
          <!-- Printer (centered X=12, Y=12) -->
          <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
          <path d="M6 14h12v8H6z" />
        }
        @case ('paw') {
          <!-- Pet paw print (centered X=12, Y=12) -->
          <path d="M12 14c-1.8 0-3.5 1.3-3.5 3.2 0 1.6 1.4 2.8 3.5 2.8s3.5-1.2 3.5-2.8c0-1.9-1.7-3.2-3.5-3.2z" />
          <circle cx="8" cy="10" r="1.5" fill="currentColor" />
          <circle cx="12" cy="7.5" r="1.5" fill="currentColor" />
          <circle cx="16" cy="10" r="1.5" fill="currentColor" />
        }
        @case ('search') {
          <!-- Search magnifying glass (centered X=12, Y=12) -->
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        }
        @case ('clipboard') {
          <!-- Clipboard / Step checklist (centered X=12, Y=12) -->
          <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M9 12l2 2 4-4M9 17h6" />
        }
        @case ('help-circle') {
          <!-- Question circle (centered X=12, Y=12) -->
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" stroke-width="2.5" />
        }
        @case ('check') {
          <!-- Checkmark (centered X=12, Y=12) -->
          <polyline points="20 6 9 17 4 12" />
        }
        @case ('close') {
          <!-- X Close (centered X=12, Y=12) -->
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        }
        @case ('calendar') {
          <!-- Calendar (centered X=12, Y=12) -->
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        }
        @case ('timer') {
          <!-- Clock Timer (perfectly centered X=12, Y=12) -->
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 15" />
        }
        @case ('currency') {
          <!-- Cash bill (centered X=12, Y=12) -->
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M6 12h.01M18 12h.01" />
        }
      }
    </svg>
  `,
  styles: [`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: middle;
      line-height: 0;
      flex-shrink: 0;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `],
})
export class AppIconComponent {
  @Input({ required: true }) name!: IconName | string;
  @Input() class = '';

  get hostClasses(): string {
    const hasSize = this.class.includes('w-') || this.class.includes('h-');
    const defaultSize = hasSize ? '' : 'w-5 h-5';
    return `inline-flex items-center justify-center shrink-0 align-middle ${defaultSize} ${this.class}`.trim();
  }
}
