"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { useIsMobile } from "@/hooks/use-mobile";
import { useDashboard } from "@/contexts/dashboard-context";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export const description = "Net amount over time chart";

const chartConfig = {
  netAmount: {
    label: "Net Amount",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function ChartAreaInteractive() {
  const isMobile = useIsMobile();
  const { transactions } = useDashboard();
  const [timeRange, setTimeRange] = React.useState("3m");

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("3m");
    }
  }, [isMobile]);

  // Generate chart data from transactions
  const chartData = React.useMemo(() => {
    if (transactions.length === 0) return [];

    // Group transactions by date and calculate running balance
    const dateMap = new Map<string, number>();

    // Sort transactions by date
    const sortedTransactions = [...transactions]
      .filter((t) => t.status === "completed")
      .sort((a, b) => new Date(a.initiatedAt).getTime() - new Date(b.initiatedAt).getTime());

    let runningBalance = 0;

    sortedTransactions.forEach((transaction) => {
      const date = new Date(transaction.initiatedAt).toISOString().split("T")[0];
      runningBalance += transaction.amount;
      dateMap.set(date, runningBalance);
    });

    // Convert to array format for the chart
    return Array.from(dateMap.entries()).map(([date, netAmount]) => ({
      date,
      netAmount: Math.round(netAmount * 100) / 100, // Round to 2 decimal places
    }));
  }, [transactions]);

  const filteredData = React.useMemo(() => {
    const now = new Date();
    let monthsToSubtract = 3;

    if (timeRange === "6m") {
      monthsToSubtract = 6;
    } else if (timeRange === "12m") {
      monthsToSubtract = 12;
    }

    const startDate = new Date(now);
    startDate.setMonth(startDate.getMonth() - monthsToSubtract);

    const startDateStr = startDate.toISOString().split("T")[0];
    const endDateStr = now.toISOString().split("T")[0];

    // Filter to the selected range
    const inRange = chartData.filter((item) => {
      const date = new Date(item.date);
      return date >= startDate;
    });

    // Pad with zeros when there isn't enough data to cover the whole range
    if (inRange.length === 0) {
      return [
        { date: startDateStr, netAmount: 0 },
        { date: endDateStr, netAmount: 0 },
      ];
    }

    const firstPointDate = new Date(inRange[0].date);
    if (firstPointDate > startDate) {
      inRange.unshift({ date: startDateStr, netAmount: 0 });
    }

    return inRange;
  }, [chartData, timeRange]);

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Net Amount</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">Running balance over time</span>
          <span className="@[540px]/card:hidden">Balance over time</span>
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={setTimeRange}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
          >
            <ToggleGroupItem value="3m">Last 3 months</ToggleGroupItem>
            <ToggleGroupItem value="6m">Last 6 months</ToggleGroupItem>
            <ToggleGroupItem value="12m">Last 12 months</ToggleGroupItem>
          </ToggleGroup>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select a value"
            >
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="3m" className="rounded-lg">
                Last 3 months
              </SelectItem>
              <SelectItem value="6m" className="rounded-lg">
                Last 6 months
              </SelectItem>
              <SelectItem value="12m" className="rounded-lg">
                Last 12 months
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillNetAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-netAmount)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-netAmount)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <YAxis
              width={56}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `€${Number(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  }}
                  formatter={(value) => [`€${Number(value).toFixed(2)}`, " Net Amount"]}
                  indicator="dot"
                />
              }
            />
            <Area dataKey="netAmount" type="natural" fill="url(#fillNetAmount)" stroke="var(--color-netAmount)" />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
