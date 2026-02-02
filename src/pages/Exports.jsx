import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import StatusBadge from '@/components/inventory/StatusBadge';
import EmptyState from '@/components/inventory/EmptyState';
import { TableSkeleton } from '@/components/inventory/LoadingSkeleton';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Download,
    Store,
    User,
    Calendar,
    Loader2,
    FileSpreadsheet,
    Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function Exports() {
    const { sessions, currentRole, isLoggedIn } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(null);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        if (currentRole !== 'HQ_MANAGER') {
            navigate(createPageUrl('Dashboard'));
            return;
        }
        const timer = setTimeout(() => setLoading(false), 400);
        return () => clearTimeout(timer);
    }, [isLoggedIn, currentRole, navigate]);

    const approvedSessions = sessions.filter(s => s.status === 'APPROVED');

    const generateCSV = (session) => {
        const headers = ['store_code', 'store_name', 'sku_code', 'sku_name', 'category', 'system_qty', 'physical_qty', 'variance_qty', 'variance_pct'];

        const rows = session.counts.map(count => {
            const variance = count.physicalQty !== null ? count.physicalQty - count.systemQty : 0;
            const variancePct = count.systemQty > 0 ? ((variance / count.systemQty) * 100).toFixed(2) : '0.00';

            return [
                session.storeId,
                session.storeName,
                count.skuCode,
                count.skuName,
                count.category,
                count.systemQty,
                count.physicalQty ?? '',
                variance,
                variancePct
            ].join(',');
        });

        return [headers.join(','), ...rows].join('\n');
    };

    const handleExport = async (session) => {
        setExporting(session.id);

        await new Promise(resolve => setTimeout(resolve, 500));

        const csv = generateCSV(session);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `inventory_${session.storeName.replace(/\s+/g, '_')}_${session.month}_${session.year}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setExporting(null);
        toast.success('CSV exported successfully!');
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Exports</h1>
                <p className="text-slate-500">Download approved inventory data</p>
            </div>

            {/* Stats */}
            <Card className="border-0 bg-gradient-to-r from-emerald-50 to-teal-50">
                <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
                            <FileSpreadsheet className="w-7 h-7 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-slate-800">{approvedSessions.length}</p>
                            <p className="text-slate-500">Sessions ready for export</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card className="border-0 shadow-lg overflow-hidden">
                {loading ? (
                    <div className="p-6">
                        <TableSkeleton rows={5} />
                    </div>
                ) : approvedSessions.length === 0 ? (
                    <EmptyState
                        icon="list"
                        title="No sessions to export"
                        description="Approved sessions will appear here ready for download"
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50">
                                    <TableHead className="font-semibold">Store</TableHead>
                                    <TableHead className="font-semibold">City</TableHead>
                                    <TableHead className="font-semibold">Counter</TableHead>
                                    <TableHead className="font-semibold">Period</TableHead>
                                    <TableHead className="font-semibold">Items</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="font-semibold text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {approvedSessions.map((session, idx) => (
                                    <motion.tr
                                        key={session.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="border-b"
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
                                                {session.counterName}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-slate-400" />
                                                {session.month}/{session.year}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium">{session.counts.length}</span>
                                            <span className="text-slate-500"> SKUs</span>
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={session.status} />
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-2">
                                                <Link to={createPageUrl(`SessionDetails?id=${session.id}`)}>
                                                    <Button variant="outline" size="sm">
                                                        <Eye className="w-4 h-4 mr-1" />
                                                        View
                                                    </Button>
                                                </Link>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleExport(session)}
                                                    disabled={exporting === session.id}
                                                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                                                >
                                                    {exporting === session.id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <>
                                                            <Download className="w-4 h-4 mr-1" />
                                                            CSV
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </motion.tr>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </Card>
        </div>
    );
}