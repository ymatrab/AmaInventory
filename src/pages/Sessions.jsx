import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import StatusBadge from '@/components/inventory/StatusBadge';
import EmptyState from '@/components/inventory/EmptyState';
import { TableSkeleton } from '@/components/inventory/LoadingSkeleton';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Plus,
    Search,
    Filter,
    Store,
    Calendar,
    User,
    ChevronRight,
    X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sessions() {
    const { sessions, stores, currentRole, isLoggedIn } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterCity, setFilterCity] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterMonth, setFilterMonth] = useState('all');

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        const timer = setTimeout(() => setLoading(false), 400);
        return () => clearTimeout(timer);
    }, [isLoggedIn, navigate]);

    const cities = [...new Set(stores.map(s => s.city))];
    const months = [...new Set(sessions.map(s => `${s.month}/${s.year}`))];
    const statuses = ['DRAFT', 'IN_PROGRESS', 'SUBMITTED', 'SIGNED', 'APPROVED', 'CLOSED'];

    const filteredSessions = sessions.filter(session => {
        const matchesSearch = session.storeName.toLowerCase().includes(search.toLowerCase()) ||
            session.counterName?.toLowerCase().includes(search.toLowerCase());
        const matchesCity = filterCity === 'all' || session.storeCity === filterCity;
        const matchesStatus = filterStatus === 'all' || session.status === filterStatus;
        const matchesMonth = filterMonth === 'all' || `${session.month}/${session.year}` === filterMonth;

        return matchesSearch && matchesCity && matchesStatus && matchesMonth;
    });

    const hasFilters = filterCity !== 'all' || filterStatus !== 'all' || filterMonth !== 'all' || search;

    const clearFilters = () => {
        setSearch('');
        setFilterCity('all');
        setFilterStatus('all');
        setFilterMonth('all');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Sessions</h1>
                    <p className="text-slate-500">Manage inventory counting sessions</p>
                </div>
                {currentRole === 'HQ_MANAGER' && (
                    <Link to={createPageUrl('NewSession')}>
                        <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200/50">
                            <Plus className="w-4 h-4 mr-2" />
                            New Session
                        </Button>
                    </Link>
                )}
            </div>

            {/* Filters */}
            <Card className="border-0 shadow-md">
                <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="Search stores or counters..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Select value={filterCity} onValueChange={setFilterCity}>
                                <SelectTrigger className="w-[140px]">
                                    <Store className="w-4 h-4 mr-2 text-slate-400" />
                                    <SelectValue placeholder="City" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Cities</SelectItem>
                                    {cities.map(city => (
                                        <SelectItem key={city} value={city}>{city}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger className="w-[160px]">
                                    <Filter className="w-4 h-4 mr-2 text-slate-400" />
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    {statuses.map(status => (
                                        <SelectItem key={status} value={status}>{status.replace('_', ' ')}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={filterMonth} onValueChange={setFilterMonth}>
                                <SelectTrigger className="w-[140px]">
                                    <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                                    <SelectValue placeholder="Month" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Months</SelectItem>
                                    {months.map(month => (
                                        <SelectItem key={month} value={month}>{month}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {hasFilters && (
                                <Button variant="ghost" size="icon" onClick={clearFilters} className="text-slate-400 hover:text-slate-600">
                                    <X className="w-4 h-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Sessions Table */}
            <Card className="border-0 shadow-lg shadow-slate-200/50 overflow-hidden">
                {loading ? (
                    <div className="p-6">
                        <TableSkeleton rows={6} />
                    </div>
                ) : filteredSessions.length === 0 ? (
                    <EmptyState
                        icon="search"
                        title="No sessions found"
                        description={hasFilters ? "Try adjusting your filters" : "Create your first session to get started"}
                        action={hasFilters && (
                            <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
                        )}
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/80">
                                    <TableHead className="font-semibold">Store</TableHead>
                                    <TableHead className="font-semibold">City</TableHead>
                                    <TableHead className="font-semibold">Counter</TableHead>
                                    <TableHead className="font-semibold">Period</TableHead>
                                    <TableHead className="font-semibold">Due Date</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <AnimatePresence>
                                    {filteredSessions.map((session, idx) => (
                                        <motion.tr
                                            key={session.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: idx * 0.03 }}
                                            className="group hover:bg-slate-50/80 cursor-pointer border-b"
                                            onClick={() => navigate(createPageUrl(`SessionDetails?id=${session.id}`))}
                                        >
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center">
                                                        <Store className="w-4 h-4 text-indigo-600" />
                                                    </div>
                                                    <span className="font-medium text-slate-800">{session.storeName}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-600">{session.storeCity}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <User className="w-4 h-4 text-slate-400" />
                                                    <span className="text-slate-600">{session.counterName}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-600">{session.month}/{session.year}</TableCell>
                                            <TableCell className="text-slate-600">{session.dueDate}</TableCell>
                                            <TableCell>
                                                <StatusBadge status={session.status} />
                                            </TableCell>
                                            <TableCell>
                                                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                                            </TableCell>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </TableBody>
                        </Table>
                    </div>
                )}
            </Card>
        </div>
    );
}