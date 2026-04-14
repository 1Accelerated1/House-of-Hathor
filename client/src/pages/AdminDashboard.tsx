import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, CalendarCheck, Star, TrendingUp, Plus } from "lucide-react";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useState } from "react";
import ManualLeadModal from "@/components/ManualLeadModal";

const STATUS_COLORS: Record<string, string> = {
  new: "#3b82f6",
  nurturing: "#f59e0b",
  booked: "#8b5cf6",
  client: "#10b981",
  lost: "#6b7280",
};

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  nurturing: "Nurturing",
  booked: "Booked",
  client: "Client",
  lost: "Lost",
};

export default function AdminDashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const [showManual, setShowManual] = useState(false);

  const statusData = stats
    ? Object.entries(stats.byStatus).map(([status, count]) => ({
        status: STATUS_LABELS[status] ?? status,
        count,
        color: STATUS_COLORS[status] ?? "#94a3b8",
      }))
    : [];

  const statCards = [
    {
      label: "Total Leads",
      value: stats?.total ?? 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Nurturing",
      value: stats?.byStatus?.nurturing ?? 0,
      icon: TrendingUp,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Booked",
      value: stats?.byStatus?.booked ?? 0,
      icon: CalendarCheck,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Clients",
      value: stats?.byStatus?.client ?? 0,
      icon: Star,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Overview of your lead pipeline</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowManual(true)} size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Lead
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/capture">Open Kiosk Form</Link>
            </Button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <Card key={card.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.label}</p>
                    <p className="text-3xl font-bold text-foreground mt-1">
                      {isLoading ? "—" : card.value}
                    </p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl ${card.bg} flex items-center justify-center`}>
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Leads by Status</CardTitle>
            </CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={statusData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {statusData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                  No leads yet — start capturing at events!
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top events */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Top Lead Sources</CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.byEvent && stats.byEvent.length > 0 ? (
                <div className="space-y-3">
                  {stats.byEvent.map((e, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{e.eventName}</p>
                        <div className="w-full bg-muted rounded-full h-1.5 mt-1">
                          <div
                            className="bg-primary h-1.5 rounded-full"
                            style={{ width: `${Math.min(100, (e.count / (stats.total || 1)) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-foreground">{e.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                  No event data yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent leads */}
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Leads</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/leads">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats?.recentLeads && stats.recentLeads.length > 0 ? (
              <div className="divide-y divide-border">
                {stats.recentLeads.map((lead) => (
                  <Link key={lead.id} href={`/admin/leads/${lead.id}`}>
                    <div className="flex items-center gap-3 py-3 hover:bg-muted/30 -mx-2 px-2 rounded-lg cursor-pointer transition-colors">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                        {lead.firstName[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {lead.firstName} {lead.lastName ?? ""}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{lead.email}</p>
                      </div>
                      <Badge
                        variant="secondary"
                        className={`text-xs capitalize status-${lead.status}`}
                      >
                        {lead.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground hidden sm:block">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm">
                No leads yet. Use the{" "}
                <Link href="/capture">
                  <span className="text-primary underline cursor-pointer">capture form</span>
                </Link>{" "}
                or add one manually.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ManualLeadModal open={showManual} onClose={() => setShowManual(false)} />
    </AdminLayout>
  );
}
