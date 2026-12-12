import React, { useEffect, useRef, useState } from 'react';
import { GLOSSARY_TERMS } from '../data/glossaryAndSafety';

export default function GlossaryTerm({ id, children }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const entry = GLOSSARY_TERMS[id];

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!entry) return <>{children}</>;

  return (
    <span ref={wrapRef} className="glossary-wrap">
      <button
        type="button"
        className={`glossary-trigger ${open ? 'open' : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {children}
      </button>
      {open && (
        <span className="glossary-popover" role="tooltip">
          <strong>{entry.term}</strong>
          <span>{entry.short}</span>
        </span>
      )}
    </span>
  );
}
