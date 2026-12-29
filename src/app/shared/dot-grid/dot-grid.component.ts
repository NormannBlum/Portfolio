import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  NgZone,
  OnDestroy,
  viewChild,
} from '@angular/core';

/** Only devices with a mouse, and only if the visitor allows motion. */
const GLOW_QUERY =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * `DotGridComponent` colors the dots of the page background green around the
 * mouse pointer.
 *
 * A small element follows the pointer and shows the same grid in green. It lives
 * in page coordinates, so its dots stay on the grid while the page scrolls.
 */
@Component({
    selector: 'app-dot-grid',
    template: '<div #glow class="glow"></div>',
    styleUrl: './dot-grid.component.scss',
    host: { 'aria-hidden': 'true' }
})
export class DotGridComponent implements AfterViewInit, OnDestroy {
  private zone = inject(NgZone);
  private glow = viewChild.required<ElementRef<HTMLElement>>('glow');

  private readonly media = matchMedia(GLOW_QUERY);

  /** Removes the pointer listeners, absent while the effect is off. */
  private listeners?: AbortController;

  /** The scheduled frame, absent when no update is pending. */
  private frame?: number;

  /** Last known pointer position in the window. */
  private pointer = { x: 0, y: 0 };

  /** Starts the effect outside of Angular, so moving the mouse never triggers change detection. */
  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      this.media.addEventListener('change', this.updateListeners);
      this.updateListeners();
    });
  }

  /** Removes all listeners. */
  ngOnDestroy() {
    this.media.removeEventListener('change', this.updateListeners);
    this.stop();
  }

  /** Turns the effect on or off, also when the system setting changes later. */
  private updateListeners = () => {
    this.stop();
    if (this.media.matches) this.start();
  };

  private start() {
    this.listeners = new AbortController();
    const options = { passive: true, signal: this.listeners.signal };

    document.addEventListener('pointermove', this.onPointerMove, options);
    document.addEventListener('scroll', this.requestMove, options);
    document.documentElement.addEventListener(
      'pointerleave',
      () => this.setVisible(false),
      options
    );
  }

  private stop() {
    this.listeners?.abort();
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.setVisible(false);
  }

  private onPointerMove = (event: PointerEvent) => {
    // Laptops with a touchscreen also report fingers.
    if (event.pointerType !== 'mouse') return;

    this.pointer = { x: event.clientX, y: event.clientY };
    this.setVisible(true);
    this.requestMove();
  };

  /** Moves the glow at most once per frame, however many events arrive. */
  private requestMove = () => {
    this.frame ??= requestAnimationFrame(() => {
      this.frame = undefined;
      const { style } = this.glow().nativeElement;
      style.setProperty('--x', `${Math.round(this.pointer.x + window.scrollX)}px`);
      style.setProperty('--y', `${Math.round(this.pointer.y + window.scrollY)}px`);
    });
  };

  private setVisible(visible: boolean) {
    this.glow().nativeElement.classList.toggle('is-visible', visible);
  }
}
