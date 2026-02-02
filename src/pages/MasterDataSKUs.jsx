import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import EmptyState from '@/components/inventory/EmptyState';
import { TableSkeleton } from '@/components/inventory/LoadingSkeleton';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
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
import { ArrowLeft, Plus, Search, Package, Filter, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function MasterDataSKUs() {
    const { skus, addSKU, isLoggedIn, currentRole } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterABC, setFilterABC] = useState('all');
    const [modalOpen, setModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState(1);
    const itemsPerPage = 20;

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        category: '',
        abcClass: 'B',
        unitPrice: '',
    });

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        if (!['ADMIN', 'HQ_MANAGER'].includes(currentRole)) {
            navigate(createPageUrl('Dashboard'));
            return;
        }
        const timer = setTimeout(() => setLoading(false), 400);
        return () => clearTimeout(timer);
    }, [isLoggedIn, currentRole, navigate]);

    const categories = [...new Set(skus.map(s => s.category))];

    const filteredSKUs = useMemo(() => {
        return skus.filter(sku => {
            const matchesSearch = sku.name.toLowerCase().includes(search.toLowerCase()) ||
                sku.code.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = filterCategory === 'all' || sku.category === filterCategory;
            const matchesABC = filterABC === 'all' || sku.abcClass === filterABC;
            return matchesSearch && matchesCategory && matchesABC;
        });
    }, [skus, search, filterCategory, filterABC]);

    const paginatedSKUs = useMemo(() => {
        const start = (page - 1) * itemsPerPage;
        return filteredSKUs.slice(start, start + itemsPerPage);
    }, [filteredSKUs, page]);

    const totalPages = Math.ceil(filteredSKUs.length / itemsPerPage);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.code || !formData.category) {
            toast.error('Please fill in all required fields');
            return;
        }

        setSaving(true);
        await new Promise(resolve => setTimeout(resolve, 600));
        addSKU({
            ...formData,
            unitPrice: parseFloat(formData.unitPrice) || 0,
        });
        setSaving(false);
        setModalOpen(false);
        setFormData({ name: '', code: '', category: '', abcClass: 'B', unitPrice: '' });
        toast.success('SKU added successfully!');
    };

    const abcColors = {
        A: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        B: 'bg-amber-100 text-amber-700 border-amber-200',
        C: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <Button
                        variant="ghost"
                        onClick={() => navigate(createPageUrl('MasterData'))}
                        className="mb-2 -ml-2"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Master Data
                    </Button>
                    <h1 className="text-2xl font-bold text-slate-800">SKUs</h1>
                    <p className="text-slate-500">Product catalog ({filteredSKUs.length} items)</p>
                </div>
                <Button
                    onClick={() => setModalOpen(true)}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Add SKU
                </Button>
            </div>

            {/* Filters */}
            <Card className="border-0 shadow-md">
                <div className="p-4 flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input
                            placeholder="Search SKUs..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            className="pl-10"
                        />
                    </div>
                    <Select value={filterCategory} onValueChange={(v) => { setFilterCategory(v); setPage(1); }}>
                        <SelectTrigger className="w-[180px]">
                            <Filter className="w-4 h-4 mr-2 text-slate-400" />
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
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="ABC Class" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All ABC</SelectItem>
                            <SelectItem value="A">Class A</SelectItem>
                            <SelectItem value="B">Class B</SelectItem>
                            <SelectItem value="C">Class C</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </Card>

            {/* Table */}
            <Card className="border-0 shadow-lg overflow-hidden">
                {loading ? (
                    <div className="p-6">
                        <TableSkeleton rows={10} />
                    </div>
                ) : paginatedSKUs.length === 0 ? (
                    <EmptyState
                        icon="search"
                        title="No SKUs found"
                        description="Try adjusting your filters"
                    />
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-slate-50">
                                        <TableHead className="font-semibold">SKU Code</TableHead>
                                        <TableHead className="font-semibold">Product Name</TableHead>
                                        <TableHead className="font-semibold">Category</TableHead>
                                        <TableHead className="font-semibold">ABC Class</TableHead>
                                        <TableHead className="font-semibold text-right">Unit Price</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedSKUs.map((sku, idx) => (
                                        <motion.tr
                                            key={sku.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: idx * 0.02 }}
                                            className="border-b"
                                        >
                                            <TableCell className="font-mono text-sm">{sku.code}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Package className="w-4 h-4 text-slate-400" />
                                                    <span className="font-medium">{sku.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-600">{sku.category}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={abcColors[sku.abcClass]}>
                                                    {sku.abcClass}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">
                                                ${sku.unitPrice?.toFixed(2)}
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
                                    Showing {((page - 1) * itemsPerPage) + 1} to {Math.min(page * itemsPerPage, filteredSKUs.length)} of {filteredSKUs.length}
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
                    </>
                )}
            </Card>

            {/* Add SKU Modal */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add New SKU</DialogTitle>
                        <DialogDescription>Enter the product details below</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Product Name *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                placeholder="e.g., Wireless Earbuds - Premium"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="code">SKU Code *</Label>
                                <Input
                                    id="code"
                                    value={formData.code}
                                    onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                                    placeholder="e.g., SKU-ELE-0001"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category *</Label>
                                <Select
                                    value={formData.category}
                                    onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map(cat => (
                                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="abcClass">ABC Class</Label>
                                <Select
                                    value={formData.abcClass}
                                    onValueChange={(v) => setFormData(prev => ({ ...prev, abcClass: v }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="A">Class A (High Value)</SelectItem>
                                        <SelectItem value="B">Class B (Medium Value)</SelectItem>
                                        <SelectItem value="C">Class C (Low Value)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="unitPrice">Unit Price</Label>
                                <Input
                                    id="unitPrice"
                                    type="number"
                                    step="0.01"
                                    value={formData.unitPrice}
                                    onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: e.target.value }))}
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                        <DialogFooter className="gap-2">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={saving}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600"
                            >
                                {saving ? (
                                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding...</>
                                ) : (
                                    <><Plus className="w-4 h-4 mr-2" /> Add SKU</>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}