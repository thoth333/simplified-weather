import { BaselineHome } from './baseline/Home';
import { IosAHome } from './ios-a/Home';
import { IosBHome } from './ios-b/Home';
import { IosCHome } from './ios-c/Home';
import { TenkiAHome } from './tenki-a/Home';
import { TenkiBHome } from './tenki-b/Home';
import { TenkiCHome } from './tenki-c/Home';
import { YahooBHome } from './yahoo-b/Home';
import { YahooCHome } from './yahoo-c/Home';
import type { Variant } from './types';

export const variants: Variant[] = [
  { id: 'yahoo-b', name: 'Y-B', Home: YahooBHome },
  { id: 'yahoo-c', name: 'Y-C', Home: YahooCHome },
  { id: 'tenki-a', name: 'T-A', Home: TenkiAHome },
  { id: 'tenki-b', name: 'T-B', Home: TenkiBHome },
  { id: 'tenki-c', name: 'T-C', Home: TenkiCHome },
  { id: 'ios-a', name: 'I-A', Home: IosAHome },
  { id: 'ios-b', name: 'I-B', Home: IosBHome },
  { id: 'ios-c', name: 'I-C', Home: IosCHome },
  { id: 'baseline', name: 'base', Home: BaselineHome },
];
