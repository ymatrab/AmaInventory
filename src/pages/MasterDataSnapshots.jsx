import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import EmptyState from '@/components/inventory/EmptyState';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    ArrowLeft,
    Upload,
    FileSpreadsheet,
    CheckCircle2,
    Clock,
    Database,
    Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export default function MasterDataSnapshots() {
    const { snapshots, addSnapshot, isLoggedIn, currentRole } = useApp();
    const navigate = useNavigate();
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        if (!['ADMIN', 'HQ_MANAGER'].includes(currentRole)) {
            navigate(createPageUrl('Dashboard'));
        }
    }, [isLoggedIn, currentRole, navigate]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.name.endsWith('.csv')) {
            setSelectedFile(file);
        } else {
            toast.error('Please select a CSV file');
            e.target.value = '';
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error('Please select a file first');
            return;
        }

        setUploading(true);

        // Simulate upload
        await new Promise(resolve => setTimeout(resolve, 1500));

        addSnapshot({
            fileName: selectedFile.name,
            status: 'processed',
            recordCount: Math.floor(Math.random() * 500) + 100,
        });

        setUploading(false);
        setSelectedFile(null);
        toast.success('Snapshot uploaded successfully!');
    };

    return (
        <div className="space-y-6">
            <div>
                <Button
                    variant="ghost"
                    onClick={() => navigate(createPageUrl('MasterData'))}
                    className="mb-2 -ml-2"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Master Data
                </Button>
                <h1 className="text-2xl font-bold text-slate-800">System Snapshots</h1>
                <p className="text-slate-500">Upload inventory data from your ERP system</p>
            </div>

            {/* Upload Card */}
            <Card className="border-0 shadow-lg border-2 border-dashed border-slate-200 bg-slate-50/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Upload className="w-5 h-5 text-indigo-600" />
                        Upload CSV Snapshot
                    </CardTitle>
                    <CardDescription>
                        Upload a CSV file containing your system inventory quantities
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1">
                                <Label htmlFor="file" className="sr-only">Choose file</Label>
                                <Input
                                    id="file"
                                    type="file"
                                    accept=".csv"
                                    onChange={handleFileChange}
                                    className="file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-100 file:text-indigo-700 file:font-medium hover:file:bg-indigo-200 cursor-pointer"
                                />
                            </div>
                            <Button
                                onClick={handleUpload}
                                disabled={!selectedFile || uploading}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                            >
                                {uploading ? (
                                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</>
                                ) : (
                                    <><Upload className="w-4 h-4 mr-2" /> Upload</>
                                )}
                            </Button>
                        </div>
                        {selectedFile && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200"
                            >
                                <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
                                <div>
                                    <p className="font-medium text-slate-700">{selectedFile.name}</p>
                                    <p className="text-sm text-slate-500">
                                        {(selectedFile.size / 1024).toFixed(1)} KB
                                    </p>
                                </div>
                            </motion.div>
                        )}
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                            <p className="text-sm text-amber-800">
                                <strong>Expected format:</strong> CSV with columns: store_code, sku_code, quantity
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Previous Snapshots */}
            <Card className="border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-slate-400" />
                        Upload History
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {snapshots.length === 0 ? (
                        <EmptyState
                            icon="empty"
                            title="No snapshots yet"
                            description="Upload your first snapshot to see it here"
                        />
                    ) : (
                        <div className="space-y-3">
                            {snapshots.map((snapshot, idx) => (
                                <motion.div
                                    key={snapshot.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-800">{snapshot.fileName}</p>
                                            <div className="flex items-center gap-3 text-sm text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {format(new Date(snapshot.uploadedAt), 'MMM d, yyyy HH:mm')}
                                                </span>
                                                <span>{snapshot.recordCount} records</span>
                                            </div>
                                        </div>
                                    </div>
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                        <CheckCircle2 className="w-3 h-3 mr-1" />
                                        Processed
                                    </Badge>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}