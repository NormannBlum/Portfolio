import {
  AfterViewInit,
  Directive,
  ElementRef,
  Input,
  OnDestroy,
} from '@angular/core';

/**
 * `ScrollRevealDirective` adds a CSS marker class to its host element as soon as
 * the element scrolls into the viewport. CSS transitions defined for that class
 * then run as a scroll-triggered reveal animation.
 *
 * The directive degrades gracefully. When the visitor prefers reduced motion, or
 * when `IntersectionObserver` is not available, the class is applied right away
 * so the content is always visible and never depends on the animation running.
 *
 * @example
 * ```html
 * <div class="arrow-left-container" appScrollReveal>...</div>
 * ```
 */
@Directive({
    selector: '[appScrollReveal]'
})
export class ScrollRevealDirective implements AfterViewInit, OnDestroy {
  /** CSS class applied to the host element once it has become visible. */
  private static readonly VISIBLE_CLASS = 'is-visible';

  /** Fraction of the element that must be visible before it is revealed (0 to 1). */
  @Input() revealThreshold = 0.35;

  /**
   * Grows or shrinks the area of the screen that counts as visible, written like a
   * CSS margin. `-20% 0px` leaves out the top and bottom fifth.
   */
  @Input() revealMargin = '0px';

  /** Whether the element is revealed only once instead of on every re-entry. */
  @Input() revealOnce = true;

  /** Observer watching the host element, absent when the reveal happened immediately. */
  private observer?: IntersectionObserver;

  /**
   * Creates an instance of ScrollRevealDirective.
   * @param elementRef Reference to the host element the directive is applied to.
   */
  constructor(private elementRef: ElementRef<HTMLElement>) {}

  /**
   * Starts observing the host element, or reveals it immediately when animating
   * is either unwanted or unsupported.
   */
  ngAfterViewInit() {
    if (this.prefersReducedMotion() || !this.supportsObserver()) {
      this.setRevealed(true);
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => this.handleIntersection(entries),
      { threshold: this.revealThreshold, rootMargin: this.revealMargin }
    );
    this.observer.observe(this.elementRef.nativeElement);
  }

  /** Disconnects the observer so the directive leaves nothing behind. */
  ngOnDestroy() {
    this.observer?.disconnect();
  }

  /**
   * Reveals the element when it enters the viewport and stops observing once the
   * reveal is meant to happen a single time.
   *
   * @param entries The intersection entries reported for the host element.
   */
  private handleIntersection(entries: IntersectionObserverEntry[]) {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        this.setRevealed(true);
        if (this.revealOnce) {
          this.observer?.disconnect();
        }
      } else if (!this.revealOnce) {
        this.setRevealed(false);
      }
    }
  }

  /**
   * Adds or removes the marker class on the host element.
   * @param revealed Whether the element should be marked as visible.
   */
  private setRevealed(revealed: boolean) {
    this.elementRef.nativeElement.classList.toggle(
      ScrollRevealDirective.VISIBLE_CLASS,
      revealed
    );
  }

  /** Checks whether the visitor asked the system to reduce motion. */
  private prefersReducedMotion(): boolean {
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /** Checks whether the browser provides `IntersectionObserver`. */
  private supportsObserver(): boolean {
    return typeof IntersectionObserver !== 'undefined';
  }
}
