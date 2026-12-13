import { useState } from 'react';
import { ArrowLeftRight, Link2 } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ENTITY_KINDS, RELATION_LABELS, TRADITIONS } from '../data/taxonomy';

interface CompareViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

const COMPARE_PRESETS: { left: string; right: string; label: string }[] = [
  { left: 'maat', right: 'asha', label: 'ماعت ↔ اَشَه' },
  { left: 'weighing-of-the-heart', right: 'chinvat-bridge', label: 'ترازوی قلب ↔ پل چینوَد' },
  { left: 'ra', right: 'mithra', label: 'رع ↔ مهر' },
  { left: 'apophis', right: 'jormungandr', label: 'آپوفیس ↔ یورمونگاند' },
  { left: 'anahita', right: 'aphrodite', label: 'آناهیتا ↔ آفرودیته' },
  { left: 'ahura-mazda', right: 'two-spirits', label: 'هرمزد ↔ اهریمن' },
  { left: 'frashokereti', right: 'ragnarok', label: 'فرشگرد ↔ راگناروک' },
  { left: 'rostam', right: 'esfandiyar', label: 'رستم ↔ اسفندیار' },
];

export function CompareView({ allEntities, onSelectEntity }: CompareViewProps) {
  const [leftId, setLeftId] = useState<string>('maat');
  const [rightId, setRightId] = useState<string>('asha');

  const left = allEntities.find((e) => e.id === leftId) ?? allEntities[0];
  const right = allEntities.find((e) => e.id === rightId) ?? allEntities[1];

  const directLink =
    left.relations.find((r) => r.targetId === right.id) ??
    right.relations.find((r) => r.targetId === left.id);

  const sharedRelations = left.relations
    .filter((lr) => right.relations.some((rr) => rr.targetId === lr.targetId))
    .map((lr) => allEntities.find((e) => e.id === lr.targetId))
    .filter((e): e is AtlasEntity => Boolean(e));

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
      <div
        className="tree-header"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <strong style={{ fontSize: '1.02rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <ArrowLeftRight size={17} color="var(--accent-bronze)" />
            مقایسه‌ی دو جُستار کنار هم
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            هر دو شخصیت، ایزد، دیو یا مفهوم را از میان {allEntities.length.toLocaleString('fa-IR')} جُستار انتخاب کنید و ریشه، دوره و روایتشان را کنار هم ببینید.
          </div>
        </div>
        <div className="chip-row">
          {COMPARE_PRESETS.map((p) => (
            <button
              key={`${p.left}-${p.right}`}
              type="button"
              className={`chip ${left.id === p.left && right.id === p.right ? 'is-active' : ''}`}
              onClick={() => {
                setLeftId(p.left);
                setRightId(p.right);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {(directLink || sharedRelations.length > 0) && (
        <div
          className="compare-meta-block"
          style={{
            marginBottom: 14,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            borderColor: 'var(--accent-bronze)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent-bronze)', fontWeight: 600 }}>
            <Link2 size={15} />
            پیوند ثبت‌شده در اطلس:
          </span>
          {directLink && (
            <span>
              <strong>{RELATION_LABELS[directLink.type]}</strong> — {directLink.note}
            </span>
          )}
          {sharedRelations.length > 0 && (
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              ({sharedRelations.length.toLocaleString('fa-IR')} پیوند مشترک:{' '}
              {sharedRelations.slice(0, 4).map((e) => e.title).join('، ')})
            </span>
          )}
        </div>
      )}

      <div className="compare-grid">
        {renderCol(left, setLeftId, 'انتخاب جُستار اول')}
        {renderCol(right, setRightId, 'انتخاب جُستار دوم')}
      </div>
    </section>
  );
}
