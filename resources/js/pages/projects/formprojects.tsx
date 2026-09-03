import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeftIcon, LoaderCircle } from 'lucide-react';
import type { FormEvent } from 'react';

interface Customer { id: number; name: string; }
interface Project { id?: number; projectcode?: string; customer_id?: number | null; [key: string]: string | number | null | undefined; }
interface ProjectFormData {
    projectcode: string; customer_id: string; descriptionwork: string; projectcategory: string; pono: string; sino: string;
    podate: string; orderdatereceived: string; month: string; year: string; deliverydateaccordingtopo: string;
    deliverydate: string; remark: string; location: string; lastpayment: string; top1: string; top2: string; top3: string;
    top4: string; projectperformance: string;
    [key: string]: string;
}

const fields: { name: string; label: string; type?: string }[] = [
    { name: 'projectcategory', label: 'Project Category' }, { name: 'pono', label: 'PO No.' }, { name: 'sino', label: 'SI No.' },
    { name: 'podate', label: 'PO Date', type: 'date' }, { name: 'orderdatereceived', label: 'Order Date Received', type: 'date' }, { name: 'month', label: 'Month' },
    { name: 'year', label: 'Year' }, { name: 'deliverydateaccordingtopo', label: 'Delivery Date According to PO', type: 'date' },
    { name: 'deliverydate', label: 'Delivery Date', type: 'date' }, { name: 'remark', label: 'Remark' }, { name: 'location', label: 'Location' },
    { name: 'lastpayment', label: 'Last Payment' }, { name: 'top1', label: 'TOP 1' }, { name: 'top2', label: 'TOP 2' },
    { name: 'top3', label: 'TOP 3' }, { name: 'top4', label: 'TOP 4' }, { name: 'projectperformance', label: 'Project Performance' },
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
    const title = isView ? 'Show' : isEdit ? 'Update' : 'Create';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Project List', href: route('projects.index') },
        { title: `${title} Project`, href: isEdit && project?.projectcode ? route('projects.edit', project.projectcode) : route('projects.create') },
    ];
    const value = (name: string) => valueForInput(project, name);
    const { data, setData, post, put, processing, errors } = useForm<Record<string, string>>({
        projectcode: String(project?.projectcode ?? ''), customer_id: String(project?.customer_id ?? ''), descriptionwork: value('descriptionwork'),
        projectcategory: value('projectcategory'), pono: value('pono'), sino: value('sino'), podate: value('podate'),
        orderdatereceived: value('orderdatereceived'), month: value('month'), year: value('year'), deliverydateaccordingtopo: value('deliverydateaccordingtopo'),
        deliverydate: value('deliverydate'), remark: value('remark'), location: value('location'), lastpayment: value('lastpayment'),
        top1: value('top1'), top2: value('top2'), top3: value('top3'), top4: value('top4'), projectperformance: value('projectperformance'),
    });
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isEdit && project?.projectcode) put(route('projects.update', project.projectcode)); else post(route('projects.store'));
    };

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title={`${title} Project`} />
        <div className="flex h-full flex-1 flex-col gap-4 p-4">
            <Link href={route('projects.index')} className="flex w-fit items-center rounded-lg bg-red-500 p-2 text-white hover:opacity-85"><ArrowLeftIcon className="mr-2" /> Back to List</Link>
            <Card><CardHeader><CardTitle>{title} Project Data</CardTitle></CardHeader><CardContent>
                <form onSubmit={submit} className="grid gap-5 md:grid-cols-2">
                    <div className="grid gap-2"><label htmlFor="projectcode">Project Code</label><input id="projectcode" value={data.projectcode} placeholder={isEdit ? '' : 'Generated automatically on save'} className="rounded-md border border-input bg-muted p-2" readOnly disabled={isView || processing} />{errors.projectcode && <InputError message={errors.projectcode} />}</div>
                    <div className="grid gap-2"><label htmlFor="customer_id">Customer</label><select id="customer_id" value={data.customer_id} onChange={(event) => setData('customer_id', event.target.value)} className="rounded-md border p-2" disabled={isView || processing}><option value="">Select customer</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select>{errors.customer_id && <InputError message={errors.customer_id} />}</div>
                    <div className="grid gap-2 md:col-span-2"><label htmlFor="descriptionwork">Work Description</label><textarea id="descriptionwork" value={data.descriptionwork} onChange={(event) => setData('descriptionwork', event.target.value)} className="rounded-md border p-2" rows={3} disabled={isView || processing} />{errors.descriptionwork && <InputError message={errors.descriptionwork} />}</div>
                    {fields.map((field) => <div key={field.name} className="grid gap-2"><label htmlFor={field.name}>{field.label}</label><input id={field.name} type={field.type ?? 'text'} value={data[field.name]} onChange={(event) => setData(field.name, event.target.value)} className="rounded-md border p-2" disabled={isView || processing} />{errors[field.name] && <InputError message={errors[field.name]} />}</div>)}
                    {!isView && <Button type="submit" className="w-fit" disabled={processing}>{processing && <LoaderCircle className="h-4 w-4 animate-spin" />}{processing ? `${title}ing...` : `${title} Project`}</Button>}
                </form>
            </CardContent></Card>
        </div>
    </AppLayout>;
}
