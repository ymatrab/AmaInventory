import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
    PenTool,
    CheckCircle2,
    Clock,
    User,
    Store as StoreIcon,
    Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

export default function SignaturesTab({ session }) {
    const { signSession, currentRole, currentUser } = useApp();
    const [signModalOpen, setSignModalOpen] = useState(false);
    const [signatureType, setSignatureType] = useState(null);
    const [confirmed, setConfirmed] = useState(false);
    const [signing, setSigning] = useState(false);

    const canCounterSign = currentRole === 'COUNTER' &&
        !session.counterSignature?.signed &&
        ['SUBMITTED', 'IN_PROGRESS'].includes(session.status);

    const canStoreSign = currentRole === 'STORE_RESPONSIBLE' &&
        !session.storeSignature?.signed &&
        session.counterSignature?.signed;

    const openSignModal = (type) => {
        setSignatureType(type);
        setConfirmed(false);
        setSignModalOpen(true);
    };

    const handleSign = async () => {
        if (!confirmed) {
            toast.error('Please confirm the checkbox to proceed');
            return;
        }

        setSigning(true);
        await new Promise(resolve => setTimeout(resolve, 800));

        signSession(session.id, signatureType, currentUser.name);

        setSigning(false);
        setSignModalOpen(false);
        toast.success('Signature recorded successfully!');
    };

    const SignatureCard = ({ title, description, signature, icon: Icon, canSign, type, color }) => (
        <Card className={`border-0 shadow-lg overflow-hidden ${signature?.signed ? 'bg-emerald-50' : 'bg-white'}`}>
            <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl ${signature?.signed ? 'bg-emerald-100' : `bg-${color}-100`} flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 ${signature?.signed ? 'text-emerald-600' : `text-${color}-600`}`} />
                    </div>
                    <div>
                        <CardTitle className="text-lg">{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {signature?.signed ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-lg p-4 border border-emerald-200"
                    >
                        <div className="flex items-center gap-2 text-emerald-600 mb-3">
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="font-semibold">Signed</span>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-slate-400" />
                                <span className="text-slate-600">Signed by:</span>
                                <span className="font-medium">{signature.signedBy}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-slate-400" />
                                <span className="text-slate-600">Date:</span>
                                <span className="font-medium">
                                    {format(new Date(signature.signedAt), 'MMM d, yyyy HH:mm')}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex items-center gap-2 text-slate-500 mb-3">
                            <Clock className="w-5 h-5" />
                            <span className="font-medium">Pending signature</span>
                        </div>
                        {canSign && (
                            <Button
                                onClick={() => openSignModal(type)}
                                className={`w-full bg-gradient-to-r from-${color}-600 to-${color}-700 hover:from-${color}-700 hover:to-${color}-800`}
                            >
                                <PenTool className="w-4 h-4 mr-2" />
                                Sign Now
                            </Button>
                        )}
                        {!canSign && (
                            <p className="text-sm text-slate-500">
                                {type === 'counterSignature'
                                    ? 'Waiting for counter to sign'
                                    : 'Counter signature required first'}
                            </p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );

    return (
        <div className="space-y-6">
            {/* Info Banner */}
            <Card className="border-0 bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-l-indigo-500">
                <CardContent className="p-4">
                    <p className="text-sm text-indigo-800">
                        <strong>Signature Process:</strong> Both the counter and store responsible must sign to confirm the inventory count was performed accurately in-store. Once both signatures are collected, the session status will automatically change to <strong>SIGNED</strong>.
                    </p>
                </CardContent>
            </Card>

            {/* Signature Cards */}
            <div className="grid md:grid-cols-2 gap-6">
                <SignatureCard
                    title="Counter Signature"
                    description="Person who performed the physical count"
                    signature={session.counterSignature}
                    icon={User}
                    canSign={canCounterSign}
                    type="counterSignature"
                    color="indigo"
                />
                <SignatureCard
                    title="Store Responsible Signature"
                    description="Store manager or authorized representative"
                    signature={session.storeSignature}
                    icon={StoreIcon}
                    canSign={canStoreSign}
                    type="storeSignature"
                    color="purple"
                />
            </div>

            {/* Sign Modal */}
            <Dialog open={signModalOpen} onOpenChange={setSignModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <PenTool className="w-5 h-5 text-indigo-600" />
                            Confirm Signature
                        </DialogTitle>
                        <DialogDescription>
                            Please confirm that you are authorized to sign this document.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4">
                        <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                            <Checkbox
                                id="confirm"
                                checked={confirmed}
                                onCheckedChange={setConfirmed}
                            />
                            <Label htmlFor="confirm" className="text-sm leading-relaxed cursor-pointer">
                                I confirm that the physical inventory count was performed accurately in-store and the data entered represents the actual quantities found.
                            </Label>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setSignModalOpen(false)}
                            disabled={signing}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSign}
                            disabled={!confirmed || signing}
                            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                        >
                            {signing ? (
                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing...</>
                            ) : (
                                <><PenTool className="w-4 h-4 mr-2" /> Confirm & Sign</>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}