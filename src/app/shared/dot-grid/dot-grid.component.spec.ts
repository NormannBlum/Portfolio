import { TestBed } from '@angular/core/testing';
import { DotGridComponent } from './dot-grid.component';

describe('DotGridComponent', () => {
  let matches: boolean;

  function create() {
    spyOn(window, 'matchMedia').and.callFake(
      () => Object.assign(new EventTarget(), { matches }) as unknown as MediaQueryList
    );
    const fixture = TestBed.createComponent(DotGridComponent);
    fixture.detectChanges();
    return {
      fixture,
      glow: fixture.nativeElement.querySelector('.glow') as HTMLElement,
    };
  }

  function movePointer(pointerType = 'mouse') {
    document.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 50, clientY: 70, pointerType })
    );
  }

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

  it('follows the mouse', async () => {
    matches = true;
    const { glow } = create();

    movePointer();
    await nextFrame();

    expect(glow).toHaveClass('is-visible');
    expect(glow.style.getPropertyValue('--x')).toBe('50px');
    expect(glow.style.getPropertyValue('--y')).toBe('70px');
  });

  it('ignores fingers on a touchscreen', () => {
    matches = true;
    const { glow } = create();

    movePointer('touch');

    expect(glow).not.toHaveClass('is-visible');
  });

  it('does not listen without a mouse or with reduced motion', () => {
    matches = false;
    const addListener = spyOn(document, 'addEventListener').and.callThrough();
    const { glow } = create();

    movePointer();

    expect(addListener.calls.allArgs().map(([type]) => type as string)).not.toContain(
      'pointermove'
    );
    expect(glow).not.toHaveClass('is-visible');
  });

  it('stops when it is destroyed', () => {
    matches = true;
    const { fixture, glow } = create();
    fixture.destroy();

    movePointer();

    expect(glow).not.toHaveClass('is-visible');
  });
});
