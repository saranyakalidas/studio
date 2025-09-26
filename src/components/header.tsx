import { Calculator } from 'lucide-react';

export default function Header() {
  return (
    <header className="w-full p-4 border-b bg-card">
      <div className="max-w-5xl mx-auto flex items-center gap-3">
        <div className="p-2 bg-primary rounded-lg">
          <Calculator className="w-6 h-6 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold font-headline text-foreground">
          TaxWise
        </h1>
      </div>
    </header>
  );
}
