import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Dices, Link2, Search } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ENTITY_KINDS, RELATION_LABELS, TRADITIONS } from '../data/taxonomy';
import { matchesSearchEntry, toSearchEntry } from '../utils/search';
import { renderRichText, toFaDigits } from '../utils/formatText';
import { resolveAssetUrl } from '../utils/hashRouter';

interface CompareViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  initialLeftId?: string;
  initialRightId?: string;
  onPairChange?: (leftId: string, rightId: string) => void;
}

const COMPARE_PRESETS: { left: string; right: string; label: string }[] = [
  { left: 'rostam', right: 'heracles', label: 'رستم ↔ هرکول' },
  { left: 'maat', right: 'asha', label: 'ماعت ↔ اَشَه' },
  { left: 'zeus', right: 'odin', label: 'زئوس ↔ اودین' },
  { left: 'weighing-of-the-heart', right: 'chinvat-bridge', label: 'ترازوی قلب ↔ پل چینوَد' },
  { left: 'ra', right: 'mithra', label: 'رع ↔ مهر' },
  { left: 'apophis', right: 'jormungandr', label: 'آپوفیس ↔ یورمونگاند' },
  { left: 'anahita', right: 'aphrodite', label: 'آناهیتا ↔ آفرودیته' },
  { left: 'frashokereti', right: 'ragnarok', label: 'فرشگرد ↔ راگناروک' },
];

function EntityCombobox({
  entities,
  selected,
  onSelect,
  label,
}: {
  entities: AtlasEntity[];
  selected: AtlasEntity;
  onSelect: (id: string) => void;
  label: string;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const indexed = useMemo(
    () =>
      entities.map((e) => ({
        entity: e,
        search: toSearchEntry(`${e.title} ${e.nativeScript} ${e.subtitle} ${ENTITY_KINDS[e.kind].label}`),
      })),
    [entities]
  );

  const matches = useMemo(() => {
    const q = toSearchEntry(query);
    if (!q.key) return entities.slice(0, 40);
    return indexed
      .filter((item) => matchesSearchEntry(item.search, q))
      .slice(0, 30)
      .map((item) => item.entity);
  }, [query, indexed, entities]);

  return (
    <div className="compare-combobox">
      <label className="compare-combo-label">
        <span>{label}</span>
        <div className="search-box" style={{ marginTop: 4 }}>
          <Search size={15} />
          <input
            type="search"
            className="search-input"
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            placeholder={`فعلی: ${selected.title} — برای تغییر تایپ کنید...`}
            value={query}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 160)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
          />
        </div>
      </label>

      {open && (
        <ul className="compare-combo-list" role="listbox" aria-label={label}>
          {matches.length === 0 ? (
            <li className="compare-combo-empty">جُستاری پیدا نشد</li>
          ) : (
            matches.map((item) => (
              <li key={item.id} role="option" aria-selected={item.id === selected.id}>
                <button
                  type="button"
                  className={`compare-combo-option ${item.id === selected.id ? 'is-selected' : ''}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(item.id);
                    setQuery('');
                    setOpen(false);
                  }}
                >
                  <span>{item.title}</span>
                  <small>{ENTITY_KINDS[item.kind].label}</small>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

export function CompareView({
  allEntities,
  onSelectEntity,
  initialLeftId,
  initialRightId,
  onPairChange,
}: CompareViewProps) {
  const [leftId, setLeftId] = useState<string>(initialLeftId ?? 'maat');
  const [rightId, setRightId] = useState<string>(initialRightId ?? 'asha');
  const [leftLensIdx, setLeftLensIdx] = useState(0);
  const [rightLensIdx, setRightLensIdx] = useState(0);

  useEffect(() => {
    if (initialLeftId && initialLeftId !== leftId) {
      setLeftId(initialLeftId);
      setLeftLensIdx(0);
    }
    if (initialRightId && initialRightId !== rightId) {
      setRightId(initialRightId);
      setRightLensIdx(0);
    }
  }, [initialLeftId, initialRightId]);

  const updatePair = (nextLeft: string, nextRight: string) => {
    setLeftId(nextLeft);
    setRightId(nextRight);
    setLeftLensIdx(0);
    setRightLensIdx(0);
    onPairChange?.(nextLeft, nextRight);
  };

  const handleRandomPair = () => {
    const pick = COMPARE_PRESETS[Math.floor(Math.random() * COMPARE_PRESETS.length)];
    if (pick && (pick.left !== leftId || pick.right !== rightId)) {
      updatePair(pick.left, pick.right);
      return;
    }
    if (allEntities.length >= 2) {
      const a = allEntities[Math.floor(Math.random() * allEntities.length)];
      const others = allEntities.filter((e) => e.id !== a.id);
      const b = others[Math.floor(Math.random() * others.length)];
      if (a && b) updatePair(a.id, b.id);
    }
  };

  const left = allEntities.find((e) => e.id === leftId) ?? allEntities[0];
  const right = allEntities.find((e) => e.id === rightId) ?? allEntities[1];
  const isSameEntity = left.id === right.id;

  const directLink =
    !isSameEntity
      ? (left.relations.find((r) => r.targetId === right.id) ??
        right.relations.find((r) => r.targetId === left.id))
      : undefined;

  const sharedRelations = !isSameEntity
    ? left.relations
        .filter((lr) => right.relations.some((rr) => rr.targetId === lr.targetId))
        .map((lr) => allEntities.find((e) => e.id === lr.targetId))
        .filter((e): e is AtlasEntity => Boolean(e))
    : [];

  const renderCol = (
    ent: AtlasEntity,
    onChange: (id: string) => void,
    label: string,
    lensIdx: number,
    setLensIdx: (i: number) => void
  ) => {
    const safeIdx = Math.min(lensIdx, Math.max(0, ent.lenses.length - 1));
    const activeLens = ent.lenses[safeIdx];
    return (
      <div className="compare-col">
        <EntityCombobox
          entities={allEntities}
          selected={ent}
          onSelect={onChange}
          label={label}
        />

        {ent.image && (
          <div className="compare-img-wrap">
            <img src={resolveAssetUrl(ent.image.url)} alt={ent.title} loading="eager" decoding="async" />
          </div>
        )}

        <h3 className="entity-title" style={{ marginTop: 10 }}>
          {ent.title}
        </h3>
        <span className="entity-native">{ent.nativeScript}</span>
        <p className="entity-subtitle">{ent.subtitle}</p>

        {ent.lenses.length > 1 && (
          <div className="chip-row" style={{ marginBottom: 10 }}>
            {ent.lenses.map((l, idx) => (
              <button
                key={l.label}
                type="button"
                className="chip"
                aria-pressed={safeIdx === idx}
                onClick={() => setLensIdx(idx)}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}

        <div className="compare-meta-block">
          <strong>روایت ({activeLens?.label}):</strong>
          <p style={{ margin: '6px 0 0', lineHeight: 1.85 }}>
            {activeLens?.narrative ? renderRichText(activeLens.narrative) : ''}
          </p>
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
  };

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
            هر دو شخصیت، ایزد، دیو یا مفهوم را از میان {toFaDigits(allEntities.length)} جُستار جست‌وجو و انتخاب کنید و ریشه، دوره و روایتشان را کنار هم ببینید.
          </div>
        </div>
        <div className="chip-row">
          <button
            type="button"
            className="btn"
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            onClick={() => updatePair(right.id, left.id)}
            title="جابه‌جایی دو ستون"
          >
            <ArrowLeftRight size={14} />
            جابه‌جایی
          </button>
          <button
            type="button"
            className="btn"
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            onClick={handleRandomPair}
            title="مقایسه‌ی تصادفی جذاب"
          >
            <Dices size={14} />
            مقایسه‌ی تصادفی
          </button>
        </div>
        <div className="chip-row">
          {COMPARE_PRESETS.map((p) => (
            <button
              key={`${p.left}-${p.right}`}
              type="button"
              className={`chip ${left.id === p.left && right.id === p.right ? 'is-active' : ''}`}
              onClick={() => updatePair(p.left, p.right)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {isSameEntity && (
        <div className="not-found-banner" role="status" style={{ marginBottom: 14 }}>
          <span>
            هر دو ستون روی «{left.title}» تنظیم شده‌اند؛ برای مقایسه‌ی معنادار، یک جُستار متفاوت انتخاب کنید.
          </span>
        </div>
      )}

      {(directLink || sharedRelations.length > 0) && (
        <div className="compare-link-banner">
          <Link2 size={16} color="var(--accent-bronze)" />
          <div>
            {directLink && (
              <div>
                <strong>پیوند مستقیم ({RELATION_LABELS[directLink.type]}):</strong>{' '}
                {directLink.note}
              </div>
            )}
            {sharedRelations.length > 0 && (
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                <strong>پیوندهای مشترک ({toFaDigits(sharedRelations.length)}):</strong>{' '}
                {sharedRelations.map((s) => s.title).join('، ')}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="compare-grid">
        {renderCol(left, (id) => updatePair(id, rightId), 'انتخاب جُستار نخست', leftLensIdx, setLeftLensIdx)}
        {renderCol(right, (id) => updatePair(leftId, id), 'انتخاب جُستار دوم', rightLensIdx, setRightLensIdx)}
      </div>

      <div className="compare-table-wrap" aria-label="جدول مقایسه‌ی ردیف‌به‌ردیف">
        <table className="compare-table">
          <thead>
            <tr>
              <th>ویژگی</th>
              <th>{left.title}</th>
              <th>{right.title}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>گونه</th>
              <td>{ENTITY_KINDS[left.kind].label}</td>
              <td>{ENTITY_KINDS[right.kind].label}</td>
            </tr>
            <tr>
              <th>تمدن و فرهنگ</th>
              <td>{left.traditions.map((t) => TRADITIONS[t].shortLabel).join('، ')}</td>
              <td>{right.traditions.map((t) => TRADITIONS[t].shortLabel).join('، ')}</td>
            </tr>
            <tr>
              <th>دوره</th>
              <td>{left.era}</td>
              <td>{right.era}</td>
            </tr>
            <tr>
              <th>ریشه‌شناسی</th>
              <td>{left.etymology}</td>
              <td>{right.etymology}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
