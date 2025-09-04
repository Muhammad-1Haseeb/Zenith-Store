import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import Spinner from "./Spinner";
import { supabase } from "../services/supabaseClient";
import { formatCurrency } from "../utils/helpers";

type SalesPoint = {
  date: string;
  sales: number;
};

const SalesOverTimeChart: React.FC = () => {
  const [data, setData] = useState<SalesPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      setError(null);
      try {
        // FIX: Use a standard .from().select() GET request, which is more reliable
        // than the rpc() POST call that was causing the 400 error.
        const { data: rpcData, error: rpcError } = await supabase
          .from("get_daily_sales_utc")
          .select("*");

        if (rpcError) {
          throw rpcError;
        }

        // 1. Create a map representing the last 7 days in the user's LOCAL timezone.
        // This ensures the chart's x-axis is always correct for the user.
        const last7Days = new Map<string, number>();
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          last7Days.set(key, 0);
        }

        // 2. Populate the local-day map with data from the UTC query.
        if (rpcData && rpcData.length > 0) {
          rpcData.forEach((row: { utc_date: string; sales: number }) => {
            // Parse the UTC date string correctly by indicating it's UTC.
            const dateObj = new Date(row.utc_date + "T00:00:00Z");

            // Convert UTC date to the user's local date string to find the correct bucket.
            const localDateKey = dateObj.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            });

            // If this date falls within the user's last 7 days, add the sales.
            if (last7Days.has(localDateKey)) {
              last7Days.set(
                localDateKey,
                (last7Days.get(localDateKey) || 0) + row.sales
              );
            }
          });
        }
        
        // 3. Convert the map to an array for the chart.
        const chartData = Array.from(last7Days, ([date, sales]) => ({
          date,
          sales,
        }));

        setData(chartData);

        // Check if there's actually any data to show.
        if (chartData.every(d => d.sales === 0)) {
           setError("No sales data available for the last 7 days.");
        }

      } catch (err: any) {
        console.error("Sales fetch failed:", err);
        let errorMessage = "Could not load sales chart data.";
        if(err.message?.includes("relation \"public.get_daily_sales_utc\" does not exist")) {
            errorMessage = "Database function is missing. Please run the SQL from the instructions in your Supabase SQL Editor.";
        }
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, []);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold">Sales Over Last 7 Days</h3>
      </div>
      <div className="h-96">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Spinner />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-red-500">
            {error}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(v) => formatCurrency(v)} />
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name.charAt(0).toUpperCase() + name.slice(1),
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                name="Sales"
                stroke="#111827"
                strokeWidth={2}
                activeDot={{ r: 6 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default SalesOverTimeChart;