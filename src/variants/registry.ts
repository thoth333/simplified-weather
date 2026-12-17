import { BaselineHome } from './baseline/Home';
import { IosAHome } from './ios-a/Home';
import { IosBHome } from './ios-b/Home';
import { IosCHome } from './ios-c/Home';
import { TenkiAHome } from './tenki-a/Home';
import { TenkiBHome } from './tenki-b/Home';
import { TenkiCHome } from './tenki-c/Home';
import { WnAHome } from './wn-a/Home';
import { WnBHome } from './wn-b/Home';
import { WnCHome } from './wn-c/Home';
import { YahooAHome } from './yahoo-a/Home';
import { YahooBHome } from './yahoo-b/Home';
import { YahooCHome } from './yahoo-c/Home';
import type { Variant } from './types';

export const variants: Variant[] = [
  { id: 'yahoo-a', name: 'Y-A', Home: YahooAHome },
  { id: 'yahoo-b', name: 'Y-B', Home: YahooBHome },
  { id: 'yahoo-c', name: 'Y-C', Home: YahooCHome },
  { id: 'tenki-a', name: 'T-A', Home: TenkiAHome },
  { id: 'tenki-b', name: 'T-B', Home: TenkiBHome },
  { id: 'tenki-c', name: 'T-C', Home: TenkiCHome },
  { id: 'wn-a', name: 'W-A', Home: WnAHome },
  { id: 'wn-b', name: 'W-B', Home: WnBHome },
  { id: 'wn-c', name: 'W-C', Home: WnCHome },
  { id: 'ios-a', name: 'I-A', Home: IosAHome },
  { id: 'ios-b', name: 'I-B', Home: IosBHome },
  { id: 'ios-c', name: 'I-C', Home: IosCHome },
  { id: 'baseline', name: 'base', Home: BaselineHome },
];
