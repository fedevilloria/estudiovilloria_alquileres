import { Directive, ElementRef, inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appTeleportToBody]',
  standalone: true,
})
export class TeleportToBodyDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);
  private originalParent: Node | null = null;

  ngOnInit() {
    if (typeof document !== 'undefined') {
      const nativeEl = this.el.nativeElement;
      this.originalParent = nativeEl.parentNode;
      this.renderer.appendChild(document.body, nativeEl);
      this.renderer.setStyle(document.body, 'overflow', 'hidden');
    }
  }

  ngOnDestroy() {
    if (typeof document !== 'undefined') {
      const nativeEl = this.el.nativeElement;
      // Re-attach to original parent before Angular's view destruction cleans it up
      if (this.originalParent && nativeEl.parentNode !== this.originalParent) {
        this.renderer.appendChild(this.originalParent, nativeEl);
      }
      this.renderer.removeStyle(document.body, 'overflow');
    }
  }
}
