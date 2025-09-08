import { MortgageCalculator } from '@/components/mortgage-calculator';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-headline text-primary tracking-tight sm:text-5xl">
            MortgageFriend
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            A simple, trustworthy tool to estimate your monthly mortgage payment. We don&apos;t store your data. Ever.
          </p>
        </div>
        <MortgageCalculator />
      </div>
    </main>
  );
}
