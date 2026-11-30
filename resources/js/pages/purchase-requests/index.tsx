import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ClipboardList, Eye, PencilIcon, PlusIcon, Search, Trash2Icon } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Purchase Requests', href: route('purchase-requests.index') },
];

interface PurchaseRequest {
    id: number;
    pr_no: string;
    request_date: string;
    customer: string;
    specific_date: string | null;
    year_month: string;
    status: string;
    status_pr: string;
    checked: boolean;
    approved: boolean;
    reviewed_by_name: string | null;
    checked_by_name: string | null;
    approved_by_name: string | null;
    created_by_name: string | null;
    updated_by_name: string | null;
    created_at: string;
    updated_at: string;
}

const statusClass = (status: string) => {
    switch (status) {
        case 'Approved':
            return 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200';
        case 'Rejected':
            return 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200';
        case 'Checked':
            return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200';
        case 'Pending':
            return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200';
        default:
            return 'bg-muted text-muted-foreground';
    }
};

const priorityClass = (status: string) => {
    switch (status) {
        case 'Urgent request':
            return 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200';
        case 'Important request':
            return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200';
        default:
            return 'bg-muted text-muted-foreground';
    }
};

export default function IndexPurchaseRequests({ purchaseRequests }: { purchaseRequests: PurchaseRequest[] }) {
    const { flash } = usePage<{ flash?: { success?: string; error?: string } }>().props;
    const flashMessage = flash?.success || flash?.error;
    const [showAlert, setShowAlert] = useState(Boolean(flashMessage));
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    const filteredRequests = purchaseRequests.filter((purchaseRequest) => {
        const matchesSearch = [
            purchaseRequest.pr_no,
            purchaseRequest.customer,
            purchaseRequest.status,
            purchaseRequest.status_pr,
            purchaseRequest.reviewed_by_name,
            purchaseRequest.year_month,
            purchaseRequest.checked_by_name,
            purchaseRequest.approved_by_name,
            purchaseRequest.created_by_name,
            purchaseRequest.updated_by_name,
        ].join(' ').toLowerCase().includes(search.trim().toLowerCase());

        return matchesSearch
            && (!statusFilter || purchaseRequest.status_pr === statusFilter)
            && (!priorityFilter || purchaseRequest.status === priorityFilter);
    });

    useEffect(() => {
        if (flashMessage) {
            const timer = setTimeout(() => setShowAlert(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [flashMessage]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Purchase Requests" />
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Procurement</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">Purchase Requests</h1>
                        <p className="mt-2 text-sm text-muted-foreground">Track request details, approvals, and supporting documents.</p>
                    </div>
                    <Link
                        href={route('purchase-requests.create')}
                        className="inline-flex h-10 items-center gap-2 self-start rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 sm:self-auto"
                    >
                        <PlusIcon className="h-4 w-4" /> New request
                    </Link>
                </header>

                {showAlert && flashMessage && (
                    <Alert variant="default" className={`${flash?.success ? 'border-green-200 bg-green-50 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100' : 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100'} rounded-xl`}>
                        <AlertTitle className="font-semibold">{flash?.success ? 'Success' : 'Error'}</AlertTitle>
                        <AlertDescription>{flashMessage}</AlertDescription>
                    </Alert>
                )}

                <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between md:p-5">
                        <div className="relative w-full lg:max-w-md">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search PR number, customer, priority or user..."
                                aria-label="Search purchase requests"
                                className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm shadow-sm outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <select
                                value={priorityFilter}
                                onChange={(event) => setPriorityFilter(event.target.value)}
                                aria-label="Filter by request priority"
                                className="h-11 rounded-xl border border-input bg-background px-3 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="">All priorities</option>
                                {['Normal request', 'Important request', 'Urgent request'].map((status) => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                aria-label="Filter by PR status"
                                className="h-11 rounded-xl border border-input bg-background px-3 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="">All statuses</option>
                                {['Draft', 'Pending', 'Checked', 'Approved', 'Rejected'].map((status) => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                            <p className="text-sm text-muted-foreground">
                                <span className="font-semibold text-foreground">{filteredRequests.length}</span> of {purchaseRequests.length} requests
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1200px] text-left text-sm">
                            <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">PR number</th>
                                    <th className="px-4 py-3 font-semibold">Request</th>
                                    <th className="px-4 py-3 font-semibold">Customer</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                    <th className="px-4 py-3 font-semibold">Status PR</th>
                                    <th className="px-4 py-3 font-semibold">Year Month</th>
                                    <th className="px-4 py-3 font-semibold">Workflow</th>
                                    <th className="px-4 py-3 font-semibold">Updated</th>
                                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredRequests.length > 0 ? filteredRequests.map((purchaseRequest) => (
                                    <tr key={purchaseRequest.id} className="transition hover:bg-muted/30">
                                        <td className="px-4 py-4 font-medium text-foreground">{purchaseRequest.pr_no}</td>
                                        <td className="px-4 py-4">
                                            <span className="block text-foreground">{purchaseRequest.request_date}</span>
                                            {purchaseRequest.specific_date && (
                                                <span className="mt-1 block text-xs text-muted-foreground">Specific: {purchaseRequest.specific_date}</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4 text-foreground">{purchaseRequest.customer}</td>
                                        <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityClass(purchaseRequest.status)}`}>{purchaseRequest.status}</span></td>
                                        <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(purchaseRequest.status_pr)}`}>{purchaseRequest.status_pr}</span></td>
                                        <td className="px-4 py-4 text-muted-foreground">{purchaseRequest.year_month}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {purchaseRequest.reviewed_by_name && <span className="rounded-full bg-violet-100 px-2 py-1 text-[11px] font-medium text-violet-800 dark:bg-violet-950 dark:text-violet-200">Review: {purchaseRequest.reviewed_by_name}</span>}
                                                {purchaseRequest.checked_by_name && <span className="rounded-full bg-blue-100 px-2 py-1 text-[11px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200">Checked: {purchaseRequest.checked_by_name}</span>}
                                                {purchaseRequest.approved_by_name && <span className="rounded-full bg-green-100 px-2 py-1 text-[11px] font-medium text-green-800 dark:bg-green-950 dark:text-green-200">Approved: {purchaseRequest.approved_by_name}</span>}
                                                {purchaseRequest.checked && <span className="rounded-full bg-blue-100 px-2 py-1 text-[11px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200">Checked</span>}
                                                {purchaseRequest.approved && <span className="rounded-full bg-green-100 px-2 py-1 text-[11px] font-medium text-green-800 dark:bg-green-950 dark:text-green-200">Approved</span>}
                                                {!purchaseRequest.reviewed_by_name && !purchaseRequest.checked_by_name && !purchaseRequest.approved_by_name && !purchaseRequest.checked && !purchaseRequest.approved && <span className="text-xs text-muted-foreground">No assignments or steps yet</span>}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="block text-muted-foreground">{purchaseRequest.updated_at}</span>
                                            <span className="mt-1 block text-xs text-muted-foreground">{purchaseRequest.updated_by_name || 'User not available'}</span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex justify-end gap-1">
                                                <Link
                                                    aria-label={`View ${purchaseRequest.pr_no}`}
                                                    title="View request"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                                    href={route('purchase-requests.show', purchaseRequest.id)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                                <Link
                                                    aria-label={`Edit ${purchaseRequest.pr_no}`}
                                                    title="Edit request"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                                    href={route('purchase-requests.edit', purchaseRequest.id)}
                                                >
                                                    <PencilIcon className="h-4 w-4" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    aria-label={`Delete ${purchaseRequest.pr_no}`}
                                                    title="Delete request"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() => {
                                                        if (confirm(`Delete purchase request ${purchaseRequest.pr_no}?`)) {
                                                            router.delete(route('purchase-requests.destroy', purchaseRequest.id), { preserveScroll: true });
                                                        }
                                                    }}
                                                >
                                                    <Trash2Icon className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={10} className="px-4 py-12 text-center">
                                            <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground/60" />
                                            <p className="mt-3 font-medium text-foreground">{purchaseRequests.length ? 'No matching requests' : 'No purchase requests yet'}</p>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {purchaseRequests.length ? 'Try another search or status filter.' : 'Create a request to begin tracking approvals.'}
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
