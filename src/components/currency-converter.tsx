import { useState, useMemo } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { ArrowRightLeft, RefreshCw, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { getCurrencyRates, convertBudget, refreshRates } from "@/lib/store.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function CurrencyConverter({
  defaultAmount = 100000,
  defaultFrom = "USD",
}: {
  defaultAmount?: number;
  defaultFrom?: string;
}) {
  const fetchRates = useServerFn(getCurrencyRates);
  const convert = useServerFn(convertBudget);
  const refresh = useServerFn(refreshRates);

  const { data: rates, isLoading } = useQuery({
    queryKey: ["currencyRates"],
    queryFn: () => fetchRates(),
  });

  const [amount, setAmount] = useState(defaultAmount);
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState("MWK");
  const [converted, setConverted] = useState<number | null>(null);
  const [converting, setConverting] = useState(false);

  const lastUpdated = rates?.[0]?.lastUpdated;

  async function handleConvert() {
    setConverting(true);
    try {
      const res = await convert({ data: { amount, from, to } });
      setConverted(res.amount);
    } catch {
      toast.error("Conversion failed", {
        description: "Could not reach the live exchange rate service.",
      });
    } finally {
      setConverting(false);
    }
  }

  async function handleRefresh() {
    try {
      await refresh({ data: {} });
      toast.success("Exchange rates refreshed", {
        description: "Live FX rates updated for all currencies.",
      });
    } catch {
      toast.error("Could not refresh rates");
    }
  }

  const formatted = useMemo(() => {
    if (converted === null) return null;
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: to,
        maximumFractionDigits: 0,
      }).format(converted);
    } catch {
      return `${converted.toLocaleString()} ${to}`;
    }
  }, [converted, to]);

  return (
    <Card className="card-elevated">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ArrowRightLeft className="h-5 w-5 text-primary" /> Currency Converter
          </CardTitle>
          <CardDescription>Live exchange rates across programme currencies</CardDescription>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRefresh}
          aria-label="Refresh rates"
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] items-end">
          <div>
            <label className="text-xs font-bold">Amount</label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={0}
            />
          </div>
          <div className="hidden sm:flex flex-col items-center pb-2">
            <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold">From</label>
              <Select value={from} onValueChange={setFrom}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(rates ?? []).map((r) => (
                    <SelectItem key={r.code} value={r.code}>
                      {r.code} — {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold">To</label>
              <Select value={to} onValueChange={setTo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(rates ?? []).map((r) => (
                    <SelectItem key={r.code} value={r.code}>
                      {r.code} — {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <Button
          onClick={handleConvert}
          disabled={converting || isLoading}
          className="w-full gap-2 font-semibold"
        >
          <TrendingUp className="h-4 w-4" />
          {converting ? "Converting…" : "Convert with live rate"}
        </Button>

        {converted !== null && (
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-center">
            <p className="text-xs text-muted-foreground">
              {amount.toLocaleString()} {from} =
            </p>
            <p className="font-display text-2xl font-extrabold text-primary">{formatted}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Rate updated {lastUpdated ? new Date(lastUpdated).toLocaleString() : "—"}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {(rates ?? []).slice(0, 6).map((r) => (
            <Badge key={r.code} variant="outline" className="gap-1">
              <span className="font-bold">{r.code}</span>
              <span className="text-muted-foreground">
                {r.rateToUSD.toLocaleString(undefined, { maximumFractionDigits: 4 })}
              </span>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
