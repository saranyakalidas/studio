import type { LucideProps } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ForwardRefExoticComponent, RefAttributes } from "react";

type ResultsCardProps = {
    icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
    title: string;
    value: number;
    isCurrency?: boolean;
    isPercentage?: boolean;
};

export default function ResultsCard({ icon: Icon, title, value, isCurrency = false, isPercentage = false }: ResultsCardProps) {
    const formattedValue = isCurrency
        ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
        : isPercentage
        ? `${value.toFixed(2)}%`
        : new Intl.NumberFormat('en-US').format(value);

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formattedValue}</div>
            </CardContent>
        </Card>
    );
}
