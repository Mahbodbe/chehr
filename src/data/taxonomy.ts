import type { EntityKind, RelationType, TraditionId } from '../types/atlas';

export interface TraditionMeta {
  id: TraditionId;
  label: string;
  shortLabel: string;
  colorVar: string;
  hex: string;
}

export const TRADITIONS: Record<TraditionId, TraditionMeta> = {
  elam: {
    id: 'elam',
    label: 'ایرانِ پیشازرتشتی و ایلام باستان (هَلتَمتی)',
    shortLabel: 'ایلام باستان',
    colorVar: 'var(--trad-elam)',
    hex: '#6B8E7E',
  },
  'iran-ancient': {
    id: 'iran-ancient',
    label: 'ایران باستان (اوستا و پهلوی)',
    shortLabel: 'ایران باستان',
    colorVar: 'var(--trad-iran)',
    hex: '#C89B54',
  },
  shahnameh: {
    id: 'shahnameh',
    label: 'حماسه و شاهنامه',
    shortLabel: 'شاهنامه',
    colorVar: 'var(--trad-shahnameh)',
    hex: '#C2523E',
  },
  'vedic-india': {
    id: 'vedic-india',
    label: 'هند و وداها',
    shortLabel: 'ودایی',
    colorVar: 'var(--trad-india)',
    hex: '#D48A3B',
  },
  'greece-rome': {
    id: 'greece-rome',
    label: 'یونان و روم باستان',
    shortLabel: 'یونان و روم',
    colorVar: 'var(--trad-greece)',
    hex: '#B0745D',
  },
  norse: {
    id: 'norse',
    label: 'اساطیر نورس (اسکاندیناوی)',
    shortLabel: 'نورس',
    colorVar: 'var(--trad-norse)',
    hex: '#7C94AD',
  },
  egypt: {
    id: 'egypt',
    label: 'اساطیر مصر باستان',
    shortLabel: 'مصر باستان',
    colorVar: 'var(--trad-egypt)',
    hex: '#3A7D8C',
  },
  philosophy: {
    id: 'philosophy',
    label: 'فلسفه و اندیشه',
    shortLabel: 'فلسفه',
    colorVar: 'var(--trad-philosophy)',
    hex: '#92887D',
  },
};

export const ENTITY_KINDS: Record<EntityKind, { label: string }> = {
  deity: { label: 'ایزد / آفریدگار' },
  creature: { label: 'موجود اسطوره‌ای' },
  hero: { label: 'پهلوان / شهریار' },
  cosmology: { label: 'کیهان‌شناسی و مفهوم' },
  philosophy: { label: 'مسئله‌ی فلسفی' },
};

export const RELATION_LABELS: Record<RelationType, string> = {
  cognate: 'هم‌ریشه با',
  antagonist: 'در تقابل با',
  evolved: 'تحول‌یافته به',
  ally: 'یاور و همراه',
  influenced: 'پیوند و اثرگذاری',
  concept: 'مرتبط با',
};
