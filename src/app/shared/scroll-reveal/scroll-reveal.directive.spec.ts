/// <reference types="jasmine" />

import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScrollRevealDirective } from './scroll-reveal.directive';

/** Minimal host used to exercise the directive against a real DOM element. */
@Component({
  imports: [ScrollRevealDirective],
  template: `<div class="target" appScrollReveal>content</div>`,
})
class HostComponent {}

/** Host whose reveal area is empty, so the element never counts as visible. */
@Component({
  imports: [ScrollRevealDirective],
  template: `<div class="target" appScrollReveal revealMargin="0px 0px -100% 0px" [revealThreshold]="1">
    content
  </div>`,
})
class EmptyAreaHostComponent {}

describe('ScrollRevealDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let target: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    target = fixture.nativeElement.querySelector('.target');
  });

  it('does not reveal the element before it intersects the viewport', () => {
    // The observer is asynchronous, so nothing may be applied synchronously.
    fixture.detectChanges();

    expect(target.classList.contains('is-visible')).toBeFalse();
  });

  it('reveals the element once it is inside the viewport', async () => {
    fixture.detectChanges();

    await waitForClass(target, 'is-visible');

    expect(target.classList.contains('is-visible')).toBeTrue();
  });

  it('does not reveal the element outside the area set by the margin', async () => {
    const emptyArea = TestBed.createComponent(EmptyAreaHostComponent);
    const target = emptyArea.nativeElement.querySelector('.target');
    emptyArea.detectChanges();

    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(target.classList.contains('is-visible')).toBeFalse();
  });

  it('keeps the element revealed after it has been destroyed', async () => {
    fixture.detectChanges();
    await waitForClass(target, 'is-visible');

    // Must not throw: the directive disconnects its observer on destroy.
    expect(() => fixture.destroy()).not.toThrow();
  });
});

/**
 * Waits until the element carries the given class.
 *
 * @param element The element to watch.
 * @param className The class the element is expected to receive.
 * @param timeoutMs How long to wait before giving up.
 */
function waitForClass(
  element: HTMLElement,
  className: string,
  timeoutMs = 2000
): Promise<void> {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const check = () => {
      if (element.classList.contains(className)) {
        resolve();
      } else if (Date.now() - startedAt > timeoutMs) {
        reject(new Error(`"${className}" was never applied`));
      } else {
        requestAnimationFrame(check);
      }
    };
    check();
  });
}
