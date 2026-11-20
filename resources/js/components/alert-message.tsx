import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSharedProps } from '@/hooks/use-shared-props';

type AlertMessageProps = {
    type: 'success' | 'error';
    message?: string | null;
    onClose?: () => void;
};

export function AlertMessage({ type, message, onClose }: AlertMessageProps) {
    useEffect(() => {
        if (!message || type !== 'success' || !onClose) {
            return;
        }

        const timer = setTimeout(onClose, 4500);

        return () => clearTimeout(timer);
    }, [message, type, onClose]);

    if (!message) {
        return null;
    }

    const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
    const styles =
        type === 'success'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100'
            : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100';

    return (
        <div role="alert" className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${styles}`}>
            <Icon className="mt-0.5 size-4 shrink-0" />
            <p className="flex-1 leading-relaxed">{message}</p>
            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded p-0.5 opacity-75 transition hover:opacity-100"
                    aria-label="Tutup notifikasi"
                >
                    <X className="size-4" />
                </button>
            )}
        </div>
    );
}

export function FlashMessage() {
    const { flash } = useSharedProps();
    const [success, setSuccess] = useState<string | null | undefined>(flash.success);
    const [error, setError] = useState<string | null | undefined>(flash.error);

    useEffect(() => {
        setSuccess(flash.success);
        setError(flash.error);
    }, [flash]);

    return (
        <div className="space-y-2">
            <AlertMessage type="success" message={success} onClose={() => setSuccess(null)} />
            <AlertMessage type="error" message={error} onClose={() => setError(null)} />
        </div>
    );
}
