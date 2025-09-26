"use server";

import { revalidatePath } from "next/cache";
import { estimateTaxLiability as estimateTaxLiabilityFlow } from "@/ai/flows/tax-liability-estimator";
import type { TaxLiabilityInput } from "@/ai/flows/tax-liability-estimator";
import { itemizedDeductionOptimizer as itemizedDeductionOptimizerFlow } from "@/ai/flows/itemized-deduction-optimizer";
import type { ItemizedDeductionOptimizerInput } from "@/ai/flows/itemized-deduction-optimizer";
import type { DeductionOptimization, TaxLiability } from "./definitions";

export async function estimateTaxLiabilityAction(
  input: TaxLiabilityInput
): Promise<{ data: TaxLiability | null; error: string | null }> {
  try {
    const result = await estimateTaxLiabilityFlow(input);
    revalidatePath("/");
    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { data: null, error: `Failed to estimate tax liability: ${errorMessage}` };
  }
}

export async function optimizeDeductionsAction(
  input: ItemizedDeductionOptimizerInput
): Promise<{ data: DeductionOptimization | null; error: string | null }> {
  try {
    const result = await itemizedDeductionOptimizerFlow({
        ...input,
        filingStatus: input.filingStatus === 'Qualifying Surviving Spouse' ? 'Qualifying Widow(er)' : input.filingStatus,
    });
    revalidatePath("/");
    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { data: null, error: `Failed to optimize deductions: ${errorMessage}` };
  }
}
