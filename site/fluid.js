// Motion primitives, after Apple's fluid-interface rules: things move with a spring that starts
// from where they are and how fast they are going, follow the pointer 1:1 from where they were
// grabbed, resist past their limits, and can be caught at any moment. With reduced motion a
// spring jumps straight to where it was going.
"use strict";

(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduced.matches;

  // A spring in Apple's terms. Damping 1 settles without overshoot; below 1 it bounces.
  // Response is how quickly it gets there, in seconds. Returns a function that stops it.
  const spring = ({ from, to, velocity = 0, damping = 1, response = 0.4, frame, rest }) => {
    if (still()) { frame(to, 0); rest?.(); return () => {}; }
    const stiffness = (2 * Math.PI / response) ** 2, friction = (4 * Math.PI * damping) / response;
    let x = from, v = velocity, last = performance.now(), id = 0;
    const step = (now) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 1 / 30);
      last = now;
      v += (-stiffness * (x - to) - friction * v) * dt;
      x += v * dt;
      if (Math.abs(x - to) < 0.5 && Math.abs(v) < 10) { x = to; v = 0; }
      frame(x, v);
      if (x === to) rest?.();
      else id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  };

  // Past a limit, follow less and less: soft, never a wall.
  const resist = (over, span) => (over * span * 0.55) / (span + 0.55 * Math.abs(over));

  // Where a throw coasts to, with scroll-like deceleration (0.998 per millisecond).
  const coast = (at, velocity) => at + (velocity / 1000) * (0.998 / (1 - 0.998));

  // Follows a pointer from the point it was grabbed. `start` returns the current position,
  // `move` takes the wanted one and returns where it went, and `release` gets the speed over
  // the last 100 ms (0 if the gesture paused, or if the browser cancelled it).
  const drag = (handle, axis, { start, move, release }) => {
    handle.addEventListener("pointerdown", (down) => {
      if (down.button !== 0 || down.target.closest("button, a")) return; // let controls inside the handle be clicked
      down.preventDefault(); // no text selection or native drag stealing the gesture
      handle.setPointerCapture(down.pointerId);
      const from = start();
      const grab = down[axis] - from;
      const trail = [[down.timeStamp, from]];
      const gesture = new AbortController();
      const { signal } = gesture;
      handle.addEventListener("pointermove", (event) => {
        trail.push([event.timeStamp, move(event[axis] - grab)]);
        if (trail.length > 5) trail.shift();
      }, { signal });
      const end = (up) => {
        gesture.abort();
        const recent = up.type === "pointerup" ? trail.filter(([t]) => up.timeStamp - t <= 100) : [];
        const [t0, p0] = recent[0] ?? [0, 0], [t1, p1] = recent[recent.length - 1] ?? [0, 0];
        release(t1 > t0 ? ((p1 - p0) / (t1 - t0)) * 1000 : 0);
      };
      handle.addEventListener("pointerup", end, { signal });
      handle.addEventListener("pointercancel", end, { signal });
    });
  };

  window.Fluid = Object.freeze({ spring, resist, coast, drag, still });
})();
