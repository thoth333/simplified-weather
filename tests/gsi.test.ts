import { describe, expect, it } from 'vitest';
import { parseGsi } from '../src/data/gsi';

const item = (title: string, lon = 137, lat = 36) => ({ geometry: { coordinates: [lon, lat] as [number, number] }, properties: { title } });

describe('parseGsi', () => {
  it('puts municipalities that start with the query first and drops landmarks', () => {
    const r = parseGsi(
      [
        item('山形県尾花沢市富山'),
        item('富山県富山市'),
        item('富山市ガラス美術館'),
        item('千葉山'),
        item('富山県立中央病院'),
        item('富山県立大学'),
        item('富山県南砺市富山'),
      ],
      '富山',
    );
    expect(r.map((p) => `${p.area}${p.name}`)).toEqual(['富山県富山市', '山形県尾花沢市富山', '富山県南砺市富山']);
  });
  it('drops fuzzy matches that do not contain the query', () => {
    expect(parseGsi([item('千葉県旭市ニ')], 'ニューヨーク')).toEqual([]);
  });
  it('splits prefecture and name, including 北海道 and wards', () => {
    const r = parseGsi([item('北海道札幌市'), item('埼玉県さいたま市緑区'), item('東京都渋谷区')], '');
    expect(r.map((p) => [p.area, p.name])).toEqual([
      ['北海道', '札幌市'],
      ['埼玉県', 'さいたま市緑区'],
      ['東京都', '渋谷区'],
    ]);
  });
});
