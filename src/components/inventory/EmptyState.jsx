import React from 'react';
import { Inbox, FileX, Search, ClipboardList } from 'lucide-react';

const icons = {
    empty: Inbox,
    notFound: FileX,
    search: Search,
    list: ClipboardList,
};

export default function EmptyState({
    icon = 'empty',
    title = 'No data found',
    description = 'There are no items to display.',
    action
}) {
    const Icon = icons[icon] || Inbox;

    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-4">
                <Icon className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-1">{title}</h3>
            <p className="text-sm text-slate-500 max-w-sm mb-4">{description}</p>
            {action}
        </div>
    );
}