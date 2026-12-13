export type TraditionId =
  | 'elam'
  | 'iran-ancient'
  | 'shahnameh'
  | 'vedic-india'
  | 'greece-rome'
  | 'norse'
  | 'egypt'
  | 'philosophy';

export type EntityKind =
  | 'deity'
  | 'creature'
  | 'hero'
  | 'cosmology'
  | 'philosophy';

export type RelationType =
  | 'cognate'
  | 'antagonist'
  | 'evolved'
  | 'ally'
  | 'influenced'
  | 'concept';

export type EmblemKey =
  | 'sun-lotus'
  | 'twin-flames'
  | 'mithra-chariot'
  | 'cosmic-wheel'
  | 'polarity-mask'
  | 'sirius-star'
  | 'golden-horn'
  | 'simurgh-feather'
  | 'first-mortal'
  | 'chalice-crown'
  | 'serpent-peak'
  | 'renewal-orb'
  | 'hourglass-time'
  | 'scales-balance'
  | 'forked-path'
  | 'logos-spiral'
  | 'water-lotus'
  | 'winged-faravahar'
  | 'rostam-club'
  | 'fire-torch';

export interface EntityImage {
  url: string;
  caption: string;
  credit: string;
  sourceUrl?: string;
}

export interface SourceRef {
  title: string;
  locator: string;
  url?: string;
}

export interface TraditionLens {
  traditionId: TraditionId;
  label: string;
  role: string;
  epithets: string[];
  narrative: string;
  sources: SourceRef[];
}

export interface PerspectiveNote {
  title: string;
  view: string;
  source?: string;
}

export interface EntityRelation {
  targetId: string;
  type: RelationType;
  note: string;
}

export interface AtlasEntity {
  id: string;
  title: string;
  subtitle: string;
  nativeScript: string;
  etymology: string;
  kind: EntityKind;
  emblem: EmblemKey;
  image?: EntityImage;
  traditions: TraditionId[];
  era: string;
  summary: string;
  lenses: TraditionLens[];
  crossTraditionNote?: string;
  perspectives?: PerspectiveNote[];
  aiNote?: string;
  relations: EntityRelation[];
}
