import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Store, User, Calendar, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function NewSession() {
    const { stores, counters, addSession, isLoggedIn, currentRole } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        storeId: '',
        counterId: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        dueDate: '',
    });

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        if (currentRole !== 'HQ_MANAGER') {
            navigate(createPageUrl('Dashboard'));
            return;
        }
    }, [isLoggedIn, currentRole, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.storeId || !formData.counterId || !formData.dueDate) {
            toast.error('Please fill in all required fields');
            return;
        }

        setLoading(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));

        const sessionId = addSession(formData);

        toast.success('Session created successfully!');
        navigate(createPageUrl(`SessionDetails?id=${sessionId}`));
    };

    const months = [
        { value: 1, label: 'January' },
        { value: 2, label: 'February' },
        { value: 3, label: 'March' },
        { value: 4, label: 'April' },
        { value: 5, label: 'May' },
        { value: 6, label: 'June' },
        { value: 7, label: 'July' },
        { value: 8, label: 'August' },
        { value: 9, label: 'September' },
        { value: 10, label: 'October' },
        { value: 11, label: 'November' },
        { value: 12, label: 'December' },
    ];

    const years = [2024, 2025];

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Button
                    variant="ghost"
                    onClick={() => navigate(createPageUrl('Sessions'))}
                    className="mb-4"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Sessions
                </Button>

                <Card className="border-0 shadow-xl shadow-slate-200/50">
                    <CardHeader>
                        <CardTitle className="text-xl">Create New Session</CardTitle>
                        <CardDescription>Set up a new inventory counting session</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Store Selection */}
                            <div className="space-y-2">
                                <Label htmlFor="store" className="flex items-center gap-2">
                                    <Store className="w-4 h-4 text-slate-400" />
                                    Store *
                                </Label>
                                <Select
                                    value={formData.storeId}
                                    onValueChange={(value) => setFormData(prev => ({ ...prev, storeId: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a store" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {stores.map(store => (
                                            <SelectItem key={store.id} value={store.id}>
                                                <div className="flex flex-col">
                                                    <span>{store.name}</span>
                                                    <span className="text-xs text-slate-500">{store.city} • {store.code}</span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Counter Selection */}
                            <div className="space-y-2">
                                <Label htmlFor="counter" className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-slate-400" />
                                    Assign Counter *
                                </Label>
                                <Select
                                    value={formData.counterId}
                                    onValueChange={(value) => setFormData(prev => ({ ...prev, counterId: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a counter" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {counters.map(counter => (
                                            <SelectItem key={counter.id} value={counter.id}>
                                                {counter.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Period */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-slate-400" />
                                        Month
                                    </Label>
                                    <Select
                                        value={String(formData.month)}
                                        onValueChange={(value) => setFormData(prev => ({ ...prev, month: parseInt(value) }))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {months.map(month => (
                                                <SelectItem key={month.value} value={String(month.value)}>
                                                    {month.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Year</Label>
                                    <Select
                                        value={String(formData.year)}
                                        onValueChange={(value) => setFormData(prev => ({ ...prev, year: parseInt(value) }))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {years.map(year => (
                                                <SelectItem key={year} value={String(year)}>
                                                    {year}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Due Date */}
                            <div className="space-y-2">
                                <Label htmlFor="dueDate" className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-slate-400" />
                                    Due Date *
                                </Label>
                                <Input
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                                />
                            </div>

                            {/* Submit */}
                            <div className="flex gap-3 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => navigate(createPageUrl('Sessions'))}
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 mr-2" />
                                            Create Session
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}