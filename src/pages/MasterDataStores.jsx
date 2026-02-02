import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import EmptyState from '@/components/inventory/EmptyState';
import { TableSkeleton } from '@/components/inventory/LoadingSkeleton';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Plus, Search, Store, MapPin, User, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function MasterDataStores() {
    const { stores, addStore, isLoggedIn, currentRole } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        city: '',
        address: '',
        manager: '',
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

    const filteredStores = stores.filter(store =>
        store.name.toLowerCase().includes(search.toLowerCase()) ||
        store.code.toLowerCase().includes(search.toLowerCase()) ||
        store.city.toLowerCase().includes(search.toLowerCase())
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.code || !formData.city) {
            toast.error('Please fill in all required fields');
            return;
        }

        setSaving(true);
        await new Promise(resolve => setTimeout(resolve, 600));
        addStore(formData);
        setSaving(false);
        setModalOpen(false);
        setFormData({ name: '', code: '', city: '', address: '', manager: '' });
        toast.success('Store added successfully!');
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
                    <h1 className="text-2xl font-bold text-slate-800">Stores</h1>
                    <p className="text-slate-500">Manage store locations</p>
                </div>
                <Button
                    onClick={() => setModalOpen(true)}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Store
                </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                    placeholder="Search stores..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                />
            </div>

            {/* Table */}
            <Card className="border-0 shadow-lg overflow-hidden">
                {loading ? (
                    <div className="p-6">
                        <TableSkeleton rows={5} />
                    </div>
                ) : filteredStores.length === 0 ? (
                    <EmptyState
                        icon="search"
                        title="No stores found"
                        description={search ? "Try adjusting your search" : "Add your first store to get started"}
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50">
                                    <TableHead className="font-semibold">Store</TableHead>
                                    <TableHead className="font-semibold">Code</TableHead>
                                    <TableHead className="font-semibold">City</TableHead>
                                    <TableHead className="font-semibold">Address</TableHead>
                                    <TableHead className="font-semibold">Manager</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredStores.map((store, idx) => (
                                    <motion.tr
                                        key={store.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: idx * 0.03 }}
                                        className="border-b"
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center">
                                                    <Store className="w-4 h-4 text-indigo-600" />
                                                </div>
                                                <span className="font-medium text-slate-800">{store.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-sm text-slate-600">{store.code}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-slate-400" />
                                                {store.city}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-slate-600">{store.address}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <User className="w-4 h-4 text-slate-400" />
                                                {store.manager}
                                            </div>
                                        </TableCell>
                                    </motion.tr>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </Card>

            {/* Add Store Modal */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add New Store</DialogTitle>
                        <DialogDescription>Enter the store details below</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Store Name *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                placeholder="e.g., Downtown Flagship"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="code">Store Code *</Label>
                                <Input
                                    id="code"
                                    value={formData.code}
                                    onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                                    placeholder="e.g., DT-001"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">City *</Label>
                                <Input
                                    id="city"
                                    value={formData.city}
                                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                                    placeholder="e.g., New York"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Input
                                id="address"
                                value={formData.address}
                                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                                placeholder="e.g., 123 Main St"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="manager">Manager</Label>
                            <Input
                                id="manager"
                                value={formData.manager}
                                onChange={(e) => setFormData(prev => ({ ...prev, manager: e.target.value }))}
                                placeholder="e.g., John Smith"
                            />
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
                                    <><Plus className="w-4 h-4 mr-2" /> Add Store</>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}