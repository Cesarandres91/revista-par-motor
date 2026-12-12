import React from 'react';
import { Compass, Film } from 'lucide-react';
import { GARAGE_COMPARISON, RECYCLED_ARCHIVE_PREVIEWS } from '../data/magazinePlan';

export default function GarageEvolution() {
  return (
    <section id="evolucion" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Compass size={14} /> Línea Temporal · Del Garaje al Futuro
        </span>
        <span className="folio-num">Pág. 04 — Clásico → Moderno → Robótica</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Tres eras, <em>una misma lógica</em>
        </h2>
        <p className="sec-deck">
          El Volvo 240 y el Mazda 3 2026 que comparten garaje no son mundos opuestos: son el capítulo 1 y el capítulo 2 de la misma ingeniería que hoy impulsa vehículos autónomos y robots articulados.
        </p>
      </div>

      <figure className="evo-hero-plate" style={{ margin: '0 0 24px' }}>
        <img
          src="/illustrations/bridge-classic-to-robot.jpg"
          alt="Evolución técnica ilustrada desde un motor mecánico a carburador de los años 70 hasta un motor moderno con ECU y un robot autónomo con LiDAR"
        />
        <div className="evo-era-labels">
          <div className="evo-era-col">
            <small>Era I · Mecánica Pura</small>
            <strong>Volvo 240 (Años 70–80)</strong>
            <p>Cables, vacío, hierro fundido, carburador y distribuidor mecánico. La escuela perfecta donde toda relación causa-efecto es visible.</p>
          </div>
          <div className="evo-era-col">
            <small>Era II · Mecatrónica Automotriz</small>
            <strong>Mazda 3 Core 2.0 (2026)</strong>
            <p>La misma base de 4 tiempos, pero orquestada por sensores, inyección directa Skyactiv-G, bus CAN y asistencias de estabilidad.</p>
          </div>
          <div className="evo-era-col">
            <small>Era III · Robótica y Autonomía</small>
            <strong>Máquinas Inteligentes</strong>
            <p>Actuadores eléctricos brushless, baterías de litio, percepción por LiDAR/cámaras y control PID para navegar e interactuar con el mundo.</p>
          </div>
        </div>
      </figure>

      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>Subsistema</th>
              <th>Volvo 240 Clásico</th>
              <th>Mazda 3 Core 2.0 (2026)</th>
              <th>Equivalente en Robótica</th>
            </tr>
          </thead>
          <tbody>
            {GARAGE_COMPARISON.map((row) => (
              <tr key={row.subsystem}>
                <td>{row.subsystem}</td>
                <td>{row.volvo}</td>
                <td>{row.mazda}</td>
                <td>{row.robot}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 32 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontFamily: 'var(--f-display)',
              fontSize: '1.65rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Film size={18} style={{ color: 'var(--redblock)' }} />
            Archivo reciclado de “Mi Mazda 3” listo para próximos números
          </h3>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
            ANIMACIONES EXISTENTES INTEGRADAS EN ESTA REVISTA
          </span>
        </div>

        <div className="archive-grid">
          {RECYCLED_ARCHIVE_PREVIEWS.map((item) => (
            <article key={item.id} className="archive-card">
              <div className="archive-gif-wrap">
                <img src={item.gif} alt={item.title} loading="lazy" />
              </div>
              <div className="archive-card-body">
                <small>{item.origin}</small>
                <h4>{item.title}</h4>
                <p>{item.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
