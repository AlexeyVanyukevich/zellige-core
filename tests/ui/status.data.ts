// The facts `status.spec.ts` reads off Loading. A fact is a row, so more coverage is a row.

export interface LoadingFact {
  name: string
  /** The expected value, as the page reports it. */
  expected: string | null
}

export const LOADING_FACTS: LoadingFact[] = [
  { name: 'tagName', expected: 'OUTPUT' },
  { name: 'role attribute', expected: null },
  { name: 'text', expected: 'Loading…' },
]

/** Read where no flex parent blockifies it, so it is the element's own `display`. */
export const LOADING_DISPLAY = 'inline-flex'
