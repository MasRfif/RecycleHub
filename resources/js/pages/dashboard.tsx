import { Head, Link } from "@inertiajs/react";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    ClipboardList,
    ExternalLink,
    FileWarning,
    ShieldCheck,
    Trees,
    Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSharedProps } from "@/hooks/use-shared-props";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";

type AdminStats = {
    totalJenisSampah: number;
    totalSetoran: number;
    rusakBerat: number;
    statusSummary: {
        Terawat: number;
        "Perlu Perawatan": number;
        "Rusak Berat": number;
    };
};

type WargaSetoranItem = {
    id: number;
    nama_JenisSampah: string;
    kelurahan: string;
    jumlah_kerusakan: number;
    status_kondisi: "Terawat" | "Perlu Perawatan" | "Rusak Berat";
    deskripsi: string;
    foto_bukti_url: string | null;
    created_at: string | null;
};

type WargaStats = {
    totalSetoranSaya: number;
    daftarSetoran: WargaSetoranItem[];
};

type DashboardProps = {
    adminStats: AdminStats | null;
    wargaStats: WargaStats | null;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: "/dashboard" },
];

function getStatusBadgeClass(
    status: WargaSetoranItem["status_kondisi"],
): string {
    if (status === "Terawat") {
        return "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200";
    }

    if (status === "Perlu Perawatan") {
        return "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/70 dark:text-amber-200";
    }

    return "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-200";
}

export default function Dashboard({ adminStats, wargaStats }: DashboardProps) {
    const { user, isAdmin } = useSharedProps();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Sapaan Pengguna */}
                <section className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-6 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 rounded-md border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                            <ShieldCheck className="size-3.5 text-primary" />
                            <span>
                                Peran Aktif:{" "}
                                {user?.role_label ??
                                    (isAdmin ? "Admin" : "Warga")}
                            </span>
                        </div>
                        <h1 className="pt-1 text-2xl font-semibold tracking-tight text-foreground">
                            Selamat datang, {user?.name}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {isAdmin
                                ? "Pantau inventaris JenisSampah kota serta tindak lanjuti seluruh Setoran kondisi fasilitas dari warga."
                                : "Lihat informasi JenisSampah kota di sekitar Anda dan kelola Setoran kondisi fasilitas JenisSampah."}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link href="/JenisSampah">
                                <Trees className="size-4" />
                                <span>Lihat JenisSampah Kota</span>
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/Setoran">
                                <ClipboardList className="size-4" />
                                <span>
                                    {isAdmin
                                        ? "Pantau Setoran"
                                        : "Buat / Kelola Setoran"}
                                </span>
                            </Link>
                        </Button>
                    </div>
                </section>

                {/* Tampilan Dashboard Admin */}
                {isAdmin && adminStats && (
                    <>
                        <section className="grid gap-4 sm:grid-cols-3">
                            <Link
                                href="/JenisSampah"
                                className="group rounded-xl border bg-card p-6 transition hover:border-primary/50"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-muted-foreground">
                                        Jumlah JenisSampah Kota
                                    </span>
                                    <Trees className="size-5 text-primary" />
                                </div>
                                <p className="mt-4 font-mono text-3xl font-bold tracking-tight text-foreground">
                                    {adminStats.totalJenisSampah}
                                </p>
                                <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
                                    <span>Kelola data JenisSampah</span>
                                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                </p>
                            </Link>

                            <Link
                                href="/Setoran"
                                className="group rounded-xl border bg-card p-6 transition hover:border-primary/50"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-muted-foreground">
                                        Seluruh Setoran Masuk
                                    </span>
                                    <ClipboardList className="size-5 text-primary" />
                                </div>
                                <p className="mt-4 font-mono text-3xl font-bold tracking-tight text-foreground">
                                    {adminStats.totalSetoran}
                                </p>
                                <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
                                    <span>Tinjau daftar Setoran</span>
                                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                </p>
                            </Link>

                            <Link
                                href="/Setoran"
                                className="group rounded-xl border bg-card p-6 transition hover:border-rose-400/60"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-muted-foreground">
                                        Setoran Rusak Berat
                                    </span>
                                    <FileWarning className="size-5 text-destructive" />
                                </div>
                                <p className="mt-4 font-mono text-3xl font-bold tracking-tight text-destructive">
                                    {adminStats.rusakBerat}
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Memerlukan prioritas perbaikan segera
                                </p>
                            </Link>
                        </section>

                        {/* Ringkasan Setoran Berdasarkan Status Kondisi (Bonus #4) */}
                        <section className="rounded-xl border bg-card p-6">
                            <div className="mb-4">
                                <h2 className="text-base font-semibold text-foreground">
                                    Ringkasan Setoran Berdasarkan Status Kondisi
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    Distribusi seluruh Setoran warga yang
                                    tersimpan di database MySQL.
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div className="flex items-center justify-between rounded-lg border bg-background p-4">
                                    <div className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                                        <span className="text-sm font-medium">
                                            Terawat
                                        </span>
                                    </div>
                                    <span className="font-mono text-lg font-bold">
                                        {adminStats.statusSummary.Terawat}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded-lg border bg-background p-4">
                                    <div className="flex items-center gap-2.5">
                                        <Wrench className="size-4 text-amber-600 dark:text-amber-400" />
                                        <span className="text-sm font-medium">
                                            Perlu Perawatan
                                        </span>
                                    </div>
                                    <span className="font-mono text-lg font-bold">
                                        {
                                            adminStats.statusSummary[
                                                "Perlu Perawatan"
                                            ]
                                        }
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded-lg border bg-background p-4">
                                    <div className="flex items-center gap-2.5">
                                        <AlertTriangle className="size-4 text-rose-600 dark:text-rose-400" />
                                        <span className="text-sm font-medium">
                                            Rusak Berat
                                        </span>
                                    </div>
                                    <span className="font-mono text-lg font-bold">
                                        {
                                            adminStats.statusSummary[
                                                "Rusak Berat"
                                            ]
                                        }
                                    </span>
                                </div>
                            </div>
                        </section>
                    </>
                )}

                {/* Tampilan Dashboard Warga */}
                {!isAdmin && wargaStats && (
                    <section className="space-y-4">
                        <div className="rounded-xl border bg-card p-6 sm:max-w-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Total Setoran Saya
                                </span>
                                <ClipboardList className="size-5 text-primary" />
                            </div>
                            <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-foreground">
                                {wargaStats.totalSetoranSaya}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Setoran kondisi JenisSampah yang pernah Anda
                                kirimkan
                            </p>
                        </div>

                        <div className="rounded-xl border bg-card">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-6 py-4">
                                <div>
                                    <h2 className="text-base font-semibold text-foreground">
                                        Riwayat Setoran Kondisi JenisSampah Anda
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Daftar seluruh Setoran yang terhubung
                                        dengan akun Anda.
                                    </p>
                                </div>
                                <Button asChild size="sm" variant="outline">
                                    <Link href="/Setoran">
                                        Kelola di Halaman Setoran
                                    </Link>
                                </Button>
                            </div>

                            {wargaStats.daftarSetoran.length === 0 ? (
                                <div className="px-6 py-10 text-center">
                                    <p className="text-sm font-medium text-foreground">
                                        Anda belum mengirimkan Setoran kondisi
                                        JenisSampah.
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Buka menu Setoran untuk melaporkan
                                        kerusakan fasilitas JenisSampah kota.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="border-b bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            <tr>
                                                <th className="px-6 py-3">
                                                    JenisSampah Kota
                                                </th>
                                                <th className="px-6 py-3">
                                                    Status Kondisi
                                                </th>
                                                <th className="px-6 py-3">
                                                    Fasilitas Rusak
                                                </th>
                                                <th className="px-6 py-3">
                                                    Deskripsi
                                                </th>
                                                <th className="px-6 py-3">
                                                    Waktu Lapor
                                                </th>
                                                <th className="px-6 py-3 text-right">
                                                    Bukti
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {wargaStats.daftarSetoran.map(
                                                (item) => (
                                                    <tr
                                                        key={item.id}
                                                        className="hover:bg-muted/30"
                                                    >
                                                        <td className="px-6 py-3.5">
                                                            <div className="font-medium text-foreground">
                                                                {
                                                                    item.nama_JenisSampah
                                                                }
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                Kel.{" "}
                                                                {item.kelurahan}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-3.5">
                                                            <Badge
                                                                variant="outline"
                                                                className={getStatusBadgeClass(
                                                                    item.status_kondisi,
                                                                )}
                                                            >
                                                                {
                                                                    item.status_kondisi
                                                                }
                                                            </Badge>
                                                        </td>
                                                        <td className="px-6 py-3.5 font-mono text-sm">
                                                            {
                                                                item.jumlah_kerusakan
                                                            }{" "}
                                                            unit
                                                        </td>
                                                        <td className="max-w-xs truncate px-6 py-3.5 text-muted-foreground">
                                                            {item.deskripsi}
                                                        </td>
                                                        <td className="px-6 py-3.5 text-xs text-muted-foreground">
                                                            {item.created_at ??
                                                                "-"}
                                                        </td>
                                                        <td className="px-6 py-3.5 text-right">
                                                            {item.foto_bukti_url ? (
                                                                <a
                                                                    href={
                                                                        item.foto_bukti_url
                                                                    }
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                                >
                                                                    <span>
                                                                        Lihat
                                                                    </span>
                                                                    <ExternalLink className="size-3" />
                                                                </a>
                                                            ) : (
                                                                <span className="text-xs text-muted-foreground">
                                                                    -
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
