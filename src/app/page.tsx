import Header from '@/components/header';
import TaxCalculator from '@/components/tax-calculator';

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen w-full bg-background">
      <Header />
      <main className="flex flex-1 w-full max-w-5xl p-4 md:p-8">
        <TaxCalculator />
      </main>
    </div>
  );
}
