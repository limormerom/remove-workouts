interface Item {
  id: number;
}

export const replaceItem = <T extends Item>(items: T[], next: T): T[] =>
  items.map((item) => (item.id === next.id ? next : item));

export const removeItem = <T extends Item>(items: T[], id: number): T[] =>
  items.filter((item) => item.id !== id);
