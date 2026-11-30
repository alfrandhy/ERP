import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeftIcon, LoaderCircle, Plus, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';

interface CustomerOption {
    id: number;
    name: string;
}

interface UserOption {
    id: number;
    name: string;
}

interface BoqOption {
    id: number;
    project_code: string;
    part_no: string;
    description: string;
    dimension: string;
    material: string;
    qty: string;
    unit: string;
}

interface PurchaseRequestDetailRecord {
    id: number;
    boq_id: number;
    boq_code: string;
    project_code: string;
    part_no: string;
    description: string;
    detail_description: string;
    dimension: string;
    material: string;
    qty: string;
    unit: string;
    note: string;
}

interface PurchaseRequestDetailForm extends Omit<PurchaseRequestDetailRecord, 'id' | 'boq_id'> {
    [key: string]: string | number | undefined;
    id?: number;
    key: string;
    boq_id: string;
}

interface PurchaseRequestRecord {
    id: number;
    pr_no: string;
    request_date: string;
    customer_id: number;
    specific_date: string | null;
    year: number;
    month: number;
    year_month: string;
    status: string;
    status_pr: string;
    note_for_rejection: string | null;
    reviewed_by: number | null;
    checked_by: number | null;
    approved_by: number | null;
    note: string | null;
    attachment: string | null;
    attachment_name: string | null;
    unique_code_pdf: string | null;
    checked: boolean;
    approved: boolean;
    file_pr: string | null;
    file_pr_name: string | null;
    reviewed_by_name: string | null;
    checked_by_name: string | null;
    approved_by_name: string | null;
    created_by_name: string | null;
    updated_by_name: string | null;
    details: PurchaseRequestDetailRecord[];
}

interface PurchaseRequestFormProps {
    customers: CustomerOption[];
    users: UserOption[];
    boqs: BoqOption[];
    purchaseRequest?: PurchaseRequestRecord;
    isView?: boolean;
    isEdit?: boolean;
}

const inputClassName = 'h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60';
const labelClassName = 'text-sm font-medium text-foreground';

const currentDate = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const fileInput = (event: ChangeEvent<HTMLInputElement>) => event.target.files?.[0] ?? null;

const createEmptyDetail = (key: string): PurchaseRequestDetailForm => ({
    key,
    boq_id: '',
    boq_code: '',
    project_code: '',
    part_no: '',
    description: '',
    detail_description: '',
    dimension: '',
    material: '',
    qty: '',
    unit: '',
    note: '',
});

export default function FormPurchaseRequest({
    customers,
    users,
    boqs,
    purchaseRequest,
    isView = false,
    isEdit = false,
}: PurchaseRequestFormProps) {
    const [customerInput, setCustomerInput] = useState('');
    const [generatingPdf, setGeneratingPdf] = useState(false);
    const nextDetailKey = useRef(purchaseRequest?.details.length ?? 1);
    const title = isView ? 'Purchase Request Details' : isEdit ? 'Edit Purchase Request' : 'New Purchase Request';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Purchase Requests', href: route('purchase-requests.index') },
        { title, href: isEdit && purchaseRequest ? route('purchase-requests.edit', purchaseRequest.id) : route('purchase-requests.create') },
    ];
    const today = new Date();
    const { data, setData, post, put, processing, errors, reset } = useForm({
        request_date: purchaseRequest?.request_date.slice(0, 10) ?? currentDate(),
        customer_id: purchaseRequest ? String(purchaseRequest.customer_id) : '',
        specific_date: purchaseRequest?.specific_date?.slice(0, 10) ?? '',
        year: String(purchaseRequest?.year ?? today.getFullYear()),
        month: String(purchaseRequest?.month ?? today.getMonth() + 1),
        status: purchaseRequest?.status ?? 'Normal request',
        note_for_rejection: purchaseRequest?.note_for_rejection ?? '',
        reviewed_by: purchaseRequest?.reviewed_by == null ? '' : String(purchaseRequest.reviewed_by),
        checked_by: purchaseRequest?.checked_by == null ? '' : String(purchaseRequest.checked_by),
        approved_by: purchaseRequest?.approved_by == null ? '' : String(purchaseRequest.approved_by),
        note: purchaseRequest?.note ?? '',
        attachment: null as File | null,
        unique_code_pdf: purchaseRequest?.unique_code_pdf ?? '',
        checked: purchaseRequest?.checked ?? false,
        approved: purchaseRequest?.approved ?? false,
        details: purchaseRequest?.details.map((detail) => ({
            ...detail,
            key: String(detail.id),
            boq_id: String(detail.boq_id),
        })) ?? [createEmptyDetail('new-0')],
    });

    const selectedCustomer = customers.find((customer) => String(customer.id) === data.customer_id);
    const yearMonth = data.year && data.month
        ? `${data.year}-${String(Number(data.month)).padStart(2, '0')}`
        : '';
    const fieldClassName = (field: keyof typeof data) =>
        `${inputClassName} ${errors[field] ? 'border-destructive focus-visible:ring-destructive' : ''}`;
    const assignedUserName = (userId: string) =>
        users.find((user) => String(user.id) === userId)?.name ?? 'Not assigned';
    const detailError = (index: number, field: string) =>
        errors[`details.${index}.${field}` as keyof typeof errors];
    const detailFieldClassName = (index: number, field: string) =>
        `${inputClassName} ${detailError(index, field) ? 'border-destructive focus-visible:ring-destructive' : ''}`;
    const updateDetail = (index: number, updates: Partial<PurchaseRequestDetailForm>) => {
        setData('details', data.details.map((detail, detailIndex) =>
            detailIndex === index ? { ...detail, ...updates } : detail,
        ));
    };
    const selectBoq = (index: number, boqId: string) => {
        const boq = boqs.find((option) => String(option.id) === boqId);
        updateDetail(index, {
            boq_id: boqId,
            boq_code: boq ? `${boq.project_code} / ${boq.part_no}` : '',
            project_code: boq?.project_code ?? '',
            part_no: boq?.part_no ?? '',
            description: boq?.description ?? '',
            dimension: boq?.dimension ?? '',
            material: boq?.material ?? '',
            qty: boq?.qty ?? '',
            unit: boq?.unit ?? '',
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isEdit) {
            if (!purchaseRequest?.id) {
                throw new Error('Cannot update a purchase request without its record ID.');
            }

            put(route('purchase-requests.update', purchaseRequest.id), { onSuccess: () => reset() });
            return;
        }

        post(route('purchase-requests.store'), { onSuccess: () => reset() });
    };

    const attachmentUrl = (field: 'attachment' | 'file_pr') => purchaseRequest
        ? route('purchase-requests.files.download', [purchaseRequest.id, field])
        : '';
    const generatePdf = () => {
        if (!purchaseRequest?.id) {
            throw new Error('Cannot generate a Purchase Request PDF without its record ID.');
        }

        router.post(route('purchase-requests.generate-pdf', purchaseRequest.id), {}, {
            preserveScroll: true,
            onStart: () => setGeneratingPdf(true),
            onFinish: () => setGeneratingPdf(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex items-start gap-4">
                    <Link
                        href={route('purchase-requests.index')}
                        aria-label="Back to purchase requests"
                        className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:bg-muted hover:text-foreground"
                    >
                        <ArrowLeftIcon className="h-5 w-5" />
                    </Link>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Procurement</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h1>
                            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                                {isView ? 'Read only' : isEdit ? 'Editing' : 'New request'}
                            </span>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {isView ? 'Review request details, review status, and documents.' : 'Enter the request details and assign the review workflow.'}
                        </p>
                    </div>
                </header>

                <form onSubmit={submit} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">01</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Request information</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Identify the request, customer, and reporting period.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            <div className="grid gap-2">
                                <label htmlFor="pr_no" className={labelClassName}>PR No.</label>
                                <input
                                    id="pr_no"
                                    value={purchaseRequest?.pr_no ?? ''}
                                    placeholder={isEdit ? '' : 'Generated when saved'}
                                    readOnly
                                    disabled
                                    className={`${inputClassName} bg-muted/50`}
                                />
                                {!isEdit && !isView && <p className="text-xs text-muted-foreground">Generated using the request month and yearly sequence.</p>}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="request_date" className={labelClassName}>Request date <span className="text-destructive">*</span></label>
                                <input
                                    id="request_date"
                                    type="date"
                                    value={data.request_date}
                                    onChange={(event) => setData('request_date', event.target.value)}
                                    className={fieldClassName('request_date')}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.request_date)}
                                />
                                {errors.request_date && <InputError message={errors.request_date} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="customer_id" className={labelClassName}>Customer <span className="text-destructive">*</span></label>
                                <input
                                    id="customer_id"
                                    type="text"
                                    list="purchase-request-customers"
                                    value={customerInput || selectedCustomer?.name || ''}
                                    onChange={(event) => {
                                        const name = event.target.value;
                                        setCustomerInput(name);
                                        const customer = customers.find(
                                            (option) => option.name.toLowerCase() === name.trim().toLowerCase(),
                                        );
                                        setData('customer_id', customer ? String(customer.id) : '');
                                    }}
                                    placeholder="Search and select a customer"
                                    className={fieldClassName('customer_id')}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.customer_id)}
                                    autoComplete="off"
                                />
                                <datalist id="purchase-request-customers">
                                    {customers.map((customer) => <option key={customer.id} value={customer.name} />)}
                                </datalist>
                                {errors.customer_id && <InputError message={errors.customer_id} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="specific_date" className={labelClassName}>Specific date <span className="text-xs font-normal text-muted-foreground">(Optional)</span></label>
                                <input
                                    id="specific_date"
                                    type="date"
                                    value={data.specific_date}
                                    onChange={(event) => setData('specific_date', event.target.value)}
                                    className={fieldClassName('specific_date')}
                                    disabled={isView || processing}
                                    aria-invalid={Boolean(errors.specific_date)}
                                />
                                {errors.specific_date && <InputError message={errors.specific_date} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="status" className={labelClassName}>Status <span className="text-destructive">*</span></label>
                                <select
                                    id="status"
                                    value={data.status}
                                    onChange={(event) => setData('status', event.target.value)}
                                    className={fieldClassName('status')}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.status)}
                                >
                                    {['Normal request', 'Important request', 'Urgent request'].map((status) => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                                {errors.status && <InputError message={errors.status} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="status_pr" className={labelClassName}>Status PR</label>
                                <input
                                    id="status_pr"
                                    value={purchaseRequest?.status_pr ?? 'Draft'}
                                    readOnly
                                    disabled
                                    className={`${inputClassName} bg-muted/50`}
                                />
                                <p className="text-xs text-muted-foreground">New requests start as Draft. Workflow buttons will update this status.</p>
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="year" className={labelClassName}>Year <span className="text-destructive">*</span></label>
                                <input
                                    id="year"
                                    type="number"
                                    min="1900"
                                    max="9999"
                                    step="1"
                                    value={data.year}
                                    onChange={(event) => setData('year', event.target.value)}
                                    className={fieldClassName('year')}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.year)}
                                />
                                {errors.year && <InputError message={errors.year} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="month" className={labelClassName}>Month <span className="text-destructive">*</span></label>
                                <input
                                    id="month"
                                    type="number"
                                    min="1"
                                    max="12"
                                    step="1"
                                    value={data.month}
                                    onChange={(event) => setData('month', event.target.value)}
                                    className={fieldClassName('month')}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.month)}
                                />
                                {errors.month && <InputError message={errors.month} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="year_month" className={labelClassName}>Year Month</label>
                                <input id="year_month" value={yearMonth} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                <p className="text-xs text-muted-foreground">Calculated from Year and Month.</p>
                            </div>
                        </div>
                    </section>

                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">02</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Purchase request details</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Select BOQ items to fill project and item specifications. Requested quantity can be adjusted.</p>
                            </div>
                        </div>
                        <div className="grid gap-5">
                            {data.details.map((detail, index) => (
                                <div key={detail.key} className="rounded-2xl border border-border bg-muted/10 p-4 md:p-5">
                                    <div className="mb-4 flex items-center justify-between gap-3">
                                        <h3 className="font-medium text-foreground">Item {index + 1}</h3>
                                        {!isView && data.details.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setData('details', data.details.filter((_, detailIndex) => detailIndex !== index))}
                                                disabled={processing}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" /> Remove
                                            </Button>
                                        )}
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                        <div className="grid gap-2 lg:col-span-2">
                                            <label htmlFor={`detail-${index}-boq`} className={labelClassName}>BOQ Code <span className="text-destructive">*</span></label>
                                            <select
                                                id={`detail-${index}-boq`}
                                                value={detail.boq_id}
                                                onChange={(event) => selectBoq(index, event.target.value)}
                                                className={detailFieldClassName(index, 'boq_id')}
                                                disabled={isView || processing}
                                                required={!isView}
                                                aria-invalid={Boolean(detailError(index, 'boq_id'))}
                                            >
                                                <option value="">Select a BOQ item</option>
                                                {boqs.map((boq) => (
                                                    <option key={boq.id} value={boq.id}>
                                                        {boq.project_code} / {boq.part_no} - {boq.description}
                                                    </option>
                                                ))}
                                            </select>
                                            {detailError(index, 'boq_id') && <InputError message={detailError(index, 'boq_id')} />}
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-pr-no`} className={labelClassName}>PR No.</label>
                                            <input id={`detail-${index}-pr-no`} value={purchaseRequest?.pr_no ?? 'Generated after saving'} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-project`} className={labelClassName}>Project Code</label>
                                            <input id={`detail-${index}-project`} value={detail.project_code} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-part-no`} className={labelClassName}>PART NO.</label>
                                            <input id={`detail-${index}-part-no`} value={detail.part_no} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-description`} className={labelClassName}>Description</label>
                                            <textarea id={`detail-${index}-description`} value={detail.description} readOnly disabled rows={2} className="min-h-20 w-full resize-y rounded-xl border border-input bg-muted/50 px-3.5 py-3 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-70" />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-detail-description`} className={labelClassName}>Detail Description</label>
                                            <textarea
                                                id={`detail-${index}-detail-description`}
                                                value={detail.detail_description}
                                                onChange={(event) => updateDetail(index, { detail_description: event.target.value })}
                                                rows={2}
                                                className={detailFieldClassName(index, 'detail_description')}
                                                disabled={isView || processing}
                                                aria-invalid={Boolean(detailError(index, 'detail_description'))}
                                            />
                                            {detailError(index, 'detail_description') && <InputError message={detailError(index, 'detail_description')} />}
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-dimension`} className={labelClassName}>Dimension</label>
                                            <input id={`detail-${index}-dimension`} value={detail.dimension} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-material`} className={labelClassName}>Material</label>
                                            <input id={`detail-${index}-material`} value={detail.material} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-qty`} className={labelClassName}>QTY <span className="text-destructive">*</span></label>
                                            <input
                                                id={`detail-${index}-qty`}
                                                type="number"
                                                min="0.000001"
                                                step="any"
                                                value={detail.qty}
                                                onChange={(event) => updateDetail(index, { qty: event.target.value })}
                                                className={detailFieldClassName(index, 'qty')}
                                                disabled={isView || processing}
                                                required={!isView}
                                                aria-invalid={Boolean(detailError(index, 'qty'))}
                                            />
                                            {detailError(index, 'qty') && <InputError message={detailError(index, 'qty')} />}
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor={`detail-${index}-unit`} className={labelClassName}>Unit</label>
                                            <input id={`detail-${index}-unit`} value={detail.unit} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                        </div>
                                        <div className="grid gap-2 md:col-span-2 lg:col-span-3">
                                            <label htmlFor={`detail-${index}-note`} className={labelClassName}>Note</label>
                                            <textarea
                                                id={`detail-${index}-note`}
                                                value={detail.note}
                                                onChange={(event) => updateDetail(index, { note: event.target.value })}
                                                rows={2}
                                                className={detailFieldClassName(index, 'note')}
                                                disabled={isView || processing}
                                                aria-invalid={Boolean(detailError(index, 'note'))}
                                            />
                                            {detailError(index, 'note') && <InputError message={detailError(index, 'note')} />}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {!isView && (
                            <Button
                                type="button"
                                variant="outline"
                                className="mt-4 rounded-xl"
                                onClick={() => {
                                    setData('details', [...data.details, createEmptyDetail(`new-${nextDetailKey.current}`)]);
                                    nextDetailKey.current += 1;
                                }}
                                disabled={processing}
                            >
                                <Plus className="mr-2 h-4 w-4" /> Add detail item
                            </Button>
                        )}
                    </section>

                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">03</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Workflow assignments</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Users assigned to review, check, and approve this request.</p>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {([
                                ['Review', data.reviewed_by],
                                ['Checked', data.checked_by],
                                ['Approved', data.approved_by],
                            ] as const).map(([label, userId]) => (
                                <div key={label} className="rounded-xl border border-border bg-muted/20 p-4">
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
                                    <p className="mt-1 text-sm font-medium text-foreground">{assignedUserName(userId)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-5 grid gap-5">
                            <div className="grid gap-2">
                                <label htmlFor="note" className={labelClassName}>Note <span className="text-xs font-normal text-muted-foreground">(Optional)</span></label>
                                <textarea
                                    id="note"
                                    value={data.note}
                                    onChange={(event) => setData('note', event.target.value)}
                                    rows={2}
                                    placeholder="Add additional information"
                                    className={`min-h-20 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 ${errors.note ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    aria-invalid={Boolean(errors.note)}
                                />
                                {errors.note && <InputError message={errors.note} />}
                            </div>
                        </div>
                    </section>

                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">04</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Documents and tracking</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Attach supporting files and review the audit history.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="grid content-start gap-2">
                                <label htmlFor="attachment" className={labelClassName}>Attachment <span className="text-xs font-normal text-muted-foreground">(Optional, max 10 MB)</span></label>
                                {purchaseRequest?.attachment && (
                                        <a
                                            href={attachmentUrl('attachment')}
                                            className="inline-flex w-fit items-center rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm font-medium text-primary transition hover:bg-muted"
                                        >
                                            {purchaseRequest.attachment_name || 'Download existing file'}
                                        </a>
                                )}
                                {!isView && (
                                    <input
                                        id="attachment"
                                        type="file"
                                        onChange={(event) => setData('attachment', fileInput(event))}
                                        disabled={processing}
                                        className="block w-full cursor-pointer rounded-xl border border-dashed border-border bg-muted/20 p-3 text-sm text-muted-foreground file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-60"
                                    />
                                )}
                                {errors.attachment && <InputError message={errors.attachment} />}
                            </div>
                            {isView && purchaseRequest && (
                                <div className="grid content-start gap-3 rounded-xl border border-border bg-muted/20 p-4">
                                    <div>
                                        <p className={labelClassName}>File PR</p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {purchaseRequest.file_pr_name ?? 'PDF has not been generated yet.'}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {purchaseRequest.file_pr && (
                                            <a
                                                href={attachmentUrl('file_pr')}
                                                className="inline-flex h-10 items-center rounded-xl border border-border bg-background px-4 text-sm font-medium text-primary transition hover:bg-muted"
                                            >
                                                Download PDF
                                            </a>
                                        )}
                                        <Button type="button" onClick={generatePdf} disabled={generatingPdf} className="h-10 rounded-xl">
                                            {generatingPdf && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                            {generatingPdf ? 'Generating PDF...' : purchaseRequest.file_pr ? 'Regenerate PDF' : 'Generate PDF'}
                                        </Button>
                                    </div>
                                </div>
                            )}
                            <div className="grid gap-2 md:col-span-2">
                                <label htmlFor="unique_code_pdf" className={labelClassName}>Unique Code PDF <span className="text-xs font-normal text-muted-foreground">(Optional)</span></label>
                                <input
                                    id="unique_code_pdf"
                                    value={data.unique_code_pdf}
                                    onChange={(event) => setData('unique_code_pdf', event.target.value)}
                                    placeholder="Enter the PDF unique code"
                                    className={fieldClassName('unique_code_pdf')}
                                    disabled={isView || processing}
                                    aria-invalid={Boolean(errors.unique_code_pdf)}
                                />
                                {errors.unique_code_pdf && <InputError message={errors.unique_code_pdf} />}
                            </div>
                            <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-2 md:col-span-2">
                                <div className="grid gap-2">
                                    <label htmlFor="prepared_by" className={labelClassName}>Prepared by</label>
                                    <input id="prepared_by" value={purchaseRequest?.created_by_name || 'Set automatically to the creator'} readOnly disabled className={`${inputClassName} bg-muted/50`} />
                                </div>
                                <p className="self-end pb-3 text-sm"><span className="text-muted-foreground">Updated by:</span> <span className="font-medium text-foreground">{purchaseRequest?.updated_by_name || 'Set automatically when saved'}</span></p>
                            </div>
                        </div>
                    </section>

                    {!isView && (
                        <footer className="flex flex-col gap-4 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
                            <p className="text-xs text-muted-foreground"><span className="text-destructive">*</span> Required fields</p>
                            <Button type="submit" disabled={processing} className="h-11 rounded-xl px-5">
                                {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                {processing ? (isEdit ? 'Saving changes...' : 'Creating request...') : (isEdit ? 'Save changes' : 'Create request')}
                            </Button>
                        </footer>
                    )}
                </form>
            </div>
        </AppLayout>
    );
}
