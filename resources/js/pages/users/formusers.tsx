import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, LoaderCircle } from 'lucide-react';
import type { FormEvent } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
}

export default function FormUsers({ user }: { user: User }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'User List', href: route('users.index') },
        { title: 'Edit User', href: route('users.edit', user.id) },
    ];
    const { data, setData, put, processing, errors } = useForm({ name: user.name, email: user.email });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(route('users.update', user.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit User" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <Link href={route('users.index')} className="flex w-fit items-center rounded-lg bg-red-500 p-2 text-white hover:opacity-85">
                    <ArrowLeft className="mr-2" /> Back to List
                </Link>
                <form onSubmit={submit} className="flex max-w-xl flex-col gap-4 rounded-lg border p-5 shadow-sm">
                    <div className="grid gap-2">
                        <label htmlFor="name">Name</label>
                        <input id="name" value={data.name} onChange={(event) => setData('name', event.target.value)} className="rounded-md border border-input bg-background p-2" disabled={processing} />
                        {errors.name && <InputError message={errors.name} />}
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" value={data.email} onChange={(event) => setData('email', event.target.value)} className="rounded-md border border-input bg-background p-2" disabled={processing} />
                        {errors.email && <InputError message={errors.email} />}
                    </div>
                    <Button type="submit" className="w-fit" disabled={processing}>
                        {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        Update User
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}