import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Download, Eye, PencilIcon, PlusIcon, Search, Trash2Icon, Upload } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Project List',
        href: route('projects.index'),
    },
];

interface Project {
    id : number,
    projectcode : string,
    customername : string,
    descriptionwork : string,
    projectcategory : string,
    pono : string,
    sino : string,
    podate : string,
    orderdatereceived : string,
    month : string,
    year : string,
    deliverydateaccordingtopo : string,
    deliverydate : string,
    remark : string,
    location : string,
    lastpayment : string,
    top1 : string,
    top2 : string,
    top3 : string,
    top4 : string,
    projectperformance : string,
    created_at : string,
    updated_at : string
}

export default function IndexProjects({ projects }: { projects: Project[] }) {
    const { flash } = usePage<{flash?: {success?: string; error?: string}}>().props;
    const flashMessage = flash?.success || flash?.error;
    const [showAlert, setShowAlert] = useState(Boolean(flashMessage));
    const importInput = useRef<HTMLInputElement>(null);
    const [importing, setImporting] = useState(false);
    const [importError, setImportError] = useState('');
    const [search, setSearch] = useState('');

    const filteredProjects = projects.filter((project) =>
        [
            project.projectcode,
            project.customername,
            project.descriptionwork,
            project.pono,
            project.sino,
        ].join(' ').toLowerCase().includes(search.trim().toLowerCase()),
    );

    useEffect(() => {
        if (flashMessage) {
            const timer = setTimeout(() => setShowAlert(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [flashMessage]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Projects" />
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 p-4 md:p-8">
                <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Project management</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">Projects</h1>
                        <p className="mt-2 text-sm text-muted-foreground">Browse, search, and manage your project records.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <input
                            ref={importInput}
                            type="file"
                            accept=".csv,text/csv"
                            className="hidden"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (!file) return;

                                setImportError('');
                                router.post(route('projects.import'), { file }, {
                                    forceFormData: true,
                                    onStart: () => setImporting(true),
                                    onFinish: () => {
                                        setImporting(false);
                                        if (importInput.current) importInput.current.value = '';
                                    },
                                    onError: (errors) => setImportError(errors.file ?? 'CSV import failed.'),
                                    onSuccess: () => setImportError(''),
                                });
                            }}
                        />
                        <button
                            type="button"
                            disabled={importing}
                            onClick={() => importInput.current?.click()}
                            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Upload className="h-4 w-4" />
                            {importing ? 'Importing...' : 'Import CSV'}
                        </button>
                        <a
                            href={route('projects.export')}
                            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted"
                        >
                            <Download className="h-4 w-4" /> Export
                        </a>
                        <Link
                            href={route('projects.create')}
                            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
                        >
                            <PlusIcon className="h-4 w-4" /> Add project
                        </Link>
                    </div>
                </header>

                {showAlert && flashMessage && (
                    <Alert variant="default" className={`${flash?.success ? 'border-green-200 bg-green-50 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100' : 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100'} rounded-xl`}>
                        <AlertTitle className="font-semibold">{flash?.success ? 'Success' : 'Error'}</AlertTitle>
                        <AlertDescription>{flashMessage}</AlertDescription>
                    </Alert>
                )}
                {importError && (
                    <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{importError}</p>
                )}

                <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
                        <div className="relative w-full sm:max-w-md">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search project, customer, PO or description..."
                                aria-label="Search projects"
                                className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm shadow-sm outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Showing <span className="font-semibold text-foreground">{filteredProjects.length}</span> of {projects.length} projects
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">#</th>
                                    <th className="px-4 py-3 font-semibold">Project</th>
                                    <th className="px-4 py-3 font-semibold">Customer</th>
                                    <th className="px-4 py-3 font-semibold">Work description</th>
                                    <th className="px-4 py-3 font-semibold">PO / SI</th>
                                    <th className="px-4 py-3 font-semibold">Created</th>
                                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredProjects.length > 0 ? filteredProjects.map((project, index) => (
                                    <tr key={project.id} className="transition hover:bg-muted/30">
                                        <td className="px-4 py-4 text-muted-foreground">{index + 1}</td>
                                        <td className="px-4 py-4">
                                            <span className="font-medium text-foreground">{project.projectcode}</span>
                                            <span className="mt-1 block text-xs text-muted-foreground">Updated {project.updated_at}</span>
                                        </td>
                                        <td className="px-4 py-4 text-foreground">{project.customername}</td>
                                        <td className="max-w-sm px-4 py-4 text-muted-foreground">{project.descriptionwork}</td>
                                        <td className="px-4 py-4">
                                            <span className="block text-foreground">{project.pono}</span>
                                            <span className="mt-1 block text-xs text-muted-foreground">{project.sino}</span>
                                        </td>
                                        <td className="px-4 py-4 text-muted-foreground">{project.created_at}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex justify-end gap-1">
                                                <Link
                                                    aria-label={`View ${project.projectcode}`}
                                                    title="View project"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                                    href={route('projects.show', project.projectcode)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                                <Link
                                                    aria-label={`Edit ${project.projectcode}`}
                                                    title="Edit project"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                                    href={route('projects.edit', project.projectcode)}
                                                >
                                                    <PencilIcon className="h-4 w-4" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    aria-label={`Delete ${project.projectcode}`}
                                                    title="Delete project"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() => {
                                                        if (confirm(`Delete project ${project.projectcode}?`)) {
                                                            router.delete(route('projects.destroy', project.projectcode), { preserveScroll: true });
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
                                            <p className="font-medium text-foreground">{projects.length ? 'No matching projects' : 'No projects yet'}</p>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {projects.length ? 'Try another search term.' : 'Add a project or import a CSV to get started.'}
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
