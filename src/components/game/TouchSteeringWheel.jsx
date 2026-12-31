import React, { useEffect, useRef, useState } from 'react';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeDeltaRad(delta) {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Volante giratorio táctil 1:1 optimizado para móviles (iOS Safari / Android Chrome) y escritorio.
 * - Rastrea el dedo por `touch.identifier` en `window` con `{ passive: false }`:
 *   no pierde el giro al salir del círculo ni interfiere con Gas/Freno/Mano multi-touch.
 * - Seguimiento angular exacto 1:1 con la marca roja superior (sin saltos de 180° en el centro).
 * - Toque rápido en el centro del volante -> endereza a 0°.
 * - Rotación directa DOM a 60fps sin redondeos bruscos ni lag de re-render.
 */
export default function TouchSteeringWheel({
  getSteerDeg,
  maxSteerDeg = 38,
  maxVisualDeg = 360,
  badgeText = 'PM',
  showRoadDeg = false,
  onSteerChange,
  onDragChange,
  onInteractStart,
}) {
  const wheelElRef = useRef(null);
  const rotorSvgRef = useRef(null);
  const lockArcRef = useRef(null);
  const readoutRef = useRef(null);
  const [draggingUI, setDraggingUI] = useState(false);

  // Keep latest callbacks/props in refs so native window listeners never detach mid-drag
  const propsRef = useRef({
    getSteerDeg,
    maxSteerDeg,
    maxVisualDeg,
    showRoadDeg,
    onSteerChange,
    onDragChange,
    onInteractStart,
  });
  propsRef.current = {
    getSteerDeg,
    maxSteerDeg,
    maxVisualDeg,
    showRoadDeg,
    onSteerChange,
    onDragChange,
    onInteractStart,
  };

  const dragRef = useRef({
    active: false,
    mode: null, // 'touch' | 'mouse'
    touchId: null,
    lastAngle: 0,
    hasValidAngle: false,
    lastX: 0,
    lastY: 0,
    startTime: 0,
    startedInCenter: false,
    movedDist: 0,
    lastTouchAt: 0,
  });

  // 60fps direct DOM sync for buttery-smooth wheel rotation + lock-progress arc
  useEffect(() => {
    let rafId = 0;
    let lastVisualStr = '';
    let lastReadoutStr = '';
    let lastArcKey = '';

    const updateVisuals = () => {
      const { getSteerDeg: readDeg, maxSteerDeg: maxDeg, maxVisualDeg: maxVis, showRoadDeg: showRoad } =
        propsRef.current;
      const steerDeg = Number(readDeg?.() || 0);
      const safeMax = Math.max(1, maxDeg);
      const norm = clamp(steerDeg / safeMax, -1, 1);
      const visualDeg = norm * maxVis;

      const visualStr = visualDeg.toFixed(1);
      if (visualStr !== lastVisualStr && rotorSvgRef.current) {
        lastVisualStr = visualStr;
        rotorSvgRef.current.style.transform = `rotate(${visualStr}deg)`;
      }

      // Subtle lock-progress arc around the outer ring (radius 56 in 120x120 viewBox, circumference ~351.86)
      const arcKey = `${Math.round(norm * 100)}`;
      if (arcKey !== lastArcKey && lockArcRef.current) {
        lastArcKey = arcKey;
        const absNorm = Math.abs(norm);
        const maxArcLen = 152; // ~43% of ring on each side
        const len = absNorm * maxArcLen;
        if (absNorm < 0.015) {
          lockArcRef.current.style.opacity = '0';
          lockArcRef.current.setAttribute('stroke-dasharray', '0 400');
        } else {
          lockArcRef.current.style.opacity = '1';
          lockArcRef.current.setAttribute('stroke-dasharray', `${len.toFixed(1)} 400`);
          // Draw clockwise for right turn, mirror horizontally for left turn
          lockArcRef.current.setAttribute(
            'transform',
            norm >= 0 ? 'rotate(-90 60 60)' : 'translate(120 0) scale(-1 1) rotate(-90 60 60)',
          );
        }
      }

      const vInt = Math.round(visualDeg);
      const rInt = Math.round(steerDeg);
      const readoutStr = showRoad
        ? `${vInt > 0 ? `+${vInt}°` : `${vInt}°`} (${rInt > 0 ? `+${rInt}°` : `${rInt}°`})`
        : `${vInt > 0 ? `+${vInt}°` : `${vInt}°`}`;
      if (readoutStr !== lastReadoutStr && readoutRef.current) {
        lastReadoutStr = readoutStr;
        readoutRef.current.textContent = readoutStr;
      }

      rafId = window.requestAnimationFrame(updateVisuals);
    };

    rafId = window.requestAnimationFrame(updateVisuals);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Native non-passive touch + mouse listeners for glitch-free mobile multi-touch
  useEffect(() => {
    const el = wheelElRef.current;
    if (!el) return undefined;

    const getCenterAndRadius = () => {
      const rect = el.getBoundingClientRect();
      return {
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        radius: Math.max(40, Math.min(rect.width, rect.height) / 2),
      };
    };

    const startDrag = (mode, touchId, clientX, clientY) => {
      const { cx, cy, radius } = getCenterAndRadius();
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const hubRadius = radius * 0.3;

      dragRef.current.active = true;
      dragRef.current.mode = mode;
      dragRef.current.touchId = touchId;
      dragRef.current.lastX = clientX;
      dragRef.current.lastY = clientY;
      dragRef.current.startTime = performance.now();
      dragRef.current.startedInCenter = dist <= radius * 0.36;
      dragRef.current.movedDist = 0;
      dragRef.current.hasValidAngle = dist >= hubRadius;
      dragRef.current.lastAngle = Math.atan2(dy, dx);

      setDraggingUI(true);
      propsRef.current.onDragChange?.(true);
      propsRef.current.onInteractStart?.();
    };

    const moveDrag = (clientX, clientY) => {
      const d = dragRef.current;
      if (!d.active) return;

      const { cx, cy, radius } = getCenterAndRadius();
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const hubRadius = radius * 0.28;

      const stepX = clientX - d.lastX;
      const stepY = clientY - d.lastY;
      d.movedDist += Math.hypot(stepX, stepY);

      let wheelDegDelta = 0;
      if (dist >= hubRadius) {
        const ang = Math.atan2(dy, dx);
        if (d.hasValidAngle) {
          const deltaRad = clamp(normalizeDeltaRad(ang - d.lastAngle), -0.85, 0.85);
          wheelDegDelta = (deltaRad * 180) / Math.PI;
        }
        d.lastAngle = ang;
        d.hasValidAngle = true;
      } else {
        // Finger crossed near the hub: avoid 180° atan2 flip with gentle horizontal nudge
        wheelDegDelta = clamp((stepX / Math.max(24, radius * 0.7)) * 42, -22, 22);
        d.hasValidAngle = false;
      }

      d.lastX = clientX;
      d.lastY = clientY;

      if (Math.abs(wheelDegDelta) > 0.01) {
        const { getSteerDeg: readDeg, maxSteerDeg: maxDeg, maxVisualDeg: maxVis, onSteerChange: apply } =
          propsRef.current;
        const currentSteer = Number(readDeg?.() || 0);
        const roadDelta = (wheelDegDelta / Math.max(60, maxVis)) * maxDeg;
        const nextSteer = clamp(currentSteer + roadDelta, -maxDeg, maxDeg);
        apply?.(nextSteer);
      }
    };

    const endDrag = (allowCenterTap = true) => {
      const d = dragRef.current;
      if (!d.active) return;
      const isQuickCenterTap =
        allowCenterTap &&
        d.startedInCenter &&
        d.movedDist < 12 &&
        performance.now() - d.startTime < 280;

      d.active = false;
      d.mode = null;
      d.touchId = null;
      d.hasValidAngle = false;

      setDraggingUI(false);
      propsRef.current.onDragChange?.(false);

      if (isQuickCenterTap) {
        propsRef.current.onSteerChange?.(0);
      }
    };

    const findTouchById = (touchList, id) => {
      for (let i = 0; i < touchList.length; i += 1) {
        if (touchList[i].identifier === id) return touchList[i];
      }
      return null;
    };

    const onTouchStart = (e) => {
      dragRef.current.lastTouchAt = performance.now();
      if (e.cancelable) e.preventDefault();
      // Only claim the first finger that touches the wheel; keep other fingers free for pedals!
      if (dragRef.current.active && dragRef.current.mode === 'touch') return;
      const touch = e.changedTouches?.[0];
      if (!touch) return;
      startDrag('touch', touch.identifier, touch.clientX, touch.clientY);
    };

    const onWindowTouchMove = (e) => {
      const d = dragRef.current;
      if (!d.active || d.mode !== 'touch') return;
      const touch = findTouchById(e.touches, d.touchId) || findTouchById(e.changedTouches, d.touchId);
      if (!touch) return;
      if (e.cancelable) e.preventDefault();
      moveDrag(touch.clientX, touch.clientY);
    };

    const onWindowTouchEnd = (e) => {
      const d = dragRef.current;
      if (!d.active || d.mode !== 'touch') return;
      const ended = findTouchById(e.changedTouches, d.touchId);
      const stillActive = findTouchById(e.touches, d.touchId);
      if (ended || !stillActive) {
        endDrag(e.type !== 'touchcancel');
      }
    };

    const onMouseDown = (e) => {
      if (e.button !== 0) return;
      // Ignore synthetic mouse events fired right after touch on mobile browsers
      if (performance.now() - dragRef.current.lastTouchAt < 650) return;
      e.preventDefault();
      startDrag('mouse', null, e.clientX, e.clientY);
    };

    const onWindowMouseMove = (e) => {
      if (!dragRef.current.active || dragRef.current.mode !== 'mouse') return;
      e.preventDefault();
      moveDrag(e.clientX, e.clientY);
    };

    const onWindowMouseUp = () => {
      if (!dragRef.current.active || dragRef.current.mode !== 'mouse') return;
      endDrag(true);
    };

    const onBlurOrHidden = () => {
      if (document.hidden || !document.hasFocus()) {
        endDrag(false);
      }
    };

    const preventContext = (e) => e.preventDefault();

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    el.addEventListener('mousedown', onMouseDown);
    el.addEventListener('contextmenu', preventContext);

    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
    window.addEventListener('touchend', onWindowTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onWindowTouchEnd, { passive: true });
    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
    window.addEventListener('blur', onBlurOrHidden);
    document.addEventListener('visibilitychange', onBlurOrHidden);

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('mousedown', onMouseDown);
      el.removeEventListener('contextmenu', preventContext);

      window.removeEventListener('touchmove', onWindowTouchMove);
      window.removeEventListener('touchend', onWindowTouchEnd);
      window.removeEventListener('touchcancel', onWindowTouchEnd);
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', onWindowMouseUp);
      window.removeEventListener('blur', onBlurOrHidden);
      document.removeEventListener('visibilitychange', onBlurOrHidden);

      if (dragRef.current.active) {
        dragRef.current.active = false;
        propsRef.current.onDragChange?.(false);
      }
    };
  }, []);

  return (
    <div className="game-wheel-dock">
      <div
        ref={wheelElRef}
        data-touch-wheel="true"
        className={`game-rotary-wheel ${draggingUI ? 'is-dragging' : ''}`}
        role="slider"
        aria-label="Volante giratorio táctil (toca el centro para centrar a 0°)"
        aria-valuemin={-maxVisualDeg}
        aria-valuemax={maxVisualDeg}
        tabIndex={0}
      >
        {/* Fixed outer halo + warm amber lock-progress ring */}
        <svg viewBox="0 0 120 120" className="game-wheel-halo-svg" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r="56"
            fill="none"
            stroke={draggingUI ? 'rgba(242, 184, 36, 0.42)' : 'rgba(255, 253, 249, 0.16)'}
            strokeWidth="2.4"
          />
          <circle
            ref={lockArcRef}
            cx="60"
            cy="60"
            r="56"
            fill="none"
            stroke="#F2B824"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeDasharray="0 400"
            style={{ opacity: 0 }}
            transform="rotate(-90 60 60)"
          />
        </svg>

        {/* Rotating steering wheel rim, rally top stripe & spokes */}
        <svg ref={rotorSvgRef} viewBox="0 0 120 120" className="game-wheel-svg" aria-hidden="true">
          <circle cx="60" cy="60" r="47" fill="rgba(16, 18, 24, 0.82)" stroke="#DCE1EA" strokeWidth="9.5" />
          <circle cx="60" cy="60" r="47" fill="none" stroke="rgba(20, 24, 32, 0.55)" strokeWidth="2" />
          {/* Top red JDM rally center tape */}
          <path d="M 52 13 A 47 47 0 0 1 68 13" fill="none" stroke="#F04E32" strokeWidth="10.5" strokeLinecap="round" />
          {/* 3 Metallic spokes */}
          <line x1="18" y1="60" x2="102" y2="60" stroke="#9FA6B2" strokeWidth="8" strokeLinecap="round" />
          <line x1="60" y1="60" x2="60" y2="103" stroke="#9FA6B2" strokeWidth="8.5" strokeLinecap="round" />
          {/* Center horn cap (tap to center 0°) */}
          <circle cx="60" cy="60" r="17" fill="#1E232D" stroke="#F2B824" strokeWidth="2.4" />
          <text
            x="60"
            y="63"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="8.5"
            fontWeight="800"
            fill="#F2B824"
          >
            {badgeText}
          </text>
        </svg>
      </div>
      <span ref={readoutRef} className="game-wheel-readout">
        {showRoadDeg ? '0° (0°)' : '0°'}
      </span>
    </div>
  );
}
