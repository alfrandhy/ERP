import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Eye, PencilIcon, PlusIcon, Search, Trash2Icon } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Customer List Data',
        href: route('customers.index'),
    },
];

interface Customer {
    id: number,
    name: string,
    code: string,
    telp: string,
    address: string,
    customer_logo: string,
    customer_logo_originalname: string,
    created_at: string,
    updated_at: string
}

export default function IndexCustomers({ customers }: { customers: Customer[] }) {
    const { flash } = usePage<{flash?: {success?: string; error?: string}}>().props;
    const flashMessage = flash?.success || flash?.error;
    const [showAlert, setShowAlert] = useState(Boolean(flashMessage));
    const [search, setSearch] = useState('');

    const filteredCustomers = customers.filter((customer) =>
        [customer.name, customer.code, customer.telp, customer.address]
            .join(' ')
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
    );

    useEffect(() => {
        if (flashMessage) {
            const timer = setTimeout(() => setShowAlert(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [flashMessage]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customers" />
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Customer management</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">Customers</h1>
                        <p className="mt-2 text-sm text-muted-foreground">Find and manage customer profiles and contact details.</p>
                    </div>
                    <Link
                        href={route('customers.create')}
                        className="inline-flex h-10 items-center gap-2 self-start rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 sm:self-auto"
                    >
                        <PlusIcon className="h-4 w-4" /> Add customer
                    </Link>
                </header>

                {showAlert && flashMessage && (
                    <Alert variant="default" className={`${flash?.success ? 'border-green-200 bg-green-50 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100' : 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100'} rounded-xl`}>
                        <AlertTitle className="font-semibold">{flash?.success ? 'Success' : 'Error'}</AlertTitle>
                        <AlertDescription>{flashMessage}</AlertDescription>
                    </Alert>
                )}

                <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
                        <div className="relative w-full sm:max-w-md">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search name, code, phone or address..."
                                aria-label="Search customers"
                                className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm shadow-sm outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Showing <span className="font-semibold text-foreground">{filteredCustomers.length}</span> of {customers.length} customers
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">#</th>
                                    <th className="px-4 py-3 font-semibold">Customer</th>
                                    <th className="px-4 py-3 font-semibold">Code</th>
                                    <th className="px-4 py-3 font-semibold">Phone</th>
                                    <th className="px-4 py-3 font-semibold">Address</th>
                                    <th className="px-4 py-3 font-semibold">Updated</th>
                                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredCustomers.length > 0 ? filteredCustomers.map((customer, index) => (
                                    <tr key={customer.id} className="transition hover:bg-muted/30">
                                        <td className="px-4 py-4 text-muted-foreground">{index + 1}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-3">
                                                {customer.customer_logo ? (
                                                    <img
                                                        src={asset(`/erp/customers/${customer.customer_logo}`)}
                                                        alt=""
                                                        loading="lazy"
                                                        className="h-10 w-10 rounded-xl border border-border bg-white object-contain p-1"
                                                    />
                                                ) : (
                                                    <div aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                                                        {customer.name.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-foreground">{customer.name}</p>
                                                    <p className="mt-1 text-xs text-muted-foreground">Added {customer.created_at}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            {customer.code ? (
                                                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">{customer.code}</span>
                                            ) : <span className="text-muted-foreground">Not set</span>}
                                        </td>
                                        <td className="px-4 py-4 text-foreground">{customer.telp || <span className="text-muted-foreground">Not set</span>}</td>
                                        <td className="max-w-sm px-4 py-4 text-muted-foreground">{customer.address || 'Not set'}</td>
                                        <td className="px-4 py-4 text-muted-foreground">{customer.updated_at}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex justify-end gap-1">
                                                <Link
                                                    aria-label={`View ${customer.name}`}
                                                    title="View customer"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                                    href={route('customers.show', customer.id)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                                <Link
                                                    aria-label={`Edit ${customer.name}`}
                                                    title="Edit customer"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                                    href={route('customers.edit', customer.id)}
                                                >
                                                    <PencilIcon className="h-4 w-4" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    aria-label={`Delete ${customer.name}`}
                                                    title="Delete customer"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() => {
                                                        if (confirm(`Delete customer ${customer.name}?`)) {
                                                            router.delete(route('customers.destroy', customer.id), { preserveScroll: true });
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
                                        <td colSpan={7} className="px-4 py-12 text-center">
                                            <p className="font-medium text-foreground">{customers.length ? 'No matching customers' : 'No customers yet'}</p>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {customers.length ? 'Try another search term.' : 'Add a customer to get started.'}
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
