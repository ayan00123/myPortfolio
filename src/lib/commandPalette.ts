export type CommandGroup = 'Navigate' | 'Actions' | 'Profiles';

export interface CommandItem {
  id: string;
  label: string;
  hint: string;
  group: CommandGroup;
  keywords?: string[];
}

/**
 * Filter command palette items by case-insensitive substring match across
 * label, hint, group, and keywords.
 */
export function filterCommandItems(items: CommandItem[], query: string): CommandItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return items;

  return items.filter((item) => {
    if (item.label.toLowerCase().includes(normalized)) return true;
    if (item.hint.toLowerCase().includes(normalized)) return true;
    if (item.group.toLowerCase().includes(normalized)) return true;
    return item.keywords?.some((kw) => kw.toLowerCase().includes(normalized)) ?? false;
  });
}
