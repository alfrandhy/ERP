import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { ClipboardList, Clock3, ListIcon, LucideBookUser, LucideHome, Megaphone, Users } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: route('dashboard'),
        icon: LucideHome,
    },
    {
        title: 'BOQ Data',
        href: route('boqs.index'),
        icon: ListIcon,
    },
    {
        title: 'Marketing',
        href: '#',
        icon: Megaphone,
        subItems: [
            {
                title: 'Project List',
                href: route('projects.index'),
                icon: ListIcon,
            },
            {
                title: 'Customer List',
                href: route('customers.index'),
                icon: LucideBookUser,
            },
        ],
    },
    {
        title: 'Purchase Requests',
        href: route('purchase-requests.index'),
        icon: ClipboardList,
    },
    {
        title: 'User List',
        href: route('users.index'),
        icon: Users,
    },
    {
        title: 'Attendance',
        href: route('attendance.create'),
        icon: Clock3,
    },
];

// const footerNavItems: NavItem[] = [
//     {
//         title: 'Repository',
//         href: 'https://github.com/laravel/react-starter-kit',
//         icon: Folder,
//     },
//     {
//         title: 'Documentation',
//         href: 'https://laravel.com/docs/starter-kits#react',
//         icon: BookOpen,
//     },
// ];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                {/* <NavFooter items={footerNavItems} className="mt-auto" /> */}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
