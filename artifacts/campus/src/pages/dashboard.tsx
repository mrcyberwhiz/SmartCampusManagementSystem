import { 
  useGetDashboardStats, 
  useGetDashboardAlerts 
} from "@workspace/api-client-react";
import { AppShell } from "@/components/layout/shell";
import { 
  Users, 
  Building, 
  CalendarCheck, 
  PartyPopper, 
  Percent, 
  Clock,
  AlertCircle,
  Info,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: alerts, isLoading: alertsLoading } = useGetDashboardAlerts();

  return (
    <AppShell>
      <div className="space-y-8">
        
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-card border border-border/50 shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent z-0" />
          <img 
            src={`${import.meta.env.BASE_URL}images/dashboard-banner.png`} 
            alt="Campus render" 
            className="absolute inset-y-0 right-0 w-1/2 object-cover mask-image-linear-right opacity-40 z-0"
          />
          <div className="relative z-10 p-8 sm:p-10">
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">
              Welcome back, Admin
            </h1>
            <p className="mt-2 text-muted-foreground text-lg max-w-xl">
              Here is what's happening around the campus today. You have {stats?.pendingBookings || 0} pending bookings requiring attention.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div>
          <h2 className="text-xl font-display font-bold mb-4">Campus Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard 
              title="Total Students" 
              value={stats?.totalStudents?.toLocaleString()} 
              icon={Users} 
              loading={statsLoading}
              trend="+2.5% this semester"
            />
            <StatCard 
              title="Active Facilities" 
              value={stats?.totalFacilities?.toLocaleString()} 
              icon={Building} 
              loading={statsLoading}
            />
            <StatCard 
              title="Occupancy Rate" 
              value={`${stats?.occupancyRate || 0}%`} 
              icon={Percent} 
              loading={statsLoading}
              trend="Peak hours currently"
            />
            <StatCard 
              title="Active Bookings" 
              value={stats?.activeBookings?.toLocaleString()} 
              icon={CalendarCheck} 
              loading={statsLoading}
            />
            <StatCard 
              title="Pending Approvals" 
              value={stats?.pendingBookings?.toLocaleString()} 
              icon={Clock} 
              loading={statsLoading}
              alert={stats?.pendingBookings ? true : false}
            />
            <StatCard 
              title="Upcoming Events" 
              value={stats?.upcomingEvents?.toLocaleString()} 
              icon={PartyPopper} 
              loading={statsLoading}
            />
          </div>
        </div>

        {/* Alerts Section */}
        <div>
          <h2 className="text-xl font-display font-bold mb-4">Recent Alerts & Notifications</h2>
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            {alertsLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading alerts...</div>
            ) : alerts?.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No recent alerts.</div>
            ) : (
              <div className="divide-y divide-border">
                {alerts?.map((alert) => (
                  <div key={alert.id} className="p-4 sm:p-6 flex items-start gap-4 hover:bg-muted/30 transition-colors">
                    <div className="mt-1 flex-shrink-0">
                      {alert.type === 'error' && <XCircle className="w-6 h-6 text-destructive" />}
                      {alert.type === 'warning' && <AlertCircle className="w-6 h-6 text-amber-500" />}
                      {alert.type === 'info' && <Info className="w-6 h-6 text-blue-500" />}
                      {alert.type === 'success' && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="font-semibold text-foreground truncate">{alert.title}</h3>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {format(new Date(alert.createdAt), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{alert.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </AppShell>
  );
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  loading, 
  trend,
  alert
}: { 
  title: string; 
  value?: string | number; 
  icon: any; 
  loading?: boolean;
  trend?: string;
  alert?: boolean;
}) {
  return (
    <div className="bg-card p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className={`p-2 rounded-xl ${alert ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'} group-hover:scale-110 transition-transform`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="mt-4">
        {loading ? (
          <div className="h-8 w-24 bg-muted animate-pulse rounded-md"></div>
        ) : (
          <h3 className="text-3xl font-display font-bold text-foreground">{value}</h3>
        )}
        {trend && !loading && (
          <p className="text-xs text-muted-foreground mt-2">{trend}</p>
        )}
      </div>
    </div>
  );
}
