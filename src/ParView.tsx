import { copy } from './copy.ts'

/**
 * The Par view (GLOSSARY.md: "Par"). Empty for now: the fields, the result
 * table and the rest arrive with #7, #8 and #9.
 */
export function ParView() {
  return (
    <main className="par-view">
      <h1 className="par-view__title">{copy.appName}</h1>
      <p className="par-view__intro">{copy.underConstruction}</p>
    </main>
  )
}
