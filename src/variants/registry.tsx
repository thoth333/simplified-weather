import type { ComponentType } from 'react';
import { BaselineHome } from './baseline/Home';
import { TenkiAHome } from './tenki-a/Home';
import { TenkiBHome } from './tenki-b/Home';
import { YahooCHome } from './yahoo-c/Home';
import type { HomeProps, Variant } from './types';

/** The same design with extra root class / the big mode switch. */
const derive = (Base: ComponentType<HomeProps>, extra: Partial<HomeProps>): ComponentType<HomeProps> =>
  function Derived(props) {
    return <Base {...props} {...extra} />;
  };

export const variants: Variant[] = [
  { id: 'tenki-b', name: 'T-B', Home: TenkiBHome },
  { id: 'tenki-b-sw', name: 'T-B+切替', Home: derive(TenkiBHome, { bigSwitch: true }) },
  { id: 'tenki-b-low', name: 'T-B+下', Home: derive(TenkiBHome, { rootClass: 'hero-low gap-2x' }) },
  { id: 'tenki-b-low-sw', name: 'T-B+下+切替', Home: derive(TenkiBHome, { rootClass: 'hero-low gap-sw', bigSwitch: true }) },
  { id: 'tenki-b-sw2', name: 'T-B+切替下', Home: derive(TenkiBHome, { bigSwitch: true, rootClass: 'sw-low' }) },
  { id: 'yahoo-c', name: 'Y-C', Home: YahooCHome },
  { id: 'yahoo-c-sw', name: 'Y-C+切替', Home: derive(YahooCHome, { bigSwitch: true }) },
  { id: 'tenki-a', name: 'T-A', Home: TenkiAHome },
  { id: 'tenki-a-sw', name: 'T-A+切替', Home: derive(TenkiAHome, { bigSwitch: true }) },
  { id: 'baseline', name: 'base', Home: BaselineHome },
];
