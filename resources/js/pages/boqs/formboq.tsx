import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { ArrowLeftIcon, LoaderCircle } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

interface BoqFormProps {
    boq?: {
        id?: number;
        projectcode?: string;
        partno?: string;
        description?: string;
        material?: string;
        dimension?: string;
        qty?: string | number;
        unit?: string;
        type?: string;
    };
    projects?: string[];
    isView?: boolean;
    isEdit?: boolean;
}

export default function FormBoq({ boq, projects = [], isView = false, isEdit = false }: BoqFormProps) {
    const [projectCodeInput, setProjectCodeInput] = useState('');
    const title = isView ? 'BOQ Details' : isEdit ? 'Edit BOQ' : 'Create BOQ';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'BOQ List', href: route('boqs.index') },
        { title, href: isEdit && boq?.id ? route('boqs.edit', boq.id) : route('boqs.create') },
    ];

    const { data, setData, post, put, processing, errors, reset } = useForm({
        projectcode: boq?.projectcode || '',
        partno: boq?.partno || '',
        description: boq?.description || '',
        material: boq?.material || '',
        dimension: boq?.dimension || '',
        qty: boq?.qty || '',
        unit: boq?.unit || '',
        type: boq?.type || '',
    });

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (isEdit) {
            if (!boq?.id) {
                throw new Error('Cannot update a BOQ without its record ID.');
            }

            put(route('boqs.update', boq.id), {
                onSuccess: () => reset(),
            });
            return;
        }
        post(route('boqs.store'), {
            onSuccess: () => reset(),
        });
    };

    const inputClassName = 'h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60';
    const labelClassName = 'text-sm font-medium text-foreground';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex items-start gap-4">
                    <Link
                        href={route('boqs.index')}
                        aria-label="Back to BOQ list"
                        className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:bg-muted hover:text-foreground"
                    >
                        <ArrowLeftIcon className="h-5 w-5" />
                    </Link>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Bill of quantities</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h1>
                            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                                {isView ? 'Read only' : isEdit ? 'Editing' : 'New item'}
                            </span>
                        </div>
                        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                            {isView ? 'Review the project and item specifications.' : 'Add clear project and item details to keep your BOQ organized.'}
                        </p>
                    </div>
                </header>

                <form onSubmit={submit} autoComplete="off" className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <section className="border-b border-border p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">01</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Project</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Link this BOQ item to an existing project.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="grid gap-2 md:col-span-2">
                                <label htmlFor="projectcode" className={labelClassName}>Project code <span className="text-destructive">*</span></label>
                                <input
                                    id="projectcode"
                                    name="projectcode"
                                    type="text"
                                    list="boq-project-codes"
                                    value={projectCodeInput || data.projectcode}
                                    onChange={(event) => {
                                        const projectCode = event.target.value;
                                        setProjectCodeInput(projectCode);
                                        setData('projectcode', projects.includes(projectCode) ? projectCode : '');
                                    }}
                                    placeholder="Search and select a project"
                                    className={`${inputClassName} ${errors.projectcode ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.projectcode)}
                                />
                                <datalist id="boq-project-codes">
                                    {projects.map((projectCode) => <option key={projectCode} value={projectCode} />)}
                                </datalist>
                                {errors.projectcode && <InputError message={errors.projectcode} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="partno" className={labelClassName}>Part number <span className="text-destructive">*</span></label>
                                <input
                                    id="partno"
                                    name="partno"
                                    type="text"
                                    value={data.partno}
                                    onChange={(event) => setData('partno', event.target.value)}
                                    placeholder="e.g. P-001"
                                    className={`${inputClassName} ${errors.partno ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.partno)}
                                />
                                {errors.partno && <InputError message={errors.partno} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="type" className={labelClassName}>Item type <span className="text-destructive">*</span></label>
                                <select
                                    id="type"
                                    name="type"
                                    value={data.type}
                                    onChange={(event) => setData('type', event.target.value)}
                                    className={`${inputClassName} ${errors.type ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.type)}
                                >
                                    <option value="">Choose an item type</option>
                                    <option value="material">Material</option>
                                    <option value="construction">Construction</option>
                                    <option value="jasa">Jasa</option>
                                </select>
                                {errors.type && <InputError message={errors.type} />}
                            </div>
                        </div>
                    </section>

                    <section className="p-5 md:p-7">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">02</span>
                            <div>
                                <h2 className="font-semibold text-foreground">Item specifications</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Describe the item and its quantity for this BOQ.</p>
                            </div>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="grid gap-2 md:col-span-2">
                                <label htmlFor="description" className={labelClassName}>Description <span className="text-destructive">*</span></label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={data.description}
                                    onChange={(event) => setData('description', event.target.value)}
                                    placeholder="Describe the work or item"
                                    rows={4}
                                    className={`min-h-28 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 ${errors.description ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.description)}
                                />
                                {errors.description && <InputError message={errors.description} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="material" className={labelClassName}>Material <span className="text-destructive">*</span></label>
                                <input
                                    id="material"
                                    name="material"
                                    type="text"
                                    value={data.material}
                                    onChange={(event) => setData('material', event.target.value)}
                                    placeholder="e.g. Stainless steel"
                                    className={`${inputClassName} ${errors.material ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.material)}
                                />
                                {errors.material && <InputError message={errors.material} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="dimension" className={labelClassName}>Dimension <span className="text-destructive">*</span></label>
                                <input
                                    id="dimension"
                                    name="dimension"
                                    type="text"
                                    value={data.dimension}
                                    onChange={(event) => setData('dimension', event.target.value)}
                                    placeholder="e.g. 10 x 10 mm"
                                    className={`${inputClassName} ${errors.dimension ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.dimension)}
                                />
                                {errors.dimension && <InputError message={errors.dimension} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="qty" className={labelClassName}>Quantity <span className="text-destructive">*</span></label>
                                <input
                                    id="qty"
                                    name="qty"
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={data.qty}
                                    onChange={(event) => setData('qty', event.target.value)}
                                    placeholder="0"
                                    className={`${inputClassName} ${errors.qty ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.qty)}
                                />
                                {errors.qty && <InputError message={errors.qty} />}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="unit" className={labelClassName}>Unit <span className="text-destructive">*</span></label>
                                <input
                                    id="unit"
                                    name="unit"
                                    type="text"
                                    value={data.unit}
                                    onChange={(event) => setData('unit', event.target.value)}
                                    placeholder="e.g. pcs, kg, m"
                                    className={`${inputClassName} ${errors.unit ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                                    disabled={isView || processing}
                                    required={!isView}
                                    aria-invalid={Boolean(errors.unit)}
                                />
                                {errors.unit && <InputError message={errors.unit} />}
                            </div>
                        </div>
                    </section>

                    {!isView && (
                        <footer className="flex flex-col gap-4 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
                            <p className="text-xs text-muted-foreground"><span className="text-destructive">*</span> Required fields</p>
                            <Button type="submit" disabled={processing} className="h-11 rounded-xl px-5">
                                {processing ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                                {processing ? (isEdit ? 'Saving changes...' : 'Creating BOQ...') : (isEdit ? 'Save changes' : 'Create BOQ')}
                            </Button>
                        </footer>
                    )}
                </form>
            </div>
        </AppLayout>
    );
}
