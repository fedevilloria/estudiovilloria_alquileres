import { Component, EventEmitter, Input, Output, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <div class="fixed inset-0 z-[9999] overflow-y-auto no-print">
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
          (click)="onClose()"
        ></div>

        <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
          <div
            class="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 w-full max-w-lg"
            [ngClass]="customWidth ? customWidth : 'sm:max-w-xl'"
          >
            <!-- Header -->
            <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 class="text-lg font-bold text-slate-900">{{ title }}</h3>
              <button
                (click)="onClose()"
                class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Content -->
            <div class="px-6 py-5 max-h-[80vh] overflow-y-auto">
              <ng-content></ng-content>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ModalComponent implements OnDestroy {
  private _isOpen = false;

  @Input()
  set isOpen(value: boolean) {
    this._isOpen = value;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = value ? 'hidden' : '';
    }
  }
  get isOpen(): boolean {
    return this._isOpen;
  }

  @Input() title = '';
  @Input() customWidth?: string;
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }

  ngOnDestroy() {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }
}
