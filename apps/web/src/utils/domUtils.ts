export const isHTMLElement = (
  element: Element | null | undefined,
): element is HTMLElement => element instanceof HTMLElement;
