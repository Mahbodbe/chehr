import { useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, GitFork, Search } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { TRADITIONS } from '../data/taxonomy';
import { toFaDigits } from '../utils/formatText';
import { matchesSearchEntry, toSearchEntry, type SearchEntry } from '../utils/search';
import { MYTH_TREE, type TreeNodeData } from '../data/tree';

interface TreeViewProps {
  entities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

function filterTree(
  nodes: TreeNodeData[],
  q: SearchEntry
): { nodes: TreeNodeData[]; matchIds: Set<string> } {
  const matchIds = new Set<string>();

  function walk(node: TreeNodeData): TreeNodeData | null {
    const selfText = toSearchEntry(`${node.label} ${node.note ?? ''}`);
    const selfMatch = matchesSearchEntry(selfText, q);
    if (selfMatch) matchIds.add(node.id);

    const matchedChildren: TreeNodeData[] = [];
    if (node.children) {
      for (const ch of node.children) {
        const res = walk(ch);
        if (res) matchedChildren.push(res);
      }
    }

    if (selfMatch || matchedChildren.length > 0) {
      return {
        ...node,
        children: selfMatch && matchedChildren.length === 0 ? node.children : matchedChildren,
      };
    }
    return null;
  }

  const filtered: TreeNodeData[] = [];
  for (const n of nodes) {
    const res = walk(n);
    if (res) filtered.push(res);
  }
  return { nodes: filtered, matchIds };
}

function TreeBranch({
  node,
  entityMap,
  onSelectEntity,
  forceExpanded,
  matchIds,
  depth = 0,
}: {
  node: TreeNodeData;
  entityMap: Map<string, AtlasEntity>;
  onSelectEntity: (id: string) => void;
  forceExpanded: boolean;
  matchIds: Set<string>;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const isOpen = forceExpanded || expanded;
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const entity = node.entityId ? entityMap.get(node.entityId) : undefined;
  const dotColor = entity ? TRADITIONS[entity.traditions[0]].colorVar : 'var(--accent-bronze)';
  const isMatch = matchIds.has(node.id);

  return (
    <li className="tree-item">
      <div className="tree-row">
        {hasChildren ? (
          <button
            type="button"
            className="tree-toggle"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'بستن شاخه' : 'باز کردن شاخه'}
          >
            {isOpen ? <ChevronDown size={15} /> : <ChevronLeft size={15} />}
          </button>
        ) : (
          <span className="tree-leaf-spacer" aria-hidden="true" />
        )}

        {entity ? (
          <button
            type="button"
            className={`tree-node-btn${isMatch ? ' is-tree-match' : ''}`}
            onClick={() => onSelectEntity(entity.id)}
          >
            <span className="trad-dot" style={{ backgroundColor: dotColor }} />
            <strong>{node.label}</strong>
            {node.note && <span className="tree-node-note">— {node.note}</span>}
          </button>
        ) : (
          <button
            type="button"
            className={`tree-group-btn${isMatch ? ' is-tree-match' : ''}`}
            onClick={() => setExpanded((v) => !v)}
          >
            <GitFork size={14} color="var(--accent-bronze)" />
            <strong>{node.label}</strong>
            {hasChildren && (
              <span className="entity-kind-badge" style={{ fontSize: '0.72rem', padding: '1px 7px' }}>
                {toFaDigits(node.children!.length)}
              </span>
            )}
            {node.note && <span className="tree-node-note">— {node.note}</span>}
          </button>
        )}
      </div>

      {hasChildren && isOpen && (
        <ul className="tree-children">
          {node.children!.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              entityMap={entityMap}
              onSelectEntity={onSelectEntity}
              forceExpanded={forceExpanded}
              matchIds={matchIds}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function TreeView({ entities, onSelectEntity }: TreeViewProps) {
  const [collapseKey, setCollapseKey] = useState(0);
  const [query, setQuery] = useState('');
  const entityMap = useMemo(() => new Map(entities.map((e) => [e.id, e])), [entities]);

  const trimmed = query.trim();
  const { visibleNodes, matchIds } = useMemo(() => {
    if (!trimmed) {
      return { visibleNodes: MYTH_TREE, matchIds: new Set<string>() };
    }
    const res = filterTree(MYTH_TREE, toSearchEntry(trimmed));
    return { visibleNodes: res.nodes, matchIds: res.matchIds };
  }, [trimmed]);

  return (
    <section className="tree-panel" aria-label="نمودار درختی خاندان‌ها و اساطیر">
      <div className="tree-header">
        <div>
          <strong style={{ fontSize: '1.02rem' }}>
            نمودار درختی خاندان‌ها، ایزدان و اسطوره‌های ایران، نورس، یونان و مصر باستان
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            همه‌ی شاخه‌ها به‌صورت پیش‌فرض بسته‌اند؛ برای یافتن سریع یک نام، در کادر زیر جست‌وجو کنید تا شاخه‌اش خودکار باز شود.
          </div>
        </div>
        <div className="tree-header-actions">
          <div className="graph-search-wrap" style={{ minWidth: 220 }}>
            <Search size={14} className="graph-search-icon" />
            <input
              type="search"
              className="graph-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو در درخت (مثلاً: سیمرغ، آپولو، اودین...)"
              aria-label="جست‌وجو در نمودار درختی"
            />
          </div>
          <button
            type="button"
            className="btn"
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            onClick={() => {
              setQuery('');
              setCollapseKey((k) => k + 1);
            }}
          >
            بستن همه‌ی شاخه‌ها
          </button>
        </div>
      </div>

      {visibleNodes.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 10px' }}>موردی برای «{trimmed}» در نمودار درختی پیدا نشد.</p>
          <button type="button" className="btn" onClick={() => setQuery('')}>
            پاک کردن جست‌وجو
          </button>
        </div>
      ) : (
        <ul className="tree-root" key={collapseKey}>
          {visibleNodes.map((rootNode) => (
            <TreeBranch
              key={rootNode.id}
              node={rootNode}
              entityMap={entityMap}
              onSelectEntity={onSelectEntity}
              forceExpanded={Boolean(trimmed)}
              matchIds={matchIds}
              depth={0}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
