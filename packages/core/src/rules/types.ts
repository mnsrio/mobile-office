export interface Source {
  law: string
  article: string
  url: string
  /** YYYY-MM-DD */
  addedOn: string
}

export interface RuleVersion<T> {
  effectiveFrom: string
  effectiveTo?: string
  value: T
  source: Source
}

export interface Rule<T> {
  id: string
  versions: RuleVersion<T>[]
}
