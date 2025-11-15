import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Target, CheckCircle, XCircle } from "lucide-react";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
const TIER_COLORS = { tier1: '#3b82f6', tier2: '#10b981', tier3: '#94a3b8' };

export default function Analytics() {
  const { data: stats, isLoading } = trpc.analytics.stats.useQuery();

  if (isLoading) {
    return <div className="text-center py-12">Loading analytics...</div>;
  }

  if (!stats) {
    return <div className="text-center py-12">No data available</div>;
  }

  const statusData = [
    { name: "Applied", value: stats.byStatus.applied + stats.byStatus.in_progress, color: '#3b82f6' },
    { name: "Interview", value: stats.byStatus.interview, color: '#10b981' },
    { name: "Offer", value: stats.byStatus.offer + stats.byStatus.accepted, color: '#f59e0b' },
    { name: "Rejected", value: stats.byStatus.rejected, color: '#ef4444' },
  ].filter(item => item.value > 0);

  const tierData = [
    { tier: "Tier 1", total: stats.byTier.tier1.total, offers: stats.byTier.tier1.offer, rejected: stats.byTier.tier1.rejected },
    { tier: "Tier 2", total: stats.byTier.tier2.total, offers: stats.byTier.tier2.offer, rejected: stats.byTier.tier2.rejected },
    { tier: "Tier 3", total: stats.byTier.tier3.total, offers: stats.byTier.tier3.offer, rejected: stats.byTier.tier3.rejected },
  ];

  const successRate = stats.totalApplications > 0
    ? ((stats.byStatus.offer + stats.byStatus.accepted) / stats.totalApplications * 100).toFixed(1)
    : 0;

  const interviewRate = stats.totalApplications > 0
    ? (stats.byStatus.interview / stats.totalApplications * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600 mt-2">Track your application performance and success rates</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Target className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalApplications}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interview Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{interviewRate}%</div>
            <p className="text-xs text-gray-600 mt-1">{stats.byStatus.interview} interviews</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{successRate}%</div>
            <p className="text-xs text-gray-600 mt-1">{stats.byStatus.offer + stats.byStatus.accepted} offers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejection Rate</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalApplications > 0 ? ((stats.byStatus.rejected / stats.totalApplications) * 100).toFixed(1) : 0}%
            </div>
            <p className="text-xs text-gray-600 mt-1">{stats.byStatus.rejected} rejected</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Application Status Distribution</CardTitle>
            <CardDescription>Current status of all applications</CardDescription>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">No application data yet</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Success by Agency Tier</CardTitle>
            <CardDescription>Offers and rejections by agency tier</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tierData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tier" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="offers" fill="#10b981" name="Offers" />
                <Bar dataKey="rejected" fill="#ef4444" name="Rejected" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Statistics by Tier</CardTitle>
          <CardDescription>Breakdown of applications by agency tier</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(stats.byTier).map(([tier, data]) => (
              <div key={tier} className="border-b pb-4 last:border-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold capitalize">{tier.replace('tier', 'Tier ')}</h3>
                  <span className="text-sm text-gray-600">{data.total} total</span>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Applied:</span>
                    <span className="ml-2 font-medium">{data.applied}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Interview:</span>
                    <span className="ml-2 font-medium">{data.interview}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Offers:</span>
                    <span className="ml-2 font-medium text-green-600">{data.offer}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Rejected:</span>
                    <span className="ml-2 font-medium text-red-600">{data.rejected}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
