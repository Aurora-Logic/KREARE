import { useLayoutEffect, useRef } from 'react';

/**
 * Base UI draws a checkbox or switch as <span role="checkbox|switch">, which
 * a <label for> cannot name: only native inputs are labelable. A screen
 * reader then announced "checkbox, not checked" with no words. When the
 * control has an id and no name of its own, this finds its <label for=id>
 * and points aria-labelledby at it, so every existing label just works.
 */
export function useLabelFor<T extends HTMLElement>(id: string | undefined, named: boolean) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    if (!id || named || !ref.current) return;
    const label = document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(id)}"]`);
    if (!label) return;
    // An id with spaces would read as several ids in aria-labelledby.
    if (!label.id) label.id = `${id.replace(/[^\w-]/g, "-")}-label`;
    ref.current.setAttribute('aria-labelledby', label.id);
  }, [id, named]);
  return ref;
}
