"use client";

import { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Calculator,
  Landmark,
  PiggyBank,
  Users,
  Percent,
  DollarSign,
  Info,
  Sparkles,
  FileText,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DeductionOptimizerSchema,
  FilingStatusSchema,
  type DeductionOptimizerFormState,
  type TaxLiability,
  type DeductionOptimization
} from "@/app/lib/definitions";
import { estimateTaxLiabilityAction, optimizeDeductionsAction } from "@/app/lib/actions";
import ResultsCard from "./results-card";

export default function TaxCalculator() {
  const [activeTab, setActiveTab] = useState("estimator");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taxLiabilityResult, setTaxLiabilityResult] = useState<TaxLiability | null>(null);
  const [deductionOptimizationResult, setDeductionOptimizationResult] = useState<DeductionOptimization | null>(null);
  const { toast } = useToast();

  const form = useForm<DeductionOptimizerFormState>({
    resolver: zodResolver(DeductionOptimizerSchema),
    defaultValues: {
      filingStatus: "Single",
      grossIncome: 1000000,
      itemizedDeductions: 150000,
    },
  });

  const onSubmit = async (values: DeductionOptimizerFormState) => {
    setIsSubmitting(true);
    setTaxLiabilityResult(null);
    setDeductionOptimizationResult(null);

    const liabilityResponse = await estimateTaxLiabilityAction({
        grossIncome: values.grossIncome,
        filingStatus: values.filingStatus,
    });

    if (liabilityResponse.error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: liabilityResponse.error,
        });
        setIsSubmitting(false);
        return;
    }

    if (liabilityResponse.data) {
        setTaxLiabilityResult(liabilityResponse.data);
    
        if (activeTab === 'optimizer') {
            const optimizerResponse = await optimizeDeductionsAction({
                filingStatus: values.filingStatus,
                grossIncome: values.grossIncome,
                itemizedDeductions: values.itemizedDeductions,
                standardDeduction: liabilityResponse.data.standardDeduction,
            });
            
            if (optimizerResponse.error) {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: optimizerResponse.error,
                });
            } else if (optimizerResponse.data) {
                setDeductionOptimizationResult(optimizerResponse.data);
            }
        }
    }

    setIsSubmitting(false);
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-2xl md:text-3xl">
          <Calculator className="w-8 h-8 text-primary" />
          Federal Income Tax Calculator
        </CardTitle>
        <CardDescription>
          Estimate your U.S. federal income tax liability for the current tax year. This calculator is for educational purposes only.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="estimator">Tax Estimator</TabsTrigger>
            <TabsTrigger value="optimizer">Deduction Optimizer</TabsTrigger>
          </TabsList>
          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <FormField
                        control={form.control}
                        name="filingStatus"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Filing Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <Users className="mr-2 h-4 w-4" />
                                    <SelectValue placeholder="Select your filing status" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {FilingStatusSchema.options.map((status) => (
                                    <SelectItem key={status} value={status}>
                                    {status}
                                    </SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="grossIncome"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Gross Annual Income</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                    <Input type="number" placeholder="e.g., 1000000" {...field} className="pl-10" />
                                </div>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <div className={activeTab === 'optimizer' ? 'block' : 'hidden'}>
                        <FormField
                            control={form.control}
                            name="itemizedDeductions"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Itemized Deductions</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                            <Input type="number" placeholder="e.g., 150000" {...field} className="pl-10" />
                                        </div>
                                    </FormControl>
                                    <FormDescription>
                                        Enter your total estimated itemized deductions.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">
                        {isSubmitting ? 'Calculating...' : (activeTab === 'estimator' ? 'Estimate Tax' : 'Calculate & Optimize')}
                    </Button>
                </div>

                <div className="flex flex-col space-y-4">
                  {taxLiabilityResult ? (
                    <>
                      <ResultsCard icon={DollarSign} title="Taxable Income" value={taxLiabilityResult.taxableIncome} isCurrency />
                      <ResultsCard icon={PiggyBank} title="Estimated Tax Liability" value={taxLiabilityResult.taxLiability} isCurrency />
                      <ResultsCard icon={Percent} title="Effective Tax Rate" value={taxLiabilityResult.effectiveTaxRate} isPercentage />
                      
                      {deductionOptimizationResult && activeTab === 'optimizer' && (
                         <Card className="bg-secondary/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg text-primary">
                                    <Sparkles className="w-5 h-5" />
                                    AI Deduction Recommendation
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <p className="text-sm">{deductionOptimizationResult.recommendation}</p>
                                {deductionOptimizationResult.taxSavings > 0 && 
                                    <p className="text-sm font-semibold">Estimated Savings: <span className="text-green-600 dark:text-green-400">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(deductionOptimizationResult.taxSavings)}</span></p>
                                }
                            </CardContent>
                         </Card>
                      )}
                       <Card className="mt-4 border-dashed">
                          <CardHeader className="pb-2">
                              <CardTitle className="text-base flex items-center gap-2">
                                  <Info className="w-4 h-4"/>
                                  How is this calculated?
                              </CardTitle>
                          </CardHeader>
                          <CardContent>
                              <p className="text-xs text-muted-foreground">
                                  Your tax is calculated using a progressive tax system, where different portions of your income are taxed at different rates (tax brackets). This estimate is based on current tax brackets and standard deductions. It does not account for all possible tax credits or other complex scenarios.
                              </p>
                          </CardContent>
                      </Card>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full bg-muted/50 rounded-lg p-8 text-center border-2 border-dashed">
                        <Info className="w-12 h-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold text-foreground">Awaiting Input</h3>
                        <p className="text-muted-foreground mt-2">Your tax estimate will appear here once you submit your information.</p>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </FormProvider>
        </Tabs>
      </CardContent>
    </Card>
  );
}
