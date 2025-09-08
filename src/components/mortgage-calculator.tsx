"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { DollarSign, Percent, CalendarClock, Loader2, AlertTriangle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { generateDisclaimer } from '@/ai/flows/contextual-disclaimers';

const formSchema = z.object({
  principal: z.coerce.number().min(1, { message: 'Principal must be greater than 0.' }),
  interestRate: z.coerce.number().min(0.1, { message: 'Interest rate must be positive.' }).max(100, { message: 'Interest rate seems too high.'}),
  loanTerm: z.coerce.number().int().min(1, { message: 'Loan term must be at least 1 year.' }).max(50, { message: 'Loan term seems too long.' }),
});

type FormValues = z.infer<typeof formSchema>;

export function MortgageCalculator() {
  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
  const [disclaimer, setDisclaimer] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 100000,
      interestRate: 5,
      loanTerm: 30,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setMonthlyPayment(null);
    setDisclaimer('');

    // standard mortgage calculation
    const principal = values.principal;
    const monthlyInterestRate = values.interestRate / 100 / 12;
    const numberOfPayments = values.loanTerm * 12;

    let payment = 0;
    if (monthlyInterestRate > 0) {
        payment = principal * (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) / (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);
    } else {
        payment = principal / numberOfPayments;
    }
    
    // Simulate network delay for a better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    setMonthlyPayment(payment);
    
    try {
        const disclaimerResult = await generateDisclaimer({
            principal: values.principal,
            interestRate: values.interestRate,
            loanTerm: values.loanTerm,
        });
        if(disclaimerResult.disclaimer) {
            setDisclaimer(disclaimerResult.disclaimer);
        }
    } catch (error) {
        console.error("Error generating disclaimer:", error);
        // Silently fail on disclaimer error, it's not critical path.
    }

    setIsLoading(false);
  };
  
  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">Estimate Your Payment</CardTitle>
        <CardDescription>Enter your loan details below.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="principal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Principal Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <Input type="number" placeholder="e.g., 300000" className="pl-10" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="interestRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Annual Interest Rate</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Percent className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <Input type="number" step="0.01" placeholder="e.g., 5.25" className="pl-10" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="loanTerm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Loan Term (Years)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <CalendarClock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <Input type="number" placeholder="e.g., 30" className="pl-10" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-stretch space-y-4">
            <Button type="submit" disabled={isLoading} className="w-full bg-accent text-accent-foreground hover:bg-accent/90" size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Calculating...
                </>
              ) : (
                'Calculate Monthly Payment'
              )}
            </Button>
            
            {monthlyPayment !== null && !isLoading && (
              <div className="pt-4 text-center animate-in fade-in-50 duration-500">
                <Card className="bg-secondary/50">
                    <CardHeader>
                        <CardDescription>Your estimated monthly payment</CardDescription>
                        <CardTitle className="text-4xl font-bold font-headline text-primary">
                        {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: 'USD',
                        }).format(monthlyPayment)}
                        </CardTitle>
                    </CardHeader>
                    {disclaimer && (
                        <CardContent>
                            <Alert variant="default">
                                <AlertTriangle className="h-4 w-4 text-primary" />
                                <AlertTitle className="text-primary font-bold">Heads up!</AlertTitle>
                                <AlertDescription>
                                    {disclaimer}
                                </AlertDescription>
                            </Alert>
                        </CardContent>
                    )}
                </Card>
              </div>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
