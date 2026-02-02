import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    FileEdit,
    PlayCircle,
    Send,
    PenTool,
    CheckCircle2,
    Lock,
    Save,
    User,
    Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const actionConfig = {
    created: { icon: FileEdit, color: 'bg-slate-100 text-slate-600 border-slate-200', label: 'Created' },
    started: { icon: PlayCircle, color: 'bg-blue-100 text-blue-600 border-blue-200', label: 'Started' },
    counts_updated: { icon: Save, color: 'bg-indigo-100 text-indigo-600 border-indigo-200', label: 'Draft Saved' },
    submitted: { icon: Send, color: 'bg-amber-100 text-amber-600 border-amber-200', label: 'Submitted' },
    counter_signed: { icon: PenTool, color: 'bg-purple-100 text-purple-600 border-purple-200', label: 'Counter Signed' },
    store_signed: { icon: PenTool, color: 'bg-violet-100 text-violet-600 border-violet-200', label: 'Store Signed' },
    signed: { icon: PenTool, color: 'bg-purple-100 text-purple-600 border-purple-200', label: 'Signed' },
    approved: { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-600 border-emerald-200', label: 'Approved' },
    closed: { icon: Lock, color: 'bg-gray-100 text-gray-600 border-gray-200', label: 'Closed' },
    exported: { icon: CheckCircle2, color: 'bg-teal-100 text-teal-600 border-teal-200', label: 'Exported' },
};

export default function AuditTab({ session }) {
    const sortedLog = [...session.auditLog].sort((a, b) =>
        new Date(b.timestamp) - new Date(a.timestamp)
    );

    return (
        <div className="space-y-4">
            <Card className="border-0 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-slate-400" />
                        Activity Timeline
                    </CardTitle>
                    <CardDescription>
                        Complete history of actions taken on this session
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative">
                        {/* Timeline line */}
                        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200" />

                        <div className="space-y-6">
                            {sortedLog.map((entry, idx) => {
                                const config = actionConfig[entry.action] || actionConfig.created;
                                const Icon = config.icon;

                                return (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className="relative flex gap-4"
                                    >
                                        {/* Icon */}
                                        <div className={`relative z-10 w-12 h-12 rounded-xl ${config.color.split(' ')[0]} flex items-center justify-center border ${config.color.split(' ').slice(1).join(' ')}`}>
                                            <Icon className="w-5 h-5" />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 pb-6">
                                            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                                                    <Badge variant="outline" className={config.color}>
                                                        {config.label}
                                                    </Badge>
                                                    <span className="text-sm text-slate-500">
                                                        {format(new Date(entry.timestamp), 'MMM d, yyyy • HH:mm')}
                                                    </span>
                                                </div>
                                                <p className="text-slate-700 font-medium">{entry.details}</p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <User className="w-4 h-4 text-slate-400" />
                                                    <span className="text-sm text-slate-500">by {entry.user}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}