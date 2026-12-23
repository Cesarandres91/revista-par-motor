import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Flame, Gauge, Play, Sparkles, Square } from 'lucide-react';
import {
  ENGINE_CHARACTERS,
  computeDynoCurve,
  evaluateTorqueShapeAtRpm,
} from '../../data/projectGarageData';
import { drawCarStudioPreview, subscribeCarSpritesReady } from '../../utils/carBodyRenderer';
import { workshopAudio } from '../../utils/workshopAudio';

export default function DynoRoomPanel({
  spec,
  stockSpec,
  isOwned,
  cash = 0,
  unlockedCharacters = ['balanced_oem'],
  onBuyOrEquipCharacter,
}) {
  const chartCanvasRef = useRef(null);
  const rollerCanvasRef = useRef(null);
  const rafRef = useRef(null);

  const [isRunningPull, setIsRunningPull] = useState(false);
  const [liveTelemetry, setLiveTelemetry] = useState(null);
  const [spriteTick, setSpriteTick] = useState(0);

  const stockDyno = useMemo(() => computeDynoCurve(stockSpec), [stockSpec]);
  const currentDyno = useMemo(() => computeDynoCurve(spec), [spec]);

  useEffect(() => {
    return subscribeCarSpritesReady(() => setSpriteTick((t) => t + 1));
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      workshopAudio.silenceEngine();
    };
  }, []);

  const drawDynoChart = (sweepRpm = null) => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Fondo técnico oscuro estilo banco Dynojet
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, w, h);

    const padL = 44;
    const padR = 44;
    const padT = 22;
    const padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const minRpm = 1200;
    const maxRpm = Math.max(7500, Math.ceil(Math.max(spec.redlineRpm, stockSpec.redlineRpm) / 500) * 500);
    const maxVal = Math.max(
      240,
      Math.ceil(
        Math.max(currentDyno.peakNm, currentDyno.peakHp, stockDyno.peakNm, stockDyno.peakHp) / 40,
      ) *
        40 +
        25,
    );

    const xOf = (rpm) => padL + ((rpm - minRpm) / Math.max(1, maxRpm - minRpm)) * plotW;
    const yOf = (val) => padT + plotH - (val / maxVal) * plotH;

    // Grilla horizontal (Par Nm / Potencia CV)
    ctx.font = '700 10px "JetBrains Mono", monospace';
    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
      const val = Math.round((maxVal / ySteps) * i);
      const y = yOf(val);
      ctx.strokeStyle = i === 0 ? 'rgba(148, 163, 184, 0.35)' : 'rgba(148, 163, 184, 0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();

      ctx.fillStyle = '#F2B824';
      ctx.textAlign = 'right';
      ctx.fillText(`${val}`, padL - 6, y + 3);

      ctx.fillStyle = '#FF6B4A';
      ctx.textAlign = 'left';
      ctx.fillText(`${val}`, w - padR + 6, y + 3);
    }

    // Grilla vertical de RPM
    ctx.textAlign = 'center';
    for (let rpm = 1500; rpm <= maxRpm; rpm += 1000) {
      const x = xOf(rpm);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(`${(rpm / 1000).toFixed(1)}k`, x, h - 9);
    }

    // Línea vertical de corte de inyección (Redline)
    const redX = xOf(spec.redlineRpm);
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(redX, padT);
    ctx.lineTo(redX, padT + plotH);
    ctx.stroke();
    ctx.restore();

    const strokeCurve = (pts, key, color, width, dashed = false, limitRpm = Infinity) => {
      const filtered = pts.filter((p) => p.rpm <= limitRpm);
      if (filtered.length < 2) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      filtered.forEach((p, idx) => {
        const px = xOf(p.rpm);
        const py = yOf(p[key]);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    };

    // 1. Curvas Stock de referencia (punteadas)
    strokeCurve(stockDyno.points, 'torqueNm', 'rgba(242, 184, 36, 0.32)', 1.5, true);
    strokeCurve(stockDyno.points, 'powerHp', 'rgba(255, 107, 74, 0.32)', 1.5, true);

    // 2. Curvas actuales del proyecto (completas o trazándose en vivo durante la tirada!)
    const activeLimit = sweepRpm != null ? sweepRpm : Infinity;
    strokeCurve(currentDyno.points, 'torqueNm', '#F2B824', 2.6, false, activeLimit);
    strokeCurve(currentDyno.points, 'powerHp', '#FF5E3A', 2.8, false, activeLimit);

    // 3. Marcadores de pico cuando la curva está visible
    if (sweepRpm == null || sweepRpm >= currentDyno.peakNmRpm) {
      const nx = xOf(currentDyno.peakNmRpm);
      const ny = yOf(currentDyno.peakNm);
      ctx.fillStyle = '#F2B824';
      ctx.beginPath();
      ctx.arc(nx, ny, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (sweepRpm == null || sweepRpm >= currentDyno.peakHpRpm) {
      const hx = xOf(currentDyno.peakHpRpm);
      const hy = yOf(currentDyno.peakHp);
      ctx.fillStyle = '#FF5E3A';
      ctx.beginPath();
      ctx.arc(hx, hy, 4.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Cursor láser en vivo durante la tirada en rodillos
    if (sweepRpm != null) {
      const cx = xOf(sweepRpm);
      ctx.save();
      ctx.strokeStyle = 'rgba(79, 209, 255, 0.88)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, padT + plotH);
      ctx.stroke();
      ctx.restore();
    }

    // Leyenda superior integrada
    ctx.font = '700 10px "Inter", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F2B824';
    ctx.fillText('━━ Par (Nm)', padL + 6, padT + 12);
    ctx.fillStyle = '#FF5E3A';
    ctx.fillText('━━ Potencia (CV)', padL + 84, padT + 12);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.78)';
    ctx.fillText('┈┈ Línea Base Stock', padL + 188, padT + 12);
  };

  // Redibujar en reposo cuando cambia el auto, carácter de motor, mejoras o sprites
  useEffect(() => {
    if (isRunningPull) return;
    drawDynoChart(null);
    if (rollerCanvasRef.current) {
      drawCarStudioPreview(rollerCanvasRef.current, spec, {
        steerDeg: 0,
        headlightsOn: true,
        backfireAlpha: 0,
        rollerPhase: 0,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec, stockSpec, spriteTick, isRunningPull]);

  const stopDynoPull = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    workshopAudio.silenceEngine();
    setIsRunningPull(false);
    setLiveTelemetry(null);
  };

  const startDynoPull = () => {
    if (isRunningPull) {
      stopDynoPull();
      return;
    }

    setIsRunningPull(true);
    const startMs = performance.now();
    const pullDurationSec = 3.7;
    const coastDurationSec = 0.75;
    const startRpm = 1200;
    const targetRedline = spec.redlineRpm;
    let rollerPhase = 0;
    let lastTs = startMs;
    let poppedCut = false;
    let poppedOverrun = false;
    let spool = 0;

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const elapsed = (now - startMs) / 1000;

      if (elapsed <= pullDurationSec) {
        const p = elapsed / pullDurationSec;
        // Curva realista de aceleración en 3ª sobre rodillos inerciales
        const eased = Math.pow(p, 0.92);
        const rpm = Math.round(startRpm + (targetRedline - startRpm) * eased);

        if (spec.turboLagSec > 0.05) {
          const spoolRate = rpm > 3300 ? 1 / spec.turboLagSec : 0.45 / spec.turboLagSec;
          spool = Math.min(1, spool + dt * spoolRate);
        } else {
          spool = spec.engineCharacterId === 'supercharger_mid' ? 0.85 : 0;
        }

        const shape = evaluateTorqueShapeAtRpm(rpm, spec);
        const basePeakNm = (spec.baseTorqueNm || 170) * (spec.rawHpMul || 1);
        const lagFactor = spec.turboLagSec > 0.1 ? 0.82 + 0.18 * spool : 1;
        const instantNm = Math.round(basePeakNm * shape * lagFactor);
        const instantHp = Math.round((instantNm * rpm) / 7023.5);

        rollerPhase += dt * (rpm / 520);
        workshopAudio.updateEngine({
          rpm,
          throttle: 0.96,
          ignitionState: 'RUN',
          turboBoost: spec.hasTurboWhistle ? spool : 0,
          revCut: p > 0.97,
        });

        setLiveTelemetry({
          phase: 'TIRADA EN 3ª A FONDO',
          rpm,
          nm: instantNm,
          hp: instantHp,
          boostBar:
            spec.engineCharacterId === 'big_turbo'
              ? (spool * (1.25 + (spec.fineTune?.boostMapPct || 0) * 0.015)).toFixed(2)
              : spec.engineCharacterId === 'supercharger_mid'
                ? '0.65'
                : null,
        });

        drawDynoChart(rpm);
        if (rollerCanvasRef.current) {
          drawCarStudioPreview(rollerCanvasRef.current, spec, {
            steerDeg: 0,
            headlightsOn: true,
            backfireAlpha: p > 0.97 ? 0.75 : 0,
            rollerPhase,
          });
        }
        rafRef.current = requestAnimationFrame(step);
      } else if (elapsed <= pullDurationSec + coastDurationSec) {
        if (!poppedCut) {
          poppedCut = true;
          workshopAudio.playExhaustPop();
        }
        const cp = (elapsed - pullDurationSec) / coastDurationSec;
        if (!poppedOverrun && cp > 0.28) {
          poppedOverrun = true;
          workshopAudio.playExhaustPop();
        }
        const coastRpm = Math.round(targetRedline - (targetRedline - 2200) * cp);
        const flameAlpha = Math.max(0, 1 - cp * 1.65);
        rollerPhase += dt * (coastRpm / 580);

        workshopAudio.updateEngine({
          rpm: coastRpm,
          throttle: 0.02,
          ignitionState: 'RUN',
          engineBrake: true,
          turboBoost: 0,
          revCut: false,
        });

        setLiveTelemetry({
          phase: 'CORTE & DESACELERACIÓN',
          rpm: coastRpm,
          nm: currentDyno.peakNm,
          hp: currentDyno.peakHp,
          boostBar: null,
        });

        drawDynoChart(targetRedline);
        if (rollerCanvasRef.current) {
          drawCarStudioPreview(rollerCanvasRef.current, spec, {
            steerDeg: 0,
            headlightsOn: true,
            backfireAlpha: flameAlpha,
            rollerPhase,
            braking: cp > 0.55,
          });
        }
        rafRef.current = requestAnimationFrame(step);
      } else {
        workshopAudio.silenceEngine();
        setIsRunningPull(false);
        setLiveTelemetry(null);
        drawDynoChart(null);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const hpDelta = currentDyno.peakHp - stockDyno.peakHp;
  const nmDelta = currentDyno.peakNm - stockDyno.peakNm;
  const kgPerHp = (spec.massKg / Math.max(1, currentDyno.peakHp)).toFixed(2);

  return (
    <div className="dyno-room-wrap">
      <div className="dyno-top-bench">
        {/* BANCO DE RODILLOS CENITAL EN VIVO */}
        <div className="dyno-roller-card">
          <div className="dyno-roller-head">
            <span>
              <Activity size={13} /> FOSO DE RODILLOS DYNOJET
            </span>
            <strong style={{ color: isRunningPull ? '#FF6B4A' : '#4CD98B' }}>
              {liveTelemetry ? `${liveTelemetry.rpm.toLocaleString('es-419')} RPM` : 'LISTO EN 3ª'}
            </strong>
          </div>

          <canvas
            ref={rollerCanvasRef}
            width={280}
            height={132}
            className="dyno-roller-canvas"
          />

          <div className="dyno-live-readout">
            <div>
              <small>PAR ACTUAL</small>
              <strong style={{ color: '#F2B824' }}>
                {liveTelemetry ? `${liveTelemetry.nm} Nm` : `${currentDyno.peakNm} Nm`}
              </strong>
            </div>
            <div>
              <small>POTENCIA</small>
              <strong style={{ color: '#FF6B4A' }}>
                {liveTelemetry ? `${liveTelemetry.hp} CV` : `${currentDyno.peakHp} CV`}
              </strong>
            </div>
            {liveTelemetry?.boostBar ? (
              <div>
                <small>BOOST</small>
                <strong style={{ color: '#4FD1FF' }}>{liveTelemetry.boostBar} bar</strong>
              </div>
            ) : (
              <div>
                <small>PESO/POT</small>
                <strong>{kgPerHp} kg/CV</strong>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`dyno-run-btn ${isRunningPull ? 'running' : ''}`}
            onClick={startDynoPull}
          >
            {isRunningPull ? (
              <>
                <Square size={14} /> Detener Rodillos
              </>
            ) : (
              <>
                <Flame size={15} /> Lanzar Tirada Dyno (3ª a Corte)
              </>
            )}
          </button>
        </div>

        {/* GRÁFICO DE CURVAS PAR (Nm) & POTENCIA (CV) VS STOCK */}
        <div className="dyno-chart-card">
          <div className="dyno-metrics-row">
            <div className="dyno-metric-pill">
              <small>POTENCIA MÁXIMA</small>
              <strong>
                {currentDyno.peakHp} CV <span className="dyno-at">@{currentDyno.peakHpRpm}</span>
              </strong>
              <em className={hpDelta >= 0 ? 'pos' : 'neg'}>
                {hpDelta >= 0 ? `+${hpDelta}` : hpDelta} CV vs Stock
              </em>
            </div>
            <div className="dyno-metric-pill">
              <small>PAR MOTOR MÁXIMO</small>
              <strong style={{ color: '#F2B824' }}>
                {currentDyno.peakNm} Nm <span className="dyno-at">@{currentDyno.peakNmRpm}</span>
              </strong>
              <em className={nmDelta >= 0 ? 'pos' : 'neg'}>
                {nmDelta >= 0 ? `+${nmDelta}` : nmDelta} Nm vs Stock
              </em>
            </div>
            <div className="dyno-metric-pill">
              <small>RESPUESTA AL PIE DERECHO</small>
              <strong style={{ color: spec.turboLagSec > 0.1 ? '#F59E0B' : '#4CD98B' }}>
                {spec.turboLagSec > 0.1 ? `Lag ${spec.turboLagSec.toFixed(2)}s` : '0.00s Telepática'}
              </strong>
              <em>Corte: {spec.redlineRpm.toLocaleString('es-419')} RPM</em>
            </div>
          </div>

          <canvas ref={chartCanvasRef} width={540} height={212} className="dyno-chart-canvas" />
        </div>
      </div>

      {/* SELECTOR DE CARÁCTER DE INDUCCIÓN CON COMPROMISOS REALES (TRADE-OFFS) */}
      <div className="dyno-characters-header">
        <div>
          <h4>
            <Gauge size={15} /> Carácter de Inducción &amp; Levas (Tuning con Compromisos Reales)
          </h4>
          <p>
            En la mecánica real nada es gratis: elige dónde quieres el empuje según si vas a correr una subida empinada, un descenso técnico o un circuito de derrape.
          </p>
        </div>
      </div>

      <div className="dyno-characters-grid">
        {ENGINE_CHARACTERS.map((ch) => {
          const isEquipped = spec.engineCharacterId === ch.id;
          const isUnlocked = ch.price === 0 || unlockedCharacters.includes(ch.id);
          const netCost = isUnlocked ? 0 : ch.price;
          const canBuy = isOwned && cash >= netCost;

          return (
            <div
              key={ch.id}
              className={`dyno-char-card ${isEquipped ? 'equipped' : ''} ${isUnlocked ? 'unlocked' : ''}`}
            >
              <div className="dyno-char-top">
                <span className="pg-tier-badge">{ch.badge}</span>
                {isEquipped && <span className="pg-tier-active-dot">ACTIVO EN DYNO ✓</span>}
              </div>
              <h5>{ch.name}</h5>

              <div className="dyno-tradeoff-line pro">
                <span>✓ Ventaja:</span> {ch.pros}
              </div>
              <div className="dyno-tradeoff-line con">
                <span>
                  <AlertTriangle size={11} /> Compromiso:
                </span>{' '}
                {ch.cons}
              </div>

              <div className="pg-tier-action">
                {!isOwned ? (
                  <span className="pg-tier-locked-hint">Rescata el casco primero</span>
                ) : isEquipped ? (
                  <button type="button" className="pg-tier-btn equipped" disabled>
                    <CheckCircle2 size={12} /> Mapa Instalado
                  </button>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    className="pg-tier-btn equip"
                    onClick={() => {
                      workshopAudio.playToolSfx('torque');
                      onBuyOrEquipCharacter?.(spec.id, ch.id, 0);
                    }}
                  >
                    <Play size={11} /> Montar en Banco ($0)
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`pg-tier-btn buy ${canBuy ? '' : 'disabled'}`}
                    disabled={!canBuy}
                    onClick={() => {
                      if (!canBuy) return;
                      workshopAudio.playCashRegister();
                      onBuyOrEquipCharacter?.(spec.id, ch.id, netCost);
                    }}
                  >
                    <Sparkles size={12} /> Instalar Kit (${netCost})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
