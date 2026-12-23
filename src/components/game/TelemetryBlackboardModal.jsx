import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Award,
  Check,
  Copy,
  Flame,
  Gauge,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';

function buildSurgicalCoachAdvice(result, track, carSpec) {
  const tips = [];

  if (track.isDriftTrack) {
    if ((result.driftPts || 0) >= (track.targetDriftPts?.gold || 1200)) {
      tips.push(
        `💨 ¡Maestro del Derrape! Sumaste ${result.driftPts.toLocaleString('es-419')} pts con un ángulo pico de ${result.maxDriftDeg || 0}° encadenando contravolante y gas con precisión.`,
      );
    } else if (!result.handbrakeUsed) {
      tips.push(
        `🕹️ No usaste el Freno de Mano (tecla ESPACIO o botón MANO). En la franja violeta gira al interior y da un tirón corto de 0.3 s al freno de mano para descolocar la cola.`,
      );
    } else {
      tips.push(
        `💨 Lograste ${result.driftPts || 0} pts (ángulo máx. ${result.maxDriftDeg || 0}°). Apenas sueltes el Freno de Mano, gira el volante al lado contrario (contravolante) y mantén GAS en 2ª para sostener el derrape más metros.`,
      );
    }
    if (result.apexDone < result.apexTotal) {
      tips.push(
        `🎯 Pasa deslizando más cerca de los ${result.apexTotal} Clipping Points interiores: rozar el vértice de costado multiplica tus puntos.`,
      );
    }
    if (result.offRoadSec > 1.0) {
      tips.push(
        `🌿 Saliste ${result.offRoadSec} s al pasto (corta el multiplicador de drift). Inicia el tirón de freno de mano unos metros antes de la curva.`,
      );
    }
    return tips.slice(0, 3);
  }

  if (result.maxBrakeTempC >= carSpec.fadeTempC) {
    tips.push(
      `🔥 Recalentaste los discos a ${result.maxBrakeTempC} °C (umbral fade ${carSpec.fadeTempC} °C). En las bajadas usa M- (Q) para retener en 2ª o 3ª con freno motor, o instala líquido DOT 4 Racing en tu Garaje.`,
    );
  } else if (result.lateBrakeCount >= 3) {
    tips.push(
      `🛑 Entraste pasado en ${result.lateBrakeCount} frenadas (zonas rojas en el mapa). Cuando la Línea Ideal se tiñe de rojo, frena fuerte en RECTA antes de meter volante.`,
    );
  }

  if (result.luggingSec >= 2.2) {
    tips.push(
      `⚙️ Perdiste empuje durante ${result.luggingSec.toFixed(1)} s por llevar una marcha demasiado alta en subida (bajo ${carSpec.torquePeakLow} RPM). Rebaja a 2ª antes de atacar las rampas.`,
    );
  } else if (result.torqueZonePct >= 72) {
    tips.push(
      `⚡ Excelente gestión de caja: mantuviste el motor el ${result.torqueZonePct}% del tiempo dentro de su banda óptima de par (${carSpec.torquePeakLow}–${carSpec.redlineRpm} RPM).`,
    );
  }

  if (result.understeerSec >= 1.4) {
    tips.push(
      `🛞 Subviraste ${result.understeerSec.toFixed(1)} s (tramos rojos en curva): abriste gas o giraste de más con el neumático delantero saturado. Dosifica pedal hasta ver la salida.`,
    );
  } else if (result.oversteerSec >= 1.6) {
    tips.push(
      `💨 Derrapaste la cola ${result.oversteerSec.toFixed(1)} s en tracción trasera: espectacular para la foto, pero un ángulo de deriva suave (4°–8°) tracciona más rápido que cruzarlo de más.`,
    );
  }

  if (result.apexDone < result.apexTotal) {
    tips.push(
      `🎯 Te faltó tocar ${result.apexTotal - result.apexDone} ápice(s) interior(es). Apunta tarde al vértice para salir recto y pisar a fondo antes.`,
    );
  }

  if (tips.length === 0) {
    tips.push(
      `🏆 Trazada quirúrgica en ${track.shortTitle}: frenos frescos (${result.maxBrakeTempC} °C), cero salidas de pista y desviación media de apenas ${result.avgErrM} m respecto a la Línea Ideal.`,
    );
  }

  return tips.slice(0, 3);
}

export default function TelemetryBlackboardModal({
  result,
  track,
  carSpec,
  mentorSprites = {},
  isDailyMode = false,
  dailyChallenge = null,
  shareCode = '',
  driverName = 'PILOTO',
  onRepeat,
  onNextTrack,
  onOpenGarage,
}) {
  const mapCanvasRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const coachBullets = useMemo(
    () => buildSurgicalCoachAdvice(result, track, carSpec),
    [result, track, carSpec],
  );

  // Draw full bird's-eye telemetry blackboard map!
  useEffect(() => {
    const canvas = mapCanvasRef.current;
    if (!canvas || !track) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 250;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Chalkboard blueprint backdrop
    ctx.fillStyle = '#0B111C';
    ctx.fillRect(0, 0, W, H);

    // Subtle telemetry grid
    ctx.strokeStyle = 'rgba(79, 209, 255, 0.07)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= W; gx += 24) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy <= H; gy += 24) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // Compute tight bounding box of track edges
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    [...track.leftEdge, ...track.rightEdge].forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const pad = 22;
    const spanX = Math.max(10, maxX - minX);
    const spanY = Math.max(10, maxY - minY);
    const sc = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanY);
    const offX = (W - spanX * sc) / 2 - minX * sc;
    const offY = (H - spanY * sc) / 2 - minY * sc;
    const tx = (x) => offX + x * sc;
    const ty = (y) => offY + y * sc;

    // 1. Track Asphalt Ribbon
    ctx.beginPath();
    track.leftEdge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(tx(p.x), ty(p.y)) : ctx.lineTo(tx(p.x), ty(p.y))));
    for (let i = track.rightEdge.length - 1; i >= 0; i--) {
      ctx.lineTo(tx(track.rightEdge[i].x), ty(track.rightEdge[i].y));
    }
    ctx.closePath();
    ctx.fillStyle = '#1C2536';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 230, 248, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 2. Reference Ideal Line (dashed cyan/white)
    ctx.strokeStyle = 'rgba(126, 227, 255, 0.48)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    track.idealLine.forEach((p, idx) => (idx === 0 ? ctx.moveTo(tx(p.x), ty(p.y)) : ctx.lineTo(tx(p.x), ty(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Sector Split Gates
    (track.sectors || []).forEach((sec) => {
      ctx.strokeStyle = 'rgba(242, 184, 36, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx(sec.x - sec.nx * sec.halfW), ty(sec.y - sec.ny * sec.halfW));
      ctx.lineTo(tx(sec.x + sec.nx * sec.halfW), ty(sec.y + sec.ny * sec.halfW));
      ctx.stroke();
      ctx.fillStyle = '#F2B824';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.fillText(sec.id, tx(sec.x) + 4, ty(sec.y) - 4);
    });

    // 4. Player's Recorded Telemetry Trail colored by physical state!
    const samples = result.telemetrySamples || [];
    let worstSample = null;
    let worstScore = 0;

    if (samples.length > 1) {
      ctx.lineCap = 'round';
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1];
        const b = samples[i];
        let col = '#4CD98B'; // clean optimal grip
        if (b.state === 'offroad') col = '#F2B824';
        else if (b.state === 'understeer' || b.state === 'late_brake') col = '#FF4D3D';
        else if (b.state === 'oversteer') col = '#D97BFF';

        ctx.strokeStyle = col;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(tx(a.x), ty(a.y));
        ctx.lineTo(tx(b.x), ty(b.y));
        ctx.stroke();

        const lossScore =
          (b.errM || 0) + (b.state === 'offroad' ? 3.5 : b.state !== 'clean' ? 1.8 : 0);
        if (lossScore > worstScore && i > 4 && i < samples.length - 3) {
          worstScore = lossScore;
          worstSample = b;
        }
      }
    }

    // 5. Apex markers (hit vs missed)
    (track.apexes || []).forEach((ap) => {
      const hit = Boolean(result.apexHitsMap?.[ap.id]);
      ctx.fillStyle = hit ? '#4CD98B' : '#FF5A45';
      ctx.strokeStyle = '#090D14';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tx(ap.x), ty(ap.y), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 6. Highlight critical time-loss spot if meaningful
    if (worstSample && worstScore >= 2.2) {
      const wx = tx(worstSample.x);
      const wy = ty(worstSample.y);
      ctx.strokeStyle = '#FF5A45';
      ctx.fillStyle = 'rgba(255, 90, 69, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, wy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFD3CC';
      ctx.font = '800 8.5px "JetBrains Mono", monospace';
      ctx.fillText('⚠ FOCO MEJORA', Math.min(W - 88, Math.max(6, wx + 10)), Math.max(12, wy - 6));
    }

    // Start & Finish badges
    ctx.fillStyle = '#4FD1FF';
    ctx.font = '800 9px "JetBrains Mono", monospace';
    ctx.fillText('SALIDA', tx(track.start.cx) - 14, ty(track.start.cy) - 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('🏁 META', tx(track.finish.x) - 16, ty(track.finish.y) - 8);

    ctx.restore();
  }, [result, track]);

  const handleCopyGhost = async () => {
    if (!shareCode) return;
    const msg = `🏁 PAR MOTOR Touge · ${driverName} marcó ${result.elapsed.toFixed(2)}s en ${track.number} (${track.shortTitle}) con ${carSpec.shortName} [${result.isManual ? 'MT' : 'AT'}]. ¡Pega este código para correr contra mi Fantasma!\n${shareCode}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
      setTimeout(() => setCopied(false), 2800);
    } catch {
      // Fallback textarea copy
      const el = document.createElement('textarea');
      el.value = msg;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2800);
    }
  };

  return (
    <div className="game-victory-backdrop telemetry-backdrop" role="dialog" aria-modal="true" aria-label="Pizarrón de Telemetría de Kenji">
      <div className="telemetry-blackboard-card">
        {/* TOP HEADER: STARS + TIME + CASH EARNED */}
        <div className="tb-head-row">
          <div className="tb-title-cluster">
            <div className="tb-stars-inline">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  size={24}
                  fill={n <= result.stars ? '#F2B824' : 'transparent'}
                  color={n <= result.stars ? '#F2B824' : '#4E586E'}
                />
              ))}
              {result.isNewBest && <span className="tb-record-pill">★ NUEVO RÉCORD</span>}
              {result.isManual && <span className="tb-mt-pill">MT PRO +15%</span>}
            </div>
            <h3>
              {isDailyMode
                ? `Reto Diario ${dailyChallenge?.dateKey} · `
                : `${track.number} · `}
              {track.isDriftTrack
                ? `${(result.driftPts || 0).toLocaleString('es-419')} PTS DRIFT (${result.elapsed.toFixed(1)}s)`
                : `${result.elapsed.toFixed(2)} s`}
            </h3>
            <small>
              {carSpec.name} ({carSpec.specClass}) ·{' '}
              {track.isDriftTrack
                ? `Meta Oro ≥ ${(track.targetDriftPts?.gold || 1100).toLocaleString('es-419')} pts · Ángulo Máx ${result.maxDriftDeg || 0}°`
                : `Meta Oro ≤ ${result.goldTargetSec}s`}
            </small>
          </div>

          {result.cashEarned > 0 && (
            <div className="tb-prize-box">
              <Sparkles size={15} />
              <div>
                <small>{result.prizeReason || 'PREMIO DE PISTA'}</small>
                <strong>+${result.cashEarned} para tu Taller/Garaje</strong>
              </div>
            </div>
          )}
        </div>

        {/* MAIN 2-COLUMN TELEMETRY BODY */}
        <div className="tb-main-grid">
          {/* LEFT: FULL CIRCUIT TELEMETRY HEATMAP */}
          <div className="tb-map-box">
            <div className="tb-map-header">
              <span>
                <Activity size={13} /> PIZARRÓN DE TRAZADA REAL vs. LÍNEA IDEAL
              </span>
              <div className="tb-legend-dots">
                <span>
                  <i style={{ background: '#4CD98B' }} /> Limpio
                </span>
                <span>
                  <i style={{ background: '#FF4D3D' }} /> Frenada/Subviraje
                </span>
                <span>
                  <i style={{ background: '#D97BFF' }} /> Drift RWD
                </span>
                <span>
                  <i style={{ background: '#F2B824' }} /> Pasto
                </span>
              </div>
            </div>
            <canvas ref={mapCanvasRef} className="tb-map-canvas" />

            {/* SECTOR SPLITS STRIP */}
            <div className="tb-sectors-strip">
              {(result.sectorSplits || []).map((sp) => {
                const delta = sp.delta;
                return (
                  <div key={sp.id} className="tb-sector-cell">
                    <small>{sp.id}</small>
                    <strong>{sp.time.toFixed(2)}s</strong>
                    {delta != null && (
                      <em className={delta <= 0 ? 'ahead' : 'behind'}>
                        {delta <= 0 ? `${delta.toFixed(2)}s` : `+${delta.toFixed(2)}s`}
                      </em>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: METRICS + KENJI SURGICAL DEBRIEF + SHARE CODE */}
          <div className="tb-analysis-col">
            <div className="tb-metrics-4grid">
              {track.isDriftTrack ? (
                <>
                  <div className="tb-metric-tile">
                    <small>PUNTOS DE DERRAPE</small>
                    <strong style={{ color: '#D97BFF' }}>
                      {(result.driftPts || 0).toLocaleString('es-419')} pts
                    </strong>
                  </div>
                  <div className="tb-metric-tile">
                    <small>ÁNGULO MÁX. DRIFT</small>
                    <strong style={{ color: '#4CD98B' }}>{result.maxDriftDeg || 0}°</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="tb-metric-tile">
                    <small>ZONA DE PAR RPM</small>
                    <strong style={{ color: result.torqueZonePct >= 65 ? '#4CD98B' : '#F2B824' }}>
                      {result.torqueZonePct}%
                    </strong>
                  </div>
                  <div className="tb-metric-tile">
                    <small>TEMP. MÁX FRENOS</small>
                    <strong style={{ color: result.maxBrakeTempC >= carSpec.fadeTempC ? '#FF5A45' : '#4FD1FF' }}>
                      {result.maxBrakeTempC} °C
                    </strong>
                  </div>
                </>
              )}
              <div className="tb-metric-tile">
                <small>{track.isDriftTrack ? 'TIEMPO EN DERRAPE' : 'ERROR LÍNEA IDEAL'}</small>
                <strong>{track.isDriftTrack ? `${result.oversteerSec} s` : `${result.avgErrM} m`}</strong>
              </div>
              <div className="tb-metric-tile">
                <small>{track.isDriftTrack ? 'CLIPPING POINTS' : 'ÁPICES / SALIDA'}</small>
                <strong>
                  {result.apexDone}/{result.apexTotal} · {result.exitKmh} km/h
                </strong>
              </div>
            </div>

            <div className="tb-kenji-debrief">
              <div className="tb-kenji-head">
                <img src={mentorSprites.point || mentorSprites.proud} alt="Maestro Kenji" />
                <div>
                  <strong>Diagnóstico de Piloto · Maestro Kenji</strong>
                  <small>Análisis real de tu vuelta telemetrizada</small>
                </div>
              </div>
              <ul>
                {coachBullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>

            {/* SHAREABLE GHOST CODE (#12) */}
            {shareCode && (
              <div className="tb-share-ghost-box">
                <div className="tb-share-top">
                  <span>
                    <Share2 size={13} /> RETA A UN AMIGO CON TU FANTASMA
                  </span>
                  <button type="button" className="tb-copy-btn" onClick={handleCopyGhost}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? '¡Código Copiado!' : 'Copiar Reto + Código'}
                  </button>
                </div>
                <input
                  type="text"
                  readOnly
                  value={shareCode}
                  onFocus={(e) => e.target.select()}
                  className="tb-code-input"
                  aria-label="Código compartible de tu vuelta fantasma"
                />
              </div>
            )}
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="tb-footer-actions">
          <button type="button" className="parking-mini-btn" onClick={onRepeat}>
            <RotateCcw size={14} /> Intentar Otra Vez (X)
          </button>

          {!isDailyMode && onOpenGarage && (
            <button type="button" className="anime-btn-accent" onClick={onOpenGarage}>
              <Wrench size={14} /> Ajustar Auto en Garaje
            </button>
          )}

          {!isDailyMode && onNextTrack && (
            <button type="button" className="parking-next-btn" onClick={onNextTrack}>
              <Award size={15} /> Siguiente Circuito →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
