export type SceneId =
  | 'welcome'
  | 'fresh-beginning'
  | 'wishes'
  | 'gift'
  | 'personal-note'
  | 'celebration';

export interface SceneMeta {
  index: number;
  id: SceneId;
  code: string;
  label: string;
  theme: 'light' | 'dark' | 'navy';
  themeColor: string;
}

export const SCENES: readonly SceneMeta[] = [
  {
    index: 0,
    id: 'welcome',
    code: '01',
    label: 'The Welcome',
    theme: 'dark',
    themeColor: '#0B1020',
  },
  {
    index: 1,
    id: 'fresh-beginning',
    code: '02',
    label: 'A Fresh Beginning',
    theme: 'dark',
    themeColor: '#090D1B',
  },
  {
    index: 2,
    id: 'wishes',
    code: '03',
    label: 'Four Wishes',
    theme: 'dark',
    themeColor: '#0C1124',
  },
  {
    index: 3,
    id: 'gift',
    code: '04',
    label: 'A Little Surprise',
    theme: 'navy',
    themeColor: '#0B1021',
  },
  {
    index: 4,
    id: 'personal-note',
    code: '05',
    label: 'Just For You',
    theme: 'dark',
    themeColor: '#0B1022',
  },
  {
    index: 5,
    id: 'celebration',
    code: '06',
    label: 'Grand Celebration',
    theme: 'dark',
    themeColor: '#080C19',
  },
] as const;

export const TOTAL_SCENES = SCENES.length;
