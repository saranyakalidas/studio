import { z } from "zod";

export const FilingStatusSchema = z.enum([
  'Single',
  'Married Filing Jointly',
  'Married Filing Separately',
  'Head of Household',
  'Qualifying Surviving Spouse',
]);

export const TaxEstimatorSchema = z.object({
  filingStatus: FilingStatusSchema,
  grossIncome: z.coerce.number().min(0, { message: "Gross income must be a positive number." }),
});

export const DeductionOptimizerSchema = TaxEstimatorSchema.extend({
  itemizedDeductions: z.coerce.number().min(0, { message: "Itemized deductions must be a positive number." }),
});

export type TaxEstimatorFormState = z.infer<typeof TaxEstimatorSchema>;
export type DeductionOptimizerFormState = z.infer<typeof DeductionOptimizerSchema>;

export type TaxLiability = {
  taxableIncome: number;
  taxLiability: number;
  effectiveTaxRate: number;
  standardDeduction: number;
};

export type DeductionOptimization = {
  recommendation: string;
  taxSavings: number;
};
