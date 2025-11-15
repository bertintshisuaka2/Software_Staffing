import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Briefcase, FileText, Sparkles, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: agencies } = trpc.agencies.list.useQuery();
  const { data: applications } = trpc.applications.list.useQuery();
  const { data: profiles } = trpc.profiles.list.useQuery();
  const { data: resume } = trpc.resume.get.useQuery();

  const stats = [
    {
      title: "Total Agencies",
      value: agencies?.length || 0,
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      link: "/agencies",
    },
    {
      title: "Active Applications",
      value: applications?.filter(a => ["applied", "in_progress", "interview"].includes(a.status)).length || 0,
      icon: Briefcase,
      color: "text-green-600",
      bgColor: "bg-green-50",
      link: "/applications",
    },
    {
      title: "Generated Profiles",
      value: profiles?.length || 0,
      icon: Sparkles,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      link: "/profiles",
    },
    {
      title: "Total Applications",
      value: applications?.length || 0,
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      link: "/applications",
    },
  ];

  const recentApplications = applications?.slice(0, 5) || [];
  const agencyMap = new Map(agencies?.map(a => [a.id, a.name]) || []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Track your job search progress and manage applications</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} href={stat.link}>
              <a>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              </a>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with your job search</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/resume">
            <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
              <FileText className="h-6 w-6" />
              <span>{resume ? "Edit Resume" : "Create Resume"}</span>
            </Button>
          </Link>
          <Link href="/agencies">
            <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
              <Building2 className="h-6 w-6" />
              <span>Add Agency</span>
            </Button>
          </Link>
          <Link href="/applications">
            <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
              <Briefcase className="h-6 w-6" />
              <span>Track Application</span>
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Recent Applications */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Applications</CardTitle>
          <CardDescription>Your latest job applications</CardDescription>
        </CardHeader>
        <CardContent>
          {recentApplications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Briefcase className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>No applications yet</p>
              <Link href="/applications">
                <Button variant="link" className="mt-2">
                  Create your first application
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentApplications.map((app) => (
                <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {agencyMap.get(app.agencyId) || "Unknown Agency"}
                    </p>
                    {app.position && (
                      <p className="text-sm text-gray-600">{app.position}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      app.status === "applied" ? "bg-blue-100 text-blue-700" :
                      app.status === "in_progress" ? "bg-yellow-100 text-yellow-700" :
                      app.status === "interview" ? "bg-purple-100 text-purple-700" :
                      app.status === "offer" ? "bg-green-100 text-green-700" :
                      app.status === "rejected" ? "bg-red-100 text-red-700" :
                      app.status === "accepted" ? "bg-green-100 text-green-700" :
                      "bg-gray-100 text-gray-700"
                    }`}>
                      {app.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
