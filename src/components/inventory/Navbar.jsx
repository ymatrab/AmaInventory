import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from './AppContext';
import RoleSwitcher from './RoleSwitcher';
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    LayoutDashboard,
    ClipboardList,
    CheckSquare,
    Download,
    Database,
    User,
    LogOut,
    Menu,
    Package
} from 'lucide-react';

export default function Navbar() {
    const { currentRole, currentUser, logout } = useApp();
    const [mobileOpen, setMobileOpen] = React.useState(false);

    const navItems = [
        { label: 'Dashboard', href: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'HQ_MANAGER', 'COUNTER', 'STORE_RESPONSIBLE'] },
        { label: 'Sessions', href: 'Sessions', icon: ClipboardList, roles: ['ADMIN', 'HQ_MANAGER', 'COUNTER', 'STORE_RESPONSIBLE'] },
        { label: 'Approvals', href: 'Approvals', icon: CheckSquare, roles: ['HQ_MANAGER', 'ADMIN'] },
        { label: 'Exports', href: 'Exports', icon: Download, roles: ['HQ_MANAGER', 'ADMIN'] },
        { label: 'Master Data', href: 'MasterData', icon: Database, roles: ['ADMIN', 'HQ_MANAGER'] },
    ];

    const filteredNavItems = navItems.filter(item => item.roles.includes(currentRole));

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to={createPageUrl('Dashboard')} className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                            <Package className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent hidden sm:block">
                            AmaInventory
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {filteredNavItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link key={item.href} to={createPageUrl(item.href)}>
                                    <Button variant="ghost" size="sm" className="text-slate-600 hover:text-indigo-600 hover:bg-indigo-50">
                                        <Icon className="w-4 h-4 mr-1.5" />
                                        {item.label}
                                    </Button>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-3">
                        <div className="hidden sm:block">
                            <RoleSwitcher />
                        </div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="rounded-full bg-gradient-to-br from-indigo-100 to-purple-100">
                                    <User className="w-5 h-5 text-indigo-600" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <div className="px-3 py-2">
                                    <p className="font-medium text-sm">{currentUser?.username || 'Guest'}</p>
                                    <p className="text-xs text-slate-500">{currentUser?.email || ''}</p>
                                </div>
                                <DropdownMenuSeparator />
                                <Link to={createPageUrl('Profile')}>
                                    <DropdownMenuItem>
                                        <User className="w-4 h-4 mr-2" />
                                        Profile
                                    </DropdownMenuItem>
                                </Link>
                                <DropdownMenuSeparator />
                                <Link to={createPageUrl('Home')}>
                                    <DropdownMenuItem onClick={logout} className="text-red-600">
                                        <LogOut className="w-4 h-4 mr-2" />
                                        Logout
                                    </DropdownMenuItem>
                                </Link>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Mobile menu button */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden"
                            onClick={() => setMobileOpen(!mobileOpen)}
                        >
                            <Menu className="w-5 h-5" />
                        </Button>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileOpen && (
                    <div className="md:hidden border-t border-slate-100 py-3 space-y-1">
                        <div className="px-2 pb-3">
                            <RoleSwitcher />
                        </div>
                        {filteredNavItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    to={createPageUrl(item.href)}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    <Button variant="ghost" className="w-full justify-start text-slate-600">
                                        <Icon className="w-4 h-4 mr-2" />
                                        {item.label}
                                    </Button>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </nav>
    );
}