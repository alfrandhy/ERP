import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { ArrowLeftIcon, LoaderCircle } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

interface CustomerFormProps {
    customer?: {
        id?: number;
        name?: string;
        code?: string | null;
        customer_logo?: string | null;
        telp?: string | null;
        address?: string | null;
    };
    isView?: boolean;
    isEdit?: boolean;
}

export default function FormCustomer({ customer, isView = false, isEdit = false }: CustomerFormProps) {
    const [selectedLogoName, setSelectedLogoName] = useState('');
    const title = isView ? 'Customer Details' : isEdit ? 'Edit Customer' : 'Create Customer';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Customer List', href: route('customers.index') },
        { title, href: isEdit && customer?.id ? route('customers.edit', customer.id) : route('customers.create') },
    ];

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: customer?.name || '',
        code: customer?.code || '',
        customer_logo: null as File | null,
        telp: customer?.telp || '',
        address: customer?.address || '',
    });

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (isEdit) {
            if (!customer?.id) {
                throw new Error('Cannot update a customer without its record ID.');
            }

            put(route('customers.update', customer.id), {
                onSuccess: () => reset(),
            });
            return;
        }
        post(route('customers.store'), {
            onSuccess: () => reset(),
        });
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setData('customer_logo', file);
            setSelectedLogoName(file.name);
        }
    };

    const inputClassName = 'h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60';
    const labelClassName = 'text-sm font-medium text-foreground';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex items-start gap-4">
                    <Link
                        href={route('customers.index')}
                        aria-label="Back to customer list"
                        className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:bg-muted hover:text-foreground"
                    >
                        <ArrowLeftIcon className="h-5 w-5" />
                    </Link>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Customer management</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h1>
                            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                                {isView ? 'Read only' : isEdit ? 'Editing' : 'New customer'}
                            </span>
                        </div>
                        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                            {isView ? 'Review customer contact details and profile.' : 'Maintain clear customer details and contact information.'}
                        </p>
                    </div>
                </header>

                <form onSubmit={submit} autoComplete="on" className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">01</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Customer profile</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Basic customer identity and contact details.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="grid gap-2">
                                <label htmlFor="name" className={labelClassName}>Customer name <span className="text-destructive">*</span></label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    placeholder="Enter customer name"
                                    className={`${inputClassName} ${errors.name ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    autoComplete="organization"
                                    aria-invalid={Boolean(errors.name)}
                                />
                                {errors.name && <InputError message={errors.name} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="code" className={labelClassName}>Customer code <span className="text-xs font-normal text-muted-foreground">(Optional)</span></label>
                                <input
                                    id="code"
                                    name="code"
                                    type="text"
                                    value={data.code}
                                    onChange={(event) => setData('code', event.target.value)}
                                    placeholder="Enter customer code"
                                    className={`${inputClassName} ${errors.code ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    aria-invalid={Boolean(errors.code)}
                                />
                                {errors.code && <InputError message={errors.code} />}
                            </div>
                            <div className="grid gap-2 md:col-span-2">
                                <label htmlFor="telp" className={labelClassName}>Phone number <span className="text-xs font-normal text-muted-foreground">(Optional)</span></label>
                                <input
                                    id="telp"
                                    name="telp"
                                    type="tel"
                                    value={data.telp}
                                    onChange={(event) => setData('telp', event.target.value)}
                                    placeholder="e.g. (022) 65432111"
                                    maxLength={15}
                                    className={`${inputClassName} ${errors.telp ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    autoComplete="tel"
                                    aria-invalid={Boolean(errors.telp)}
                                />
                                {errors.telp && <InputError message={errors.telp} />}
                            </div>
                        </div>
                    </section>

                    <section className="p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">02</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Contact and branding</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Add the customer address and optional logo.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="grid gap-2 md:col-span-2">
                                <label htmlFor="address" className={labelClassName}>Address <span className="text-xs font-normal text-muted-foreground">(Optional)</span></label>
                                <textarea
                                    id="address"
                                    name="address"
                                    value={data.address}
                                    onChange={(event) => setData('address', event.target.value)}
                                    placeholder="Enter customer address"
                                    rows={3}
                                    className={`min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 ${errors.address ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    autoComplete="street-address"
                                    aria-invalid={Boolean(errors.address)}
                                />
                                {errors.address && <InputError message={errors.address} />}
                            </div>
                            {customer?.customer_logo && (
                                <div className="grid gap-2 md:col-span-2">
                                    <p className={labelClassName}>{isView ? 'Customer logo' : 'Current logo'}</p>
                                    <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/30 p-4">
                                        <img
                                            src={asset(`/erp/customers/${customer.customer_logo}`)}
                                            alt={`${customer.name ?? 'Customer'} logo`}
                                            className="h-20 w-20 rounded-lg border border-border bg-white object-contain p-2"
                                        />
                                        <div>
                                            <p className="text-sm font-medium text-foreground">{customer.name}</p>
                                            <p className="mt-1 text-xs text-muted-foreground">{isView ? 'Saved customer logo' : 'Upload a new image below to replace it.'}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {!isView && (
                                <div className="grid gap-2 md:col-span-2">
                                    <label htmlFor="customer_logo" className={labelClassName}>Customer logo <span className="text-xs font-normal text-muted-foreground">(Optional)</span></label>
                                    <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 transition hover:bg-muted/40">
                                        <input
                                            id="customer_logo"
                                            name="customer_logo"
                                            type="file"
                                            onChange={handleFileUpload}
                                            accept="image/jpeg,image/png"
                                            disabled={processing}
                                            className="block w-full cursor-pointer text-sm text-muted-foreground file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground hover:file:opacity-90 disabled:cursor-not-allowed"
                                        />
                                        <p className="mt-2 text-xs text-muted-foreground">JPG or PNG, up to 5 MB.</p>
                                        {selectedLogoName && <p className="mt-2 text-sm font-medium text-foreground">Selected: {selectedLogoName}</p>}
                                    </div>
                                    {errors.customer_logo && <InputError message={errors.customer_logo} />}
                                </div>
                            )}
                        </div>
                    </section>

                    {!isView && (
                        <footer className="flex flex-col gap-4 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
                            <p className="text-xs text-muted-foreground"><span className="text-destructive">*</span> Required fields</p>
                            <Button type="submit" disabled={processing} className="h-11 rounded-xl px-5">
                                {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                {processing ? (isEdit ? 'Saving changes...' : 'Creating customer...') : (isEdit ? 'Save changes' : 'Create customer')}
                            </Button>
                        </footer>
                    )}
                </form>
            </div>
        </AppLayout>
    );
}
