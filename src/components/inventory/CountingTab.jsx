import React, { useState, useMemo } from 'react';
import { useApp } from './AppContext';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Search, Save, Package, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function CountingTab({ session }) {
    const { updateCounts, currentRole } = useApp();
    const [search, setSearch] = useState('');
    const [counts, setCounts] = useState(session.counts);
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const itemsPerPage = 20;

    const canEdit = currentRole === 'COUNTER' && ['DRAFT', 'IN_PROGRESS'].includes(session.status);

    const filteredCounts = useMemo(() => {
        return counts.filter(count =>
            count.skuName.toLowerCase().includes(search.toLowerCase()) ||
            count.skuCode.toLowerCase().includes(search.toLowerCase())
        );
    }, [counts, search]);

    const paginatedCounts = useMemo(() => {
        const start = (page - 1) * itemsPerPage;
        return filteredCounts.slice(start, start + itemsPerPage);
    }, [filteredCounts, page]);

    const totalPages = Math.ceil(filteredCounts.length / itemsPerPage);

    const countedItems = counts.filter(c => c.physicalQty !== null).length;
    const progress = counts.length > 0 ? Math.round((countedItems / counts.length) * 100) : 0;

    const handleQuantityChange = (skuId, value) => {
        const qty = value === '' ? null : parseInt(value) || 0;
        setCounts(prev => prev.map(c =>
            c.skuId === skuId ? { ...c, physicalQty: qty } : c
        ));
    };

    const handleSave = async () => {
        setSaving(true);
        await new Promise(resolve => setTimeout(resolve, 800));
        updateCounts(session.id, counts);
        setSaving(false);
        toast.success('Draft saved successfully!');
    };

    const abcColors = {
        A: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        B: 'bg-amber-100 text-amber-700 border-amber-200',
        C: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    return (
        <div className="space-y-4">
            {/* Progress Card */}
            <Card className="border-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="text-indigo-100 text-sm">Counting Progress</p>
                            <p className="text-3xl font-bold">{progress}%</p>
                        </div>
                        <div className="text-right">
                            <p className="text-indigo-100 text-sm">Items Counted</p>
                            <p className="text-xl font-semibold">{countedItems} / {counts.length}</p>
                        </div>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2">
                        <div
                            className="bg-white rounded-full h-2 transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Search and Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                        placeholder="Search by name or code..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="pl-10"
                    />
                </div>
                {canEdit && (
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                    >
                        {saving ? (
                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                        ) : (
                            <><Save className="w-4 h-4 mr-2" /> Save Draft</>
                        )}
                    </Button>
                )}
            </div>

            {/* Note about blind count */}
            {canEdit && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-sm text-amber-800">
                        <strong>Blind Count Mode:</strong> System quantities are hidden during counting to ensure accurate physical counts.
                    </p>
                </div>
            )}

            {/* SKU Table */}
            <Card className="border-0 shadow-lg">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                <TableHead className="font-semibold">SKU Code</TableHead>
                                <TableHead className="font-semibold">Product Name</TableHead>
                                <TableHead className="font-semibold">Category</TableHead>
                                <TableHead className="font-semibold">ABC</TableHead>
                                <TableHead className="font-semibold text-center">Physical Qty</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedCounts.map((count, idx) => (
                                <motion.tr
                                    key={count.skuId}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: idx * 0.02 }}
                                    className="border-b"
                                >
                                    <TableCell className="font-mono text-sm">{count.skuCode}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Package className="w-4 h-4 text-slate-400" />
                                            <span className="font-medium">{count.skuName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-slate-600">{count.category}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={abcColors[count.abcClass]}>
                                            {count.abcClass}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {canEdit ? (
                                            <Input
                                                type="number"
                                                min="0"
                                                value={count.physicalQty ?? ''}
                                                onChange={(e) => handleQuantityChange(count.skuId, e.target.value)}
                                                className="w-24 mx-auto text-center"
                                                placeholder="—"
                                            />
                                        ) : (
                                            <span className="block text-center font-medium">
                                                {count.physicalQty ?? '—'}
                                            </span>
                                        )}
                                    </TableCell>
                                </motion.tr>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between p-4 border-t">
                        <p className="text-sm text-slate-500">
                            Showing {((page - 1) * itemsPerPage) + 1} to {Math.min(page * itemsPerPage, filteredCounts.length)} of {filteredCounts.length}
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page === totalPages}
                                onClick={() => setPage(p => p + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
}