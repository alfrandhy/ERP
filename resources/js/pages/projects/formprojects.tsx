import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeftIcon, LoaderCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface Customer { id: number; name: string; }
interface Project { id?: number; projectcode?: string; customer_id?: number | null; [key: string]: string | number | null | undefined; }
const fields: { name: string; label: string; type?: string; min?: number; max?: number; step?: number }[] = [
    { name: 'projectcategory', label: 'Project Category' }, { name: 'pono', label: 'PO No.' }, { name: 'sino', label: 'SI No.' },
    { name: 'podate', label: 'PO Date', type: 'date' }, { name: 'orderdatereceived', label: 'Order Date Received', type: 'date' },
    { name: 'month', label: 'Month', type: 'number', min: 1, max: 12, step: 1 },
    { name: 'year', label: 'Year', type: 'number', step: 1 }, { name: 'deliverydateaccordingtopo', label: 'Delivery Date According to PO', type: 'date' },
    { name: 'deliverydate', label: 'Delivery Date', type: 'date' }, { name: 'remark', label: 'Remark' }, { name: 'location', label: 'Location' },
    { name: 'lastpayment', label: 'Last Payment' }, { name: 'top1', label: 'TOP 1' }, { name: 'top2', label: 'TOP 2' },
    { name: 'top3', label: 'TOP 3' }, { name: 'top4', label: 'TOP 4' },
];

const dateFields = new Set(['podate', 'orderdatereceived', 'deliverydateaccordingtopo', 'deliverydate']);

const valueForInput = (project: Project | undefined, name: string) => {
    const value = String(project?.[name] ?? '');
    if (!dateFields.has(name) || !value) return value;
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    return match ? `${match[3]}-${match[2]}-${match[1]}` : value;
};

export default function FormProject({ project, customers = [], isView = false, isEdit = false }: { project?: Project; customers?: Customer[]; isView?: boolean; isEdit?: boolean }) {
    const [customerInput, setCustomerInput] = useState('');
    const title = isView ? 'Project Details' : isEdit ? 'Edit Project' : 'Create Project';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Project List', href: route('projects.index') },
        { title: `${title} Project`, href: isEdit && project?.projectcode ? route('projects.edit', project.projectcode) : route('projects.create') },
    ];
    const today = new Date();
    const value = (name: string) => valueForInput(project, name);
    const { data, setData, post, put, processing, errors } = useForm<Record<string, string>>({
        projectcode: String(project?.projectcode ?? ''), customer_id: String(project?.customer_id ?? ''), descriptionwork: value('descriptionwork'),
        projectcategory: value('projectcategory'), pono: value('pono'), sino: value('sino'), podate: value('podate'),
        orderdatereceived: value('orderdatereceived'),
        month: value('month') || (!project ? String(today.getMonth() + 1) : ''),
        year: value('year') || (!project ? String(today.getFullYear()) : ''),
        deliverydateaccordingtopo: value('deliverydateaccordingtopo'),
        deliverydate: value('deliverydate'), remark: value('remark'), location: value('location'), lastpayment: value('lastpayment'),
        top1: value('top1'), top2: value('top2'), top3: value('top3'), top4: value('top4'),
        projectperformance: value('projectperformance') || '-',
    });
    const selectedCustomer = customers.find((customer) => String(customer.id) === data.customer_id);
    const inputClassName = 'h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60';
    const labelClassName = 'text-sm font-medium text-foreground';
    const fieldClassName = (name: string) => `${inputClassName} ${errors[name] ? 'border-destructive focus-visible:ring-destructive' : ''}`;
    const renderField = (field: (typeof fields)[number]) => (
        <div key={field.name} className="grid gap-2">
            <label htmlFor={field.name} className={labelClassName}>{field.label} <span className="text-destructive">*</span></label>
            {field.name === 'projectcategory' ? (
                <select
                    id={field.name}
                    value={data[field.name]}
                    onChange={(event) => setData(field.name, event.target.value)}
                    className={fieldClassName(field.name)}
                    disabled={isView || processing}
                    required={!isView}
                    aria-invalid={Boolean(errors[field.name])}
                >
                    <option value="">Select project category</option>
                    {['Project SI', 'Non SI', 'Internal'].map((category) => (
                        <option key={category} value={category}>{category}</option>
                    ))}
                </select>
            ) : (
                <input
                    id={field.name}
                    type={field.type ?? 'text'}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={data[field.name]}
                    onChange={(event) => setData(field.name, event.target.value)}
                    placeholder={field.type === 'number' ? undefined : `Enter ${field.label.toLowerCase()}`}
                    className={fieldClassName(field.name)}
                    disabled={isView || processing}
                    required={!isView}
                    aria-invalid={Boolean(errors[field.name])}
                />
            )}
            {errors[field.name] && <InputError message={errors[field.name]} />}
        </div>
    );
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isEdit && project?.projectcode) put(route('projects.update', project.projectcode)); else post(route('projects.store'));
    };

    const schedulingFields = fields.filter(({ name }) => ['pono', 'sino', 'podate', 'orderdatereceived', 'month', 'year', 'deliverydateaccordingtopo', 'deliverydate'].includes(name));
    const additionalFields = fields.filter(({ name }) => ['remark', 'location', 'lastpayment', 'top1', 'top2', 'top3', 'top4'].includes(name));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex items-start gap-4">
                    <Link
                        href={route('projects.index')}
                        aria-label="Back to project list"
                        className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:bg-muted hover:text-foreground"
                    >
                        <ArrowLeftIcon className="h-5 w-5" />
                    </Link>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Project management</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h1>
                            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                                {isView ? 'Read only' : isEdit ? 'Editing' : 'New project'}
                            </span>
                        </div>
                        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                            {isView ? 'Review project details and delivery information.' : 'Keep project, order, and delivery information together.'}
                        </p>
                    </div>
                </header>

                <form onSubmit={submit} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">01</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Project overview</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Identify the project and its customer.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="grid gap-2">
                                <label htmlFor="projectcode" className={labelClassName}>Project code</label>
                                <input
                                    id="projectcode"
                                    value={data.projectcode}
                                    placeholder={isEdit ? '' : 'Generated automatically when saved'}
                                    className={`${inputClassName} bg-muted/50`}
                                    readOnly
                                    disabled={isView || processing}
                                />
                                {errors.projectcode && <InputError message={errors.projectcode} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="customer_id" className={labelClassName}>Customer <span className="text-destructive">*</span></label>
                                <input
                                    id="customer_id"
                                    type="text"
                                    list="project-customers"
                                    value={customerInput || selectedCustomer?.name || ''}
                                    onChange={(event) => {
                                        const name = event.target.value;
                                        setCustomerInput(name);
                                        const customer = customers.find((option) => option.name.toLowerCase() === name.trim().toLowerCase());
                                        setData('customer_id', customer ? String(customer.id) : '');
                                    }}
                                    placeholder="Search and select a customer"
                                    className={fieldClassName('customer_id')}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.customer_id)}
                                    autoComplete="off"
                                />
                                <datalist id="project-customers">
                                    {customers.map((customer) => <option key={customer.id} value={customer.name} />)}
                                </datalist>
                                {errors.customer_id && <InputError message={errors.customer_id} />}
                            </div>
                            <div className="grid gap-2 md:col-span-2">
                                <label htmlFor="descriptionwork" className={labelClassName}>Work description <span className="text-destructive">*</span></label>
                                <textarea
                                    id="descriptionwork"
                                    value={data.descriptionwork}
                                    onChange={(event) => setData('descriptionwork', event.target.value)}
                                    placeholder="Describe the work or project scope"
                                    rows={3}
                                    className={`min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 ${errors.descriptionwork ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.descriptionwork)}
                                />
                                {errors.descriptionwork && <InputError message={errors.descriptionwork} />}
                            </div>
                            {fields.filter(({ name }) => name === 'projectcategory').map(renderField)}
                        </div>
                    </section>

                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">02</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Order and schedule</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Record purchase and delivery dates.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {schedulingFields.map(renderField)}
                        </div>
                    </section>

                    <section className="p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">03</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Project details</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Add location, payment, and terms information.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {additionalFields.map(renderField)}
                        </div>
                    </section>

                    {!isView && (
                        <footer className="flex flex-col gap-4 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
                            <p className="text-xs text-muted-foreground"><span className="text-destructive">*</span> Required fields</p>
                            <Button type="submit" disabled={processing} className="h-11 rounded-xl px-5">
                                {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                {processing ? (isEdit ? 'Saving changes...' : 'Creating project...') : (isEdit ? 'Save changes' : 'Create project')}
                            </Button>
                        </footer>
                    )}
                </form>
            </div>
        </AppLayout>
    );
}
