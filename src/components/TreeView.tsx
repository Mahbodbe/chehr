import { useState } from 'react';
import { ChevronDown, ChevronLeft, GitFork } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { TRADITIONS } from '../data/taxonomy';
import { toFaDigits } from '../utils/formatText';

import { MYTH_TREE, type TreeNodeData } from '../data/tree';

interface TreeViewProps {
  entities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

function TreeBranch({
  node,
  entityMap,
  onSelectEntity,
  depth = 0,
}: {
  node: TreeNodeData;
  entityMap: Map<string, AtlasEntity>;
  onSelectEntity: (id: string) => void;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const entity = node.entityId ? entityMap.get(node.entityId) : undefined;
  const dotColor = entity ? TRADITIONS[entity.traditions[0]].colorVar : 'var(--accent-bronze)';

  return (
    <li className="tree-item">
      <div className="tree-row">
        {hasChildren ? (
          <button
            type="button"
            className="tree-toggle"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? 'بستن شاخه' : 'باز کردن شاخه'}
          >
            {expanded ? <ChevronDown size={15} /> : <ChevronLeft size={15} />}
          </button>
        ) : (
          <span className="tree-leaf-spacer" aria-hidden="true" />
        )}

        {entity ? (
          <button
            type="button"
            className="tree-node-btn"
            onClick={() => onSelectEntity(entity.id)}
          >
            <span className="trad-dot" style={{ backgroundColor: dotColor }} />
            <strong>{node.label}</strong>
            {node.note && <span className="tree-node-note">— {node.note}</span>}
          </button>
        ) : (
          <button
            type="button"
            className="tree-group-btn"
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

      {hasChildren && expanded && (
        <ul className="tree-children">
          {node.children!.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              entityMap={entityMap}
              onSelectEntity={onSelectEntity}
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
  const entityMap = new Map(entities.map((e) => [e.id, e]));

  return (
    <section className="tree-panel" aria-label="نمودار درختی خاندان‌ها و اساطیر">
      <div className="tree-header">
        <div>
          <strong style={{ fontSize: '1.02rem' }}>
            نمودار درختی خاندان‌ها، ایزدان و اسطوره‌های ایران، نورس، یونان و مصر باستان
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            همه‌ی شاخه‌ها به‌صورت پیش‌فرض بسته‌اند؛ روی هر تمدن کلیک کنید تا زیرشاخه‌ها باز شوند.
          </div>
        </div>
        <button
          type="button"
          className="btn"
          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          onClick={() => setCollapseKey((k) => k + 1)}
        >
          بستن همه‌ی شاخه‌ها
        </button>
      </div>

      <ul className="tree-root" key={collapseKey}>
        {MYTH_TREE.map((rootNode) => (
          <TreeBranch
            key={rootNode.id}
            node={rootNode}
            entityMap={entityMap}
            onSelectEntity={onSelectEntity}
            depth={0}
          />
        ))}
      </ul>
    </section>
  );
}
