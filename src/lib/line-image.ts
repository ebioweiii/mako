import { productForSupply } from '../data/products';
/** Clone the matching locally optimised asset into each cart / checkout line. */
export function setLineImage(target: Element | null, slug: string): void {
  const product = productForSupply(slug);
  if (!target || !product) return;
  const template = document.querySelector<HTMLTemplateElement>(`template[data-line-image="${product.id}"]`);
  if (template) target.replaceChildren(template.content.cloneNode(true));
}
