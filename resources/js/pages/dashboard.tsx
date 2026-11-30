import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, ArrowRight, BriefcaseBusiness, CalendarClock, CheckCircle2, ClipboardList, Plus, Users } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: route('dashboard') }];

interface DashboardProps {
    metrics: {
        projects: number;
        customers: number;
        boqs: number;
        overdue: number;
        yearProjects: number;
    };
    today: string;
    userCount: number;
    notifications: { type: string; title: string; detail: string }[];
    upcomingProjects: { projectcode: string; customer: string; deliverydate: string; days: number }[];
    recentProjects: { projectcode: string; customer: string; category: string; performance: string }[];
}

const performanceTone = (performance: string) => {
    const value = performance?.toLowerCase();

    if (value?.includes('complete') || value?.includes('finish')) {
        return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    }

    if (value?.includes('delay') || value?.includes('problem')) {
        return 'bg-destructive/10 text-destructive';
    }

    return 'bg-amber-500/10 text-amber-700 dark:text-amber-300';
};

const noticeTone = (type: string) => {
    if (type === 'critical') {
        return {
            icon: AlertTriangle,
            color: 'bg-destructive/10 text-destructive',
        };
    }

    if (type === 'warning') {
        return {
            icon: AlertTriangle,
            color: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        };
    }

    return {
        icon: CalendarClock,
        color: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    };
};

export default function Dashboard({ metrics, today, userCount, notifications, upcomingProjects, recentProjects }: DashboardProps) {
    const stats = [
        {
            label: 'Total projects',
            value: metrics.projects,
            note: `${metrics.yearProjects} added this year`,
            icon: BriefcaseBusiness,
            href: route('projects.index'),
            color: 'bg-primary/10 text-primary',
        },
        {
            label: 'Customers',
            value: metrics.customers,
            note: 'Registered accounts',
            icon: Users,
            href: route('customers.index'),
            color: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
        },
        {
            label: 'BOQ items',
            value: metrics.boqs,
            note: 'Items across projects',
            icon: ClipboardList,
            href: route('boqs.index'),
            color: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
        },
        {
            label: 'Overdue deliveries',
            value: metrics.overdue,
            note: metrics.overdue ? 'Requires attention' : 'Everything is on schedule',
            icon: AlertTriangle,
            href: route('projects.index'),
            color: metrics.overdue ? 'bg-destructive/10 text-destructive' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="border-border bg-card flex flex-col gap-5 rounded-2xl border p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between md:p-7">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.18em] uppercase">Sabatani overview</p>
                        <h1 className="text-foreground mt-1 text-3xl font-semibold tracking-tight">Dashboard</h1>
                        <p className="text-muted-foreground mt-2 text-sm">A clear view of your projects, customers, and upcoming deliveries.</p>
                        <p className="text-foreground mt-3 text-sm font-medium">{today}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('projects.create')}
                            className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium shadow-sm transition hover:opacity-90"
                        >
                            <Plus className="h-4 w-4" />
                            New project
                        </Link>
                        <Link
                            href={route('purchase-requests.create')}
                            className="border-border bg-background text-foreground hover:bg-muted inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium shadow-sm transition"
                        >
                            <Plus className="h-4 w-4" />
                            Purchase request
                        </Link>
                    </div>
                </header>

                <section aria-label="Business summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map(({ label, value, note, icon: Icon, href, color }) => (
                        <Link
                            key={label}
                            href={href}
                            className="group border-border bg-card rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <span className="text-muted-foreground text-sm font-medium">{label}</span>
                                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
                                    <Icon className="h-5 w-5" />
                                </span>
                            </div>
                            <div className="mt-5 flex items-end justify-between gap-2">
                                <span className="text-foreground text-3xl font-semibold tracking-tight">{value}</span>
                                <ArrowRight className="text-muted-foreground group-hover:text-foreground mb-1 h-4 w-4 transition group-hover:translate-x-1" />
                            </div>
                            <p className="text-muted-foreground mt-1 text-xs">{note}</p>
                        </Link>
                    ))}
                </section>

                <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
                    <section className="border-border bg-card overflow-hidden rounded-2xl border shadow-sm">
                        <div className="border-border flex items-center justify-between border-b p-5">
                            <div>
                                <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Forward schedule</p>
                                <h2 className="text-foreground mt-1 text-xl font-semibold tracking-tight">Upcoming deliveries</h2>
                            </div>
                            <Link
                                href={route('projects.index')}
                                aria-label="View all projects"
                                className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 w-9 items-center justify-center rounded-lg transition"
                            >
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                        <div className="divide-border divide-y">
                            {upcomingProjects.length > 0 ? (
                                upcomingProjects.map((project) => (
                                    <Link
                                        key={project.projectcode}
                                        href={route('projects.show', project.projectcode)}
                                        className="hover:bg-muted/40 flex items-center justify-between gap-4 p-5 transition"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-foreground truncate font-medium">{project.projectcode}</p>
                                            <p className="text-muted-foreground mt-1 truncate text-sm">{project.customer}</p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="text-foreground text-sm font-medium">{project.deliverydate}</p>
                                            <p
                                                className={`mt-1 text-xs ${project.days <= 7 ? 'text-amber-700 dark:text-amber-300' : 'text-muted-foreground'}`}
                                            >
                                                {project.days === 0 ? 'Due today' : `Due in ${project.days} days`}
                                            </p>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="flex flex-col items-center px-6 py-10 text-center">
                                    <span className="bg-muted text-muted-foreground flex h-11 w-11 items-center justify-center rounded-full">
                                        <CalendarClock className="h-5 w-5" />
                                    </span>
                                    <p className="text-foreground mt-3 text-sm font-medium">No upcoming deliveries</p>
                                    <p className="text-muted-foreground mt-1 text-xs">Deliveries scheduled in the next 30 days will appear here.</p>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="border-border bg-card rounded-2xl border shadow-sm">
                        <div className="border-border border-b p-5">
                            <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Stay informed</p>
                            <h2 className="text-foreground mt-1 text-xl font-semibold tracking-tight">Attention needed</h2>
                        </div>
                        <div className="space-y-3 p-4">
                            {notifications.length > 0 ? (
                                notifications.map((notice) => {
                                    const { icon: Icon, color } = noticeTone(notice.type);

                                    return (
                                        <div key={notice.title} className="border-border bg-background flex gap-3 rounded-xl border p-4">
                                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
                                                <Icon className="h-4 w-4" />
                                            </span>
                                            <div>
                                                <p className="text-foreground text-sm font-medium">{notice.title}</p>
                                                <p className="text-muted-foreground mt-1 text-xs leading-5">{notice.detail}</p>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="flex items-center gap-3 rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                                    <span>No urgent notices. Everything is looking good.</span>
                                </div>
                            )}
                        </div>
                        <div className="bg-muted/60 mx-4 mb-4 flex items-center justify-between rounded-xl px-4 py-3">
                            <span className="text-muted-foreground text-xs">Active system users</span>
                            <span className="text-foreground text-sm font-semibold">{userCount}</span>
                        </div>
                    </section>
                </div>

                <section className="border-border bg-card overflow-hidden rounded-2xl border shadow-sm">
                    <div className="border-border flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Project register</p>
                            <h2 className="text-foreground mt-1 text-xl font-semibold tracking-tight">Recently added</h2>
                        </div>
                        <Link
                            href={route('projects.index')}
                            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 self-start text-sm font-medium transition sm:self-auto"
                        >
                            View all projects
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-xs tracking-wide uppercase">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Project code</th>
                                    <th className="px-5 py-3 font-medium">Customer</th>
                                    <th className="px-5 py-3 font-medium">Category</th>
                                    <th className="px-5 py-3 font-medium">Performance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-border divide-y">
                                {recentProjects.map((project) => (
                                    <tr key={project.projectcode} className="hover:bg-muted/30 transition">
                                        <td className="px-5 py-4 font-medium">
                                            <Link
                                                href={route('projects.show', project.projectcode)}
                                                className="text-foreground hover:text-primary transition"
                                            >
                                                {project.projectcode}
                                            </Link>
                                        </td>
                                        <td className="text-muted-foreground px-5 py-4">{project.customer || 'Unassigned'}</td>
                                        <td className="text-muted-foreground px-5 py-4">{project.category || '—'}</td>
                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${performanceTone(project.performance)}`}>
                                                {project.performance || 'In progress'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {recentProjects.length === 0 && (
                            <div className="flex flex-col items-center px-6 py-10 text-center">
                                <span className="bg-muted text-muted-foreground flex h-11 w-11 items-center justify-center rounded-full">
                                    <BriefcaseBusiness className="h-5 w-5" />
                                </span>
                                <p className="text-foreground mt-3 text-sm font-medium">No projects yet</p>
                                <p className="text-muted-foreground mt-1 text-xs">Create a project to see it in your dashboard.</p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
