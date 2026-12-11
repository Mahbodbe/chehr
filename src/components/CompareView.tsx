import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ENTITY_KINDS, TRADITIONS } from '../data/taxonomy';

interface CompareViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

export function CompareView({ allEntities, onSelectEntity }: CompareViewProps) {
  const [leftId, setLeftId] = useState<string>('ahura-mazda');
  const [rightId, setRightId] = useState<string>('mithra');

  const left = allEntities.find((e) => e.id === leftId) ?? allEntities[0];
  const right = allEntities.find((e) => e.id === rightId) ?? allEntities[1];

  const renderCol = (ent: AtlasEntity, onChange: (id: string) => void, label: string) => (
    <div className="compare-col">
      <select
        className="graph-select"
        style={{ width: '100%', maxWidth: '100%', marginBottom: 14 }}
        value={ent.id}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
      >
        {allEntities.map((item) => (
          <option key={item.id} value={item.id}>
            {item.title} ({ENTITY_KINDS[item.kind].label})
          </option>
        ))}
      </select>

      {ent.image && (
        <div className="compare-img-wrap">
          <img src={ent.image.url} alt={ent.title} loading="lazy" decoding="async" />
        </div>
      )}

      <h3 className="entity-title" style={{ marginTop: 10 }}>
        {ent.title}
      </h3>
      <span className="entity-native">{ent.nativeScript}</span>
      <p className="entity-subtitle">{ent.subtitle}</p>

      <div className="compare-meta-block">
        <strong>دوره:</strong> {ent.era}
      </div>
      <div className="compare-meta-block">
        <strong>سنت‌ها:</strong>{' '}
        {ent.traditions.map((t) => TRADITIONS[t].shortLabel).join('، ')}
      </div>
      <div className="compare-meta-block">
        <strong>ریشه‌شناسی:</strong> {ent.etymology}
      </div>
      <div className="compare-meta-block">
        <strong>روایت نخست ({ent.lenses[0]?.label}):</strong>
        <p style={{ margin: '6px 0 0', lineHeight: 1.85 }}>{ent.lenses[0]?.narrative}</p>
      </div>

      <button
        type="button"
        className="btn"
        style={{ marginTop: 12 }}
        onClick={() => onSelectEntity(ent.id)}
      >
        باز کردن پرونده‌ی کامل «{ent.title}»
      </button>
    </div>
  );

  return (
    <section className="compare-panel" aria-label="مقایسه‌ی دو جُستار کنار هم">
      <div className="tree-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <strong style={{ fontSize: '1.02rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <ArrowLeftRight size={17} color="var(--accent-bronze)" />
            مقایسه‌ی دو جُستار کنار هم
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            هر دو شخصیت، ایزد، دیو یا مفهوم را از میان ۱۲۰ جُستار انتخاب کنید و ریشه، دوره و روایتشان را کنار هم ببینید.
          </div>
        </div>
        <div className="chip-row">
          <button type="button" className="chip" onClick={() => { setLeftId('ahura-mazda'); setRightId('two-spirits'); }}>
            هرمزد ↔ اهریمن
          </button>
          <button type="button" className="chip" onClick={() => { setLeftId('tishtrya'); setRightId('apaosha'); }}>
            تیشتر ↔ اپوش
          </button>
          <button type="button" className="chip" onClick={() => { setLeftId('rostam'); setRightId('esfandiyar'); }}>
            رستم ↔ اسفندیار
          </button>
          <button type="button" className="chip" onClick={() => { setLeftId('anahita'); setRightId('kiririsha-pinikir'); }}>
            آناهیتا ↔ کیریریشا
          </button>
          <button type="button" className="chip" onClick={() => { setLeftId('frashokereti'); setRightId('ragnarok'); }}>
            فرشگرد ↔ راگناروک
          </button>
        </div>
      </div>

      <div className="compare-grid">
        {renderCol(left, setLeftId, 'انتخاب جُستار اول')}
        {renderCol(right, setRightId, 'انتخاب جُستار دوم')}
      </div>
    </section>
  );
}
