import { describe, expect, it } from 'vitest';
import { filterCommandItems, type CommandItem } from './commandPalette';

const sampleItems: CommandItem[] = [
  {
    id: 'nav-about',
    label: 'Go to About',
    hint: '#about',
    group: 'Navigate',
    keywords: ['summary', 'bengaluru'],
  },
  {
    id: 'action-copy-email',
    label: 'Copy Email Address',
    hint: 'ayan.pal010@gmail.com',
    group: 'Actions',
    keywords: ['contact', 'mail'],
  },
  {
    id: 'social-github',
    label: 'Open GitHub Profile',
    hint: '@ayan00123',
    group: 'Profiles',
    keywords: ['code', 'repos'],
  },
];

describe('filterCommandItems', () => {
  it('returns all items when query is empty or whitespace', () => {
    expect(filterCommandItems(sampleItems, '')).toHaveLength(3);
    expect(filterCommandItems(sampleItems, '   ')).toHaveLength(3);
  });

  it('matches by label, hint, group, or keyword case-insensitively', () => {
    expect(filterCommandItems(sampleItems, 'github').map((i) => i.id)).toEqual(['social-github']);
    expect(filterCommandItems(sampleItems, 'AYAN.PAL010').map((i) => i.id)).toEqual([
      'action-copy-email',
    ]);
    expect(filterCommandItems(sampleItems, 'bengaluru').map((i) => i.id)).toEqual(['nav-about']);
    expect(filterCommandItems(sampleItems, 'actions').map((i) => i.id)).toEqual([
      'action-copy-email',
    ]);
  });

  it('returns empty array when no items match', () => {
    expect(filterCommandItems(sampleItems, 'nonexistent-query')).toEqual([]);
  });
});
