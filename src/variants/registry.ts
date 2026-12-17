import { BaselineHome } from './baseline/Home';
import { TenkiAHome } from './tenki-a/Home';
import { TenkiBHome } from './tenki-b/Home';
import { YahooBHome } from './yahoo-b/Home';
import { YahooCHome } from './yahoo-c/Home';
import type { Variant } from './types';

export const variants: Variant[] = [
  { id: 'yahoo-b', name: 'Y-B', Home: YahooBHome },
  { id: 'yahoo-c', name: 'Y-C', Home: YahooCHome },
  { id: 'tenki-a', name: 'T-A', Home: TenkiAHome },
  { id: 'tenki-b', name: 'T-B', Home: TenkiBHome },
  { id: 'baseline', name: 'base', Home: BaselineHome },
];
