import { z } from 'zod'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const qepik = z.number().int().nonnegative()

export const sourceSchema = z.object({
  law: z.string().min(1),
  article: z.string().min(1),
  url: z.string().url(),
  addedOn: isoDate,
})

export const bracketSchema = z.object({ upTo: qepik.nullable(), ratePermille: z.number().int().nonnegative() })

export const ruleSchema = <T extends z.ZodTypeAny>(value: T) =>
  z.object({
    id: z.string().min(1),
    versions: z
      .array(z.object({ effectiveFrom: isoDate, effectiveTo: isoDate.optional(), value, source: sourceSchema }))
      .min(1),
  })

const sides = z.object({ employee: z.array(bracketSchema), employer: z.array(bracketSchema) })
export const deductionValueSchema = z.object({ public: sides, private: sides })

export const basicExemptionSchema = z.object({
  amount: qepik,
  maxMonthlyIncome: qepik,
  mainWorkplaceOnly: z.boolean(),
})

export const exemptionsSchema = z.array(
  z.object({
    code: z.string().min(1),
    monthlyReduction: qepik,
    combinable: z.boolean(),
    label: z.object({ az: z.string().min(1), ru: z.string().min(1) }),
  }),
)

export const overtimeSchema = z.object({ minMultiplierPermille: z.number().int().positive() })
