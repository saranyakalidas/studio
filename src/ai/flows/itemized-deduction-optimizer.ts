'use server';

/**
 * @fileOverview An AI agent that analyzes potential itemized deductions and compares them against the standard deduction.
 *
 * - itemizedDeductionOptimizer - A function that handles the itemized deduction optimization process.
 * - ItemizedDeductionOptimizerInput - The input type for the itemizedDeductionOptimizer function.
 * - ItemizedDeductionOptimizerOutput - The return type for the itemizedDeductionOptimizer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilingStatusSchema = z.enum([
  'Single',
  'Married Filing Jointly',
  'Married Filing Separately',
  'Head of Household',
  'Qualifying Widow(er)',
]);

const ItemizedDeductionOptimizerInputSchema = z.object({
  filingStatus: FilingStatusSchema.describe('Your filing status.'),
  grossIncome: z
    .number()
    .describe('Your total gross income for the year.'),
  itemizedDeductions: z
    .number()
    .describe('Your total itemized deductions.'),
  standardDeduction: z
    .number()
    .describe(
      'The standard deduction amount based on your filing status and tax year.'
    ),
});

export type ItemizedDeductionOptimizerInput = z.infer<
  typeof ItemizedDeductionOptimizerInputSchema
>;

const ItemizedDeductionOptimizerOutputSchema = z.object({
  recommendation: z
    .string()
    .describe(
      'Recommendation on whether to use standard or itemized deduction, and potential optimizations.'
    ),
  taxSavings: z
    .number()
    .describe('Estimated tax savings from optimized deduction strategy.'),
});

export type ItemizedDeductionOptimizerOutput = z.infer<
  typeof ItemizedDeductionOptimizerOutputSchema
>;

export async function itemizedDeductionOptimizer(
  input: ItemizedDeductionOptimizerInput
): Promise<ItemizedDeductionOptimizerOutput> {
  return itemizedDeductionOptimizerFlow(input);
}

const itemizedDeductionOptimizerPrompt = ai.definePrompt({
  name: 'itemizedDeductionOptimizerPrompt',
  input: {schema: ItemizedDeductionOptimizerInputSchema},
  output: {schema: ItemizedDeductionOptimizerOutputSchema},
  prompt: `You are a tax advisor. Analyze the user's potential itemized deductions and compare them against the standard deduction.

  Based on the following information, provide a recommendation on whether to use the standard deduction or itemized deductions, and suggest potential optimizations to minimize their tax liability.

  Filing Status: {{{filingStatus}}}
  Gross Income: {{{grossIncome}}}
  Itemized Deductions: {{{itemizedDeductions}}}
  Standard Deduction: {{{standardDeduction}}}

  Consider potential itemized deduction categories like:
  - Medical Expenses
  - State and Local Taxes (SALT)
  - Home Mortgage Interest
  - Charitable Contributions

  Explain the tax savings resulting from your recommended deduction strategy.
  `,
});

const itemizedDeductionOptimizerFlow = ai.defineFlow(
  {
    name: 'itemizedDeductionOptimizerFlow',
    inputSchema: ItemizedDeductionOptimizerInputSchema,
    outputSchema: ItemizedDeductionOptimizerOutputSchema,
  },
  async input => {
    const {output} = await itemizedDeductionOptimizerPrompt(input);
    return output!;
  }
);
