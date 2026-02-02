import React from 'react';
import { Badge } from "@/components/ui/badge";
import {
    FileEdit,
    PlayCircle,
    Send,
    PenTool,
    CheckCircle2,
    Lock
} from 'lucide-react';

const statusConfig = {
    DRAFT: {
        label: 'Draft',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
        icon: FileEdit,
    },
    IN_PROGRESS: {
        label: 'In Progress',
        className: 'bg-blue-100 text-blue-700 border-blue-200',
        icon: PlayCircle,
    },
    SUBMITTED: {
        label: 'Submitted',
        className: 'bg-amber-100 text-amber-700 border-amber-200',
        icon: Send,
    },
    SIGNED: {
        label: 'Signed',
        className: 'bg-purple-100 text-purple-700 border-purple-200',
        icon: PenTool,
    },
    APPROVED: {
        label: 'Approved',
        className: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        icon: CheckCircle2,
    },
    CLOSED: {
        label: 'Closed',
        className: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: Lock,
    },
};

export default function StatusBadge({ status, size = 'default' }) {
    const config = statusConfig[status] || statusConfig.DRAFT;
    const Icon = config.icon;

    return (
        <Badge
            variant="outline"
            className={`${config.className} ${size === 'lg' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs'} font-medium`}
        >
            <Icon className={`${size === 'lg' ? 'w-4 h-4' : 'w-3 h-3'} mr-1.5`} />
            {config.label}
        </Badge>
    );
}