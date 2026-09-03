import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'User List',
        href: route('users.index'),
    },
];

interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
}

export default function IndexUsers({ users }: { users: User[] }) {
    const { flash } = usePage<{ flash?: { success?: string } }>().props;

    const deleteUser = (user: User) => {
        const confirmation = window.prompt(`Type DELETE to remove ${user.name}.`);

        if (confirmation !== 'DELETE') {
            return;
        }

        router.delete(route('users.destroy', user.id), { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User List" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {flash?.success && <div className="rounded-md bg-green-600 p-3 text-white">{flash.success}</div>}
                <div className="overflow-hidden rounded-lg border shadow-sm">
                    <table className="w-full table-auto">
                        <thead>
                            <tr className="bg-primary text-primary-foreground">
                                <th className="p-2">#</th>
                                <th className="p-2 text-left">Name</th>
                                <th className="p-2 text-left">Email</th>
                                <th className="p-2">Email Status</th>
                                <th className="p-2">Created At</th>
                                <th className="p-2">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length > 0 ? (
                                users.map((user, index) => (
                                    <tr key={user.id}>
                                        <td className="border px-2 py-2 text-center">{index + 1}</td>
                                        <td className="border px-2 py-2">{user.name}</td>
                                        <td className="border px-2 py-2">{user.email}</td>
                                        <td className="border px-2 py-2 text-center">
                                            <span className={user.email_verified_at ? 'text-green-600' : 'text-amber-600'}>
                                                {user.email_verified_at ? 'Verified' : 'Not verified'}
                                            </span>
                                        </td>
                                        <td className="border px-2 py-2 text-center">{user.created_at}</td>
                                        <td className="border px-2 py-2 text-center">
                                            <Link
                                                href={route('users.edit', user.id)}
                                                className="mr-2 inline-flex rounded-md bg-yellow-500 p-2 text-white hover:opacity-80"
                                                aria-label={`Edit ${user.name}`}
                                            >
                                                <Pencil size={15} />
                                            </Link>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                onClick={() => deleteUser(user)}
                                                aria-label={`Delete ${user.name}`}
                                            >
                                                <Trash2 size={15} />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="py-4 text-center font-bold">
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}