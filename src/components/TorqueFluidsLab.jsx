import React, { useState } from 'react';
import { Droplets, Gauge, Wrench } from 'lucide-react';
import { INCOMPATIBLE_FLUIDS } from '../data/glossaryAndSafety';
import { TORQUE_POWER_FORMULA } from '../data/missingPillars';

export default function TorqueFluidsLab() {
  const [rpm, setRpm] = useState(5252);
  const [torqueNm, setTorqueNm] = useState(190);

  const torqueLbFt = torqueNm * 0.737562;
  const powerKw = (torqueNm * rpm) / 9549;
  const powerHp = (torqueLbFt * rpm) / 5252;

  return (
    <div id="par-y-fluidos" className="torque-fluids-card">
      <div className="torque-fluids-head">
        <div>
          <span className="dossier-block-label">
            <Wrench size={13} /> Manual de Taller · Cierre del Pliego 01
          </span>
          <h3>¿Qué es realmente el “Par Motor”?, Torquímetro y Fluidos Incompatibles</h3>
        </div>
        <span className="folio-num">FÍSICA EXACTA + REGLAS DE TALLER</span>
      </div>

      <div className="torque-fluids-grid">
        {/* Left: Interactive Torque vs Power Formula Calculator */}
        <div className="torque-calc-col">
          <div className="control-label-row" style={{ marginBottom: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Gauge size={14} style={{ color: 'var(--redblock)' }} /> Calculadora viva: Par × RPM = Potencia
            </span>
          </div>

          <div className="formula-strip">
            <code>{TORQUE_POWER_FORMULA.kwFormula}</code>
            <code>{TORQUE_POWER_FORMULA.hpFormula}</code>
          </div>

          <div className="control-group" style={{ marginTop: 12 }}>
            <div className="control-label-row">
              <span>Par Motor aplicado</span>
              <span>
                {torqueNm} N·m ({torqueLbFt.toFixed(1)} lb·ft)
              </span>
            </div>
            <input type="range" min={80} max={350} step={5} value={torqueNm} onChange={(e) => setTorqueNm(Number(e.target.value))} />
          </div>

          <div className="control-group" style={{ marginTop: 10 }}>
            <div className="control-label-row">
              <span>Velocidad angular (RPM)</span>
              <span>{rpm.toLocaleString('es-419')} RPM {rpm === 5252 ? '· ★ CRUCE EXACTO HP = lb·ft' : ''}</span>
            </div>
            <input type="range" min={1000} max={7000} step={26} value={rpm} onChange={(e) => setRpm(Number(e.target.value))} />
            <div className="segmented-bar">
              <button type="button" className="seg-btn" onClick={() => setRpm(2500)}>2.500 RPM (Empuje)</button>
              <button type="button" className={`seg-btn ${rpm === 5252 ? 'active' : ''}`} onClick={() => setRpm(5252)}>5.252 RPM (Cruce)</button>
              <button type="button" className="seg-btn" onClick={() => setRpm(6500)}>6.500 RPM (Potencia)</button>
            </div>
          </div>

          <div className="specs-grid" style={{ marginTop: 14 }}>
            <div className="spec-cell">
              <small>Torque (lb·ft)</small>
              <strong style={{ color: 'var(--blueprint)' }}>{torqueLbFt.toFixed(1)} lb·ft</strong>
            </div>
            <div className="spec-cell">
              <small>Potencia (HP)</small>
              <strong style={{ color: 'var(--redblock)' }}>{powerHp.toFixed(1)} HP</strong>
            </div>
            <div className="spec-cell">
              <small>Potencia (kW)</small>
              <strong>{powerKw.toFixed(1)} kW</strong>
            </div>
          </div>

          <p className="dossier-text" style={{ fontSize: '0.82rem', marginTop: 12 }}>
            {TORQUE_POWER_FORMULA.explanation} En el taller, ese mismo concepto de <strong>N·m</strong> se aplica con el <strong>torquímetro</strong> al apretar pernos de rueda (~110–130 N·m) o culata en estrella para no estirar ni quebrar roscas.
          </p>
        </div>

        {/* Right: Incompatible Fluids Traffic Light Table */}
        <div className="fluids-table-col">
          <div className="control-label-row" style={{ marginBottom: 10 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Droplets size={14} style={{ color: 'var(--blueprint)' }} /> Tabla Semáforo de Fluidos Incompatibles (¡No mezclar!)
            </span>
          </div>
          <div className="fluids-list">
            {INCOMPATIBLE_FLUIDS.map((f) => (
              <div key={f.fluid} className={`fluid-row level-${f.level}`}>
                <strong>{f.fluid}</strong>
                <div className="fluid-pair">
                  <span><em>Clásico:</em> {f.classic}</span>
                  <span><em>Moderno:</em> {f.modern}</span>
                </div>
                <small>{f.warning}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
