import React from 'react';
import { Compass, Film, ZoomIn } from 'lucide-react';
import { DRIVING_GALLERY_PREVIEWS, GARAGE_COMPARISON } from '../data/magazinePlan';
import DrivingPlatesSVG from './illustrations/DrivingPlatesSVG';

export default function GarageEvolution({ onOpenLightbox }) {
  return (
    <section id="evolucion" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Compass size={14} /> Línea Temporal · Del Garaje Escuela al Futuro
        </span>
        <span className="folio-num">Pág. 04 — Clásico → Moderno → Robótica</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Tres eras, <em>una misma ingeniería</em>
        </h2>
        <p className="sec-deck">
          El Volvo 245 de 1978 y el Mazda 3 Core 2.0 de 2026 no son mundos opuestos: son el capítulo 1 y el capítulo 2 de la misma ingeniería mecatrónica (incluyendo el protocolo <strong>CAN-bus</strong> y la geometría <strong>Ackermann</strong>) que hoy impulsa vehículos autónomos y robots.
        </p>
      </div>

      <figure className="evo-hero-plate" style={{ margin: '0 0 24px' }}>
        <div className="evo-hero-img-wrap">
          <img
            src="/illustrations/bridge-classic-to-robot.jpg"
            alt="Evolución técnica ilustrada desde un motor mecánico a carburador de los años 70 hasta un motor moderno con ECU y un robot autónomo con LiDAR"
            className="zoomable-img"
            onClick={() =>
              onOpenLightbox?.({
                src: '/illustrations/bridge-classic-to-robot.jpg',
                alt: 'Evolución técnica: Clásico → Moderno → Robótica',
                title: 'Tres eras, una misma ingeniería',
                kicker: 'Lámina editorial · PAR MOTOR',
                caption: 'Del motor analógico con carburador al DOHC gestionado por ECU y la robótica móvil autónoma.',
              })
            }
          />
          {onOpenLightbox && (
            <button
              type="button"
              className="photo-zoom-trigger"
              onClick={() =>
                onOpenLightbox({
                  src: '/illustrations/bridge-classic-to-robot.jpg',
                  alt: 'Evolución técnica: Clásico → Moderno → Robótica',
                  title: 'Tres eras, una misma ingeniería',
                  kicker: 'Lámina editorial · PAR MOTOR',
                  caption: 'Del motor analógico con carburador al DOHC gestionado por ECU y la robótica móvil autónoma.',
                })
              }
            >
              <ZoomIn size={14} /> Ampliar lámina
            </button>
          )}
        </div>
        <div className="evo-era-labels">
          <div className="evo-era-col">
            <small>Era I · Mecánica Pura</small>
            <strong>Volvo 245 (Años 70–80)</strong>
            <p>Cables, vacío, hierro fundido, carburador y distribuidor con platinos. La pizarra perfecta donde cada causa y efecto se ve y se toca.</p>
          </div>
          <div className="evo-era-col">
            <small>Era II · Mecatrónica Automotriz</small>
            <strong>Mazda 3 Core 2.0 (2026)</strong>
            <p>La misma física de 4 tiempos, pero orquestada por sensores MAF/O₂, inyección directa GDI (~200 bar), bus CAN y control activo ABS/DSC/GVC.</p>
          </div>
          <div className="evo-era-col">
            <small>Era III · Robótica y Autonomía</small>
            <strong>Máquinas Inteligentes</strong>
            <p>Motores eléctricos brushless, baterías con BMS, percepción LiDAR/IMU, cinemática Ackermann y control PID sobre el mismo bus CAN nacido en el automóvil.</p>
          </div>
        </div>
      </figure>

      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>Subsistema</th>
              <th>Volvo 245 Clásico</th>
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
            Galería visual de conducción y dinámica · Garaje Escuela
          </h3>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
            CONCEPTOS CLAVE ANIMADOS EN BUCLE
          </span>
        </div>

        <div className="archive-grid">
          {DRIVING_GALLERY_PREVIEWS.map((item) => (
            <article key={item.id} className="archive-card">
              <div className="archive-gif-wrap">
                <DrivingPlatesSVG kind={item.id} />
              </div>
              <div className="archive-card-body">
                <small>{item.tag}</small>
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
