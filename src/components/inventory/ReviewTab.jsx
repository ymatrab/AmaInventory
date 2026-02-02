import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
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
import { Search, AlertTriangle, TrendingUp, TrendingDown, Minus, Package, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ReviewTab({ session }) {
    const [search, setSearch] = useState('');
    const [showOnlyVariances, setShowOnlyVariances] = useState(false);
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterABC, setFilterABC] = useState('all');
    const [page, setPage] = useState(1);
    const itemsPerPage = 20;

    const categories = [...new Set(session.counts.map(c => c.category))];

    const countsWithVariance = useMemo(() => {
        return session.counts.map(count => {
            const variance = count.physicalQty !== null ? count.physicalQty - count.systemQty : null;
            const variancePercent = count.systemQty > 0 && variance !== null
                ? ((variance / count.systemQty) * 100).toFixed(1)
                : null;
            return { ...count, variance, variancePercent };
        });
    }, [session.counts]);

    const filteredCounts = useMemo(() => {
        return countsWithVariance.filter(count => {
            const matchesSearch = count.skuName.toLowerCase().includes(search.toLowerCase()) ||
                count.skuCode.toLowerCase().includes(search.toLowerCase());
            const matchesVariance = !showOnlyVariances || (count.variance !== null && count.variance !== 0);
            const matchesCategory = filterCategory === 'all' || count.category === filterCategory;
            const matchesABC = filterABC === 'all' || count.abcClass === filterABC;

            return matchesSearch && matchesVariance && matchesCategory && matchesABC;
        });
    }, [countsWithVariance, search, showOnlyVariances, filterCategory, filterABC]);

    const paginatedCounts = useMemo(() => {
        const start = (page - 1) * itemsPerPage;
        return filteredCounts.slice(start, start + itemsPerPage);
    }, [filteredCounts, page]);

    const totalPages = Math.ceil(filteredCounts.length / itemsPerPage);

    // Variance summary
    const varianceSummary = useMemo(() => {
        const withVariance = countsWithVariance.filter(c => c.variance !== null && c.variance !== 0);
        const positiveVariances = withVariance.filter(c => c.variance > 0);
        const negativeVariances = withVariance.filter(c => c.variance < 0);
        const biggestPositive = positiveVariances.length > 0
            ? positiveVariances.reduce((max, c) => c.variance > max.variance ? c : max)
            : null;
        const biggestNegative = negativeVariances.length > 0
            ? negativeVariances.reduce((min, c) => c.variance < min.variance ? c : min)
            : null;

        return {
            total: withVariance.length,
            positive: positiveVariances.length,
            negative: negativeVariances.length,
            biggestPositive,
            biggestNegative,
        };
    }, [countsWithVariance]);

    const abcColors = {
        A: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        B: 'bg-amber-100 text-amber-700 border-amber-200',
        C: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    const getVarianceColor = (variance) => {
        if (variance === null || variance === 0) return 'text-slate-500';
        if (variance > 0) return 'text-emerald-600';
        return 'text-red-600';
    };

    const getVarianceIcon = (variance) => {
        if (variance === null || variance === 0) return <Minus className="w-4 h-4" />;
        if (variance > 0) return <TrendingUp className="w-4 h-4" />;
        return <TrendingDown className="w-4 h-4" />;
    };

    return (
        <div className="space-y-4">
            {/* Variance Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="border-0 bg-gradient-to-br from-amber-50 to-orange-50">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-sm text-amber-600">Total Variances</p>
                                <p className="text-2xl font-bold text-amber-800">{varianceSummary.total}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0 bg-gradient-to-br from-emerald-50 to-teal-50">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-emerald-600">Positive (+)</p>
                                <p className="text-2xl font-bold text-emerald-800">{varianceSummary.positive}</p>
                                {varianceSummary.biggestPositive && (
                                    <p className="text-xs text-emerald-600">
                                        Max: +{varianceSummary.biggestPositive.variance} ({varianceSummary.biggestPositive.skuCode})
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0 bg-gradient-to-br from-red-50 to-rose-50">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                                <TrendingDown className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <p className="text-sm text-red-600">Negative (-)</p>
                                <p className="text-2xl font-bold text-red-800">{varianceSummary.negative}</p>
                                {varianceSummary.biggestNegative && (
                                    <p className="text-xs text-red-600">
                                        Max: {varianceSummary.biggestNegative.variance} ({varianceSummary.biggestNegative.skuCode})
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card className="border-0 shadow-md">
                <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="Search by name or code..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                className="pl-10"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Switch
                                    id="variances"
                                    checked={showOnlyVariances}
                                    onCheckedChange={(v) => { setShowOnlyVariances(v); setPage(1); }}
                                />
                                <Label htmlFor="variances" className="text-sm">Only variances</Label>
                            </div>

                            <Select value={filterCategory} onValueChange={(v) => { setFilterCategory(v); setPage(1); }}>
                                <SelectTrigger className="w-[150px]">
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    {categories.map(cat => (
                                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={filterABC} onValueChange={(v) => { setFilterABC(v); setPage(1); }}>
                                <SelectTrigger className="w-[120px]">
                                    <SelectValue placeholder="ABC" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All ABC</SelectItem>
                                    <SelectItem value="A">Class A</SelectItem>
                                    <SelectItem value="B">Class B</SelectItem>
                                    <SelectItem value="C">Class C</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card className="border-0 shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                <TableHead className="font-semibold">SKU</TableHead>
                                <TableHead className="font-semibold">Product Name</TableHead>
                                <TableHead className="font-semibold">Category</TableHead>
                                <TableHead className="font-semibold">ABC</TableHead>
                                <TableHead className="font-semibold text-center">System Qty</TableHead>
                                <TableHead className="font-semibold text-center">Physical Qty</TableHead>
                                <TableHead className="font-semibold text-center">Variance</TableHead>
                                <TableHead className="font-semibold text-center">Variance %</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedCounts.map((count, idx) => (
                                <motion.tr
                                    key={count.skuId}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: idx * 0.02 }}
                                    className={`border-b ${count.variance !== 0 && count.variance !== null ? 'bg-amber-50/30' : ''}`}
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
                                    <TableCell className="text-center">{count.systemQty}</TableCell>
                                    <TableCell className="text-center font-medium">
                                        {count.physicalQty ?? '—'}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <span className={`font-semibold flex items-center justify-center gap-1 ${getVarianceColor(count.variance)}`}>
                                            {getVarianceIcon(count.variance)}
                                            {count.variance !== null ? (count.variance > 0 ? `+${count.variance}` : count.variance) : '—'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <span className={getVarianceColor(count.variance)}>
                                            {count.variancePercent !== null ? `${count.variancePercent}%` : '—'}
                                        </span>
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