'use server';
/**
 * @fileOverview A Genkit flow that provides contextual disclaimers based on user input for mortgage calculations.
 *
 * - generateDisclaimer - A function that generates a disclaimer based on mortgage details.
 * - DisclaimerInput - The input type for the generateDisclaimer function.
 * - DisclaimerOutput - The return type for the generateDisclaimer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DisclaimerInputSchema = z.object({
  principal: z.number().describe('The principal amount of the mortgage.'),
  interestRate: z.number().describe('The annual interest rate of the mortgage.'),
  loanTerm: z.number().describe('The loan term in years.'),
});
export type DisclaimerInput = z.infer<typeof DisclaimerInputSchema>;

const DisclaimerOutputSchema = z.object({
  disclaimer: z.string().describe('A disclaimer message based on the input values.'),
});
export type DisclaimerOutput = z.infer<typeof DisclaimerOutputSchema>;

export async function generateDisclaimer(input: DisclaimerInput): Promise<DisclaimerOutput> {
  return generateDisclaimerFlow(input);
}

const disclaimerPrompt = ai.definePrompt({
  name: 'disclaimerPrompt',
  input: {schema: DisclaimerInputSchema},
  output: {schema: DisclaimerOutputSchema},
  prompt: `Based on the following mortgage details, generate a disclaimer message if the values are considered atypical or could lead to financial implications for the user. Consider very high interest rates or very long loan terms as scenarios requiring a disclaimer.\n\nPrincipal Amount: {{{principal}}}\nInterest Rate: {{{interestRate}}}\nLoan Term (years): {{{loanTerm}}}\n\nIf the interest rate is higher than 10% or the loan term is longer than 30 years, generate a disclaimer message explaining the risks associated with high interest rates or long loan terms. Otherwise, return an empty string for the disclaimer field, indicating no disclaimer is needed.`,
});

const generateDisclaimerFlow = ai.defineFlow(
  {
    name: 'generateDisclaimerFlow',
    inputSchema: DisclaimerInputSchema,
    outputSchema: DisclaimerOutputSchema,
  },
  async input => {
    const {output} = await disclaimerPrompt(input);
    return output!;
  }
);
