import { createFileRoute } from "@tanstack/react-router";
import { AnalyticsController } from "../server/controllers";

export const Route = createFileRoute("/api/analytics")({
  server: {
    handlers: {
      GET: async () => {
        const res = await AnalyticsController.getStats();
        return new Response(JSON.stringify(res), {
          status: res.success ? 200 : 500,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
