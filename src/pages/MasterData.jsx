import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useApp } from '@/components/inventory/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, Package, Database, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MasterData() {
    const { isLoggedIn, currentRole, stores, skus, snapshots } = useApp();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(createPageUrl('Home'));
            return;
        }
        if (!['ADMIN', 'HQ_MANAGER'].includes(currentRole)) {
            navigate(createPageUrl('Dashboard'));
        }
    }, [isLoggedIn, currentRole, navigate]);

    const items = [
        {
            title: 'Stores',
            description: 'Manage store locations and details',
            icon: Store,
            href: 'MasterDataStores',
            count: stores.length,
            color: 'from-indigo-500 to-purple-500',
            bg: 'from-indigo-50 to-purple-50',
        },
        {
            title: 'SKUs',
            description: 'Product catalog and ABC classification',
            icon: Package,
            href: 'MasterDataSKUs',
            count: skus.length,
            color: 'from-emerald-500 to-teal-500',
            bg: 'from-emerald-50 to-teal-50',
        },
        {
            title: 'Snapshots',
            description: 'Upload system inventory snapshots',
            icon: Database,
            href: 'MasterDataSnapshots',
            count: snapshots.length,
            color: 'from-amber-500 to-orange-500',
            bg: 'from-amber-50 to-orange-50',
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Master Data</h1>
                <p className="text-slate-500">Manage stores, products, and system data</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {items.map((item, idx) => (
                    <motion.div
                        key={item.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                    >
                        <Link to={createPageUrl(item.href)}>
                            <Card className={`border-0 bg-gradient-to-br ${item.bg} hover:shadow-xl transition-all cursor-pointer group`}>
                                <CardHeader>
                                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 shadow-lg`}>
                                        <item.icon className="w-7 h-7 text-white" />
                                    </div>
                                    <CardTitle className="flex items-center justify-between">
                                        {item.title}
                                        <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                                    </CardTitle>
                                    <CardDescription>{item.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-3xl font-bold text-slate-800">{item.count}</p>
                                    <p className="text-sm text-slate-500">Total records</p>
                                </CardContent>
                            </Card>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}