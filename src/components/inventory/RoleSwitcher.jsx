import React from 'react';
import { useApp } from './AppContext';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Shield, Building2, ClipboardList, Store } from 'lucide-react';

const roles = [
    { value: 'ADMIN', label: 'Admin', icon: Shield, color: 'text-red-600' },
    { value: 'HQ_MANAGER', label: 'HQ Manager', icon: Building2, color: 'text-indigo-600' },
    { value: 'COUNTER', label: 'Counter', icon: ClipboardList, color: 'text-blue-600' },
    { value: 'STORE_RESPONSIBLE', label: 'Store Responsible', icon: Store, color: 'text-emerald-600' },
];

export default function RoleSwitcher() {
    const { currentRole, setCurrentRole } = useApp();
    const currentRoleConfig = roles.find(r => r.value === currentRole);
    const Icon = currentRoleConfig?.icon || Shield;

    return (
        <Select value={currentRole} onValueChange={setCurrentRole}>
            <SelectTrigger className="w-[180px] bg-white/80 backdrop-blur border-slate-200">
                <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${currentRoleConfig?.color}`} />
                    <SelectValue />
                </div>
            </SelectTrigger>
            <SelectContent>
                {roles.map((role) => {
                    const RoleIcon = role.icon;
                    return (
                        <SelectItem key={role.value} value={role.value}>
                            <div className="flex items-center gap-2">
                                <RoleIcon className={`w-4 h-4 ${role.color}`} />
                                {role.label}
                            </div>
                        </SelectItem>
                    );
                })}
            </SelectContent>
        </Select>
    );
}