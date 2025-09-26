'use server';

/**
 * @fileOverview Estimates tax liability based on income and filing status.
 *
 * - estimateTaxLiability - Estimates the tax liability.
 * - TaxLiabilityInput - The input type for the estimateTaxLiability function.
 * - TaxLiabilityOutput - The return type for the estimateTaxLiability function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilingStatusSchema = z.enum([
  'Single',
  'Married Filing Jointly',
  'Married Filing Separately',
  'Head of Household',
  'Qualifying Surviving Spouse',
]);

const TaxLiabilityInputSchema = z.object({
  filingStatus: FilingStatusSchema.describe('The user\'s filing status.'),
  grossIncome: z.number().describe('The user\'s total annual income.'),
});
export type TaxLiabilityInput = z.infer<typeof TaxLiabilityInputSchema>;

const TaxLiabilityOutputSchema = z.object({
  taxableIncome: z.number().describe('The income subject to tax after deductions.'),
  taxLiability: z.number().describe('The estimated total tax liability.'),
  effectiveTaxRate: z.number().describe('The effective tax rate as a percentage.'),
  standardDeduction: z.number().describe('The standard deduction used in the calculation.'),
});
export type TaxLiabilityOutput = z.infer<typeof TaxLiabilityOutputSchema>;

// Tax bracket data for 2024 (replace with actual data)
const taxBrackets = {
  Single: [
    {rate: 0.1, max: 11600},
    {rate: 0.12, max: 47150},
    {rate: 0.22, max: 100525},
    {rate: 0.24, max: 191950},
    {rate: 0.32, max: 243725},
    {rate: 0.35, max: 609350},
    {rate: 0.37, max: Infinity},
  ],
  'Married Filing Jointly': [
    {rate: 0.1, max: 23200},
    {rate: 0.12, max: 82350},
    {rate: 0.22, max: 172750},
    {rate: 0.24, max: 343900},
    {rate: 0.32, max: 487450},
    {rate: 0.35, max: 731200},
    {rate: 0.37, max: Infinity},
  ],
  'Married Filing Separately': [
    {rate: 0.1, max: 11600},
    {rate: 0.12, max: 41175},
    {rate: 0.22, max: 86375},
    {rate: 0.24, max: 171950},
    {rate: 0.32, max: 243725},
    {rate: 0.35, max: 365600},
    {rate: 0.37, max: Infinity},
  ],
  'Head of Household': [
    {rate: 0.1, max: 17400},
    {rate: 0.12, max: 63100},
    {rate: 0.22, max: 161200},
    {rate: 0.24, max: 246200},
    {rate: 0.32, max: 518400},
    {rate: 0.35, max: 647850},
    {rate: 0.37, max: Infinity},
  ],
  'Qualifying Surviving Spouse': [
    {rate: 0.1, max: 23200},
    {rate: 0.12, max: 82350},
    {rate: 0.22, max: 172750},
    {rate: 0.24, max: 343900},
    {rate: 0.32, max: 487450},
    {rate: 0.35, max: 731200},
    {rate: 0.37, max: Infinity},
  ],
};

// Standard deduction amounts for 2024 (replace with actual data)
const standardDeductions: { [key in z.infer<typeof FilingStatusSchema>]: number } = {
  Single: 14600,
  'Married Filing Jointly': 29200,
  'Married Filing Separately': 14600,
  'Head of Household': 21900,
  'Qualifying Surviving Spouse': 29200,
};


export async function estimateTaxLiability(input: TaxLiabilityInput): Promise<TaxLiabilityOutput> {
  return estimateTaxLiabilityFlow(input);
}

const estimateTaxLiabilityFlow = ai.defineFlow(
  {
    name: 'estimateTaxLiabilityFlow',
    inputSchema: TaxLiabilityInputSchema,
    outputSchema: TaxLiabilityOutputSchema,
  },
  async input => {
    const {filingStatus, grossIncome} = input;

    const standardDeduction = standardDeductions[filingStatus];
    const taxableIncome = Math.max(0, grossIncome - standardDeduction);

    let taxLiability = 0;
    let incomeRemaining = taxableIncome;
    for (const bracket of taxBrackets[filingStatus]) {
      const taxableInBracket = Math.min(incomeRemaining, bracket.max - (bracket === taxBrackets[filingStatus][0] ? 0 : taxBrackets[filingStatus][taxBrackets[filingStatus].indexOf(bracket)-1].max));
      taxLiability += taxableInBracket * bracket.rate;
      incomeRemaining -= taxableInBracket;

      if (incomeRemaining <= 0) {
        break;
      }
    }

    const effectiveTaxRate = (taxLiability / grossIncome) * 100;

    return {
      taxableIncome,
      taxLiability,
      effectiveTaxRate,
      standardDeduction,
    };
  }
);

