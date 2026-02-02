import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import StatusBadge from '@/components/inventory/StatusBadge';
import EmptyState from '@/components/inventory/EmptyState';
import { TableSkeleton } from '@/components/inventory/LoadingSkeleton';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    CheckCircle2,
    Store,
    User,
    Calendar,
    Loader2,
    Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function Approvals() {
    const { sessions, updateSessionStatus, currentRole, currentUser, isLoggedIn } = useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(null);
    const [confirmDialog, setConfirmDialog] = useState({ open: false, session: null });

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

    const signedSessions = sessions.filter(s => s.status === 'SIGNED');

    const handleApprove = async (session) => {
        setApproving(session.id);
        await new Promise(resolve => setTimeout(resolve, 800));
        updateSessionStatus(session.id, 'APPROVED', currentUser.name);
        setApproving(null);
        setConfirmDialog({ open: false, session: null });
        toast.success(`Session for ${session.storeName} approved!`);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Approvals</h1>
                <p className="text-slate-500">Review and approve signed sessions</p>
            </div>

            {/* Stats */}
            <Card className="border-0 bg-gradient-to-r from-purple-50 to-indigo-50">
                <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center">
                            <CheckCircle2 className="w-7 h-7 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-slate-800">{signedSessions.length}</p>
                            <p className="text-slate-500">Sessions awaiting approval</p>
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
                ) : signedSessions.length === 0 ? (
                    <EmptyState
                        icon="list"
                        title="No sessions to approve"
                        description="Sessions will appear here once they have been signed by both parties"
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
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="font-semibold text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {signedSessions.map((session, idx) => (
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
                                                    onClick={() => setConfirmDialog({ open: true, session })}
                                                    disabled={approving === session.id}
                                                    className="bg-emerald-600 hover:bg-emerald-700"
                                                >
                                                    {approving === session.id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 className="w-4 h-4 mr-1" />
                                                            Approve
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

            {/* Confirm Dialog */}
            <AlertDialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog({ open, session: null })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Approve Session?</AlertDialogTitle>
                        <AlertDialogDescription>
                            You are about to approve the inventory session for <strong>{confirmDialog.session?.storeName}</strong> ({confirmDialog.session?.month}/{confirmDialog.session?.year}).
                            <br /><br />
                            This action will mark the session as approved and ready for export.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => handleApprove(confirmDialog.session)}
                            className="bg-emerald-600 hover:bg-emerald-700"
                        >
                            Approve Session
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}