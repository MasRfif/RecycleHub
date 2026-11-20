import { Head, Link, router } from "@inertiajs/react";
import {
    MapPin,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
    Trees,
} from "lucide-react";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { FlashMessage } from "@/components/alert-message";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSharedProps } from "@/hooks/use-shared-props";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";

type JenisSampahRow = {
    id: number;
    nama_JenisSampah: string;
    kelurahan: string;
    deskripsi: string | null;
    luas_m2: number | null;
    Setorans_count: number;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type JenisSampahIndexProps = {
    JenisSampahs: {
        data: JenisSampahRow[];
        links: PaginationLink[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: {
        search: string;
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: "JenisSampah Kota", href: "/JenisSampah" },
];

function cleanPaginationLabel(label: string): string {
    return label
        .replace(/&laquo;/g, "«")
        .replace(/&raquo;/g, "»")
        .replace(/Previous/gi, "Sebelumnya")
        .replace(/Next/gi, "Berikutnya");
}

export default function Index({
    JenisSampahs,
    filters,
}: JenisSampahIndexProps) {
    const { isAdmin } = useSharedProps();
    const [search, setSearch] = useState(filters.search);
    const [deleting, setDeleting] = useState<JenisSampahRow | null>(null);
    const [processingDelete, setProcessingDelete] = useState(false);

    const submitSearch = (keyword: string) => {
        router.get(
            "/JenisSampah",
            keyword.trim() !== "" ? { search: keyword.trim() } : {},
            { preserveState: true, replace: true },
        );
    };

    const handleSearchForm = (event: FormEvent) => {
        event.preventDefault();
        submitSearch(search);
    };

    const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSearch(value);

        // Kembalikan daftar lengkap secara otomatis saat kata kunci dikosongkan
        if (value.trim() === "" && filters.search !== "") {
            submitSearch("");
        }
    };

    const handleResetSearch = () => {
        setSearch("");
        submitSearch("");
    };

    const handleConfirmDelete = () => {
        if (!deleting) {
            return;
        }

        router.delete(`/JenisSampah/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setProcessingDelete(true),
            onFinish: () => {
                setProcessingDelete(false);
                setDeleting(null);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daftar JenisSampah Kota" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                {/* Header Halaman */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Data JenisSampah Kota
                            </h1>
                            <Badge variant="secondary" className="font-mono">
                                {JenisSampahs.total} JenisSampah
                            </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isAdmin
                                ? "Kelola daftar ruang terbuka hijau, lokasi kelurahan, dan luas area JenisSampah kota."
                                : "Daftar resmi JenisSampah kota yang terdaftar sebagai referensi peSetoran kondisi fasilitas."}
                        </p>
                    </div>

                    {isAdmin && (
                        <Button asChild>
                            <Link href="/JenisSampah/create">
                                <Plus className="size-4" />
                                <span>Tambah JenisSampah</span>
                            </Link>
                        </Button>
                    )}
                </div>

                <FlashMessage />

                {/* Form Pencarian MySQL (Nama JenisSampah atau Kelurahan) */}
                <form
                    onSubmit={handleSearchForm}
                    className="flex flex-wrap items-center gap-2"
                >
                    <div className="relative w-full max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={handleSearchChange}
                            placeholder="Cari nama JenisSampah kota atau kelurahan..."
                            className="pl-9"
                        />
                    </div>
                    <Button type="submit" variant="secondary">
                        Cari
                    </Button>
                    {(filters.search !== "" || search !== "") && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleResetSearch}
                        >
                            <RotateCcw className="size-4" />
                            <span>Reset</span>
                        </Button>
                    )}
                </form>

                {/* Tabel Data JenisSampah Kota */}
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3.5">No</th>
                                    <th className="px-4 py-3.5">
                                        Nama JenisSampah Kota
                                    </th>
                                    <th className="px-4 py-3.5">Kelurahan</th>
                                    <th className="px-4 py-3.5">Deskripsi</th>
                                    <th className="px-4 py-3.5 text-right">
                                        Luas (m²)
                                    </th>
                                    <th className="px-4 py-3.5 text-center">
                                        Setoran
                                    </th>
                                    {isAdmin && (
                                        <th className="px-4 py-3.5 text-right">
                                            Aksi
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {JenisSampahs.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={isAdmin ? 7 : 6}
                                            className="px-4 py-12 text-center"
                                        >
                                            <Trees className="mx-auto size-8 text-muted-foreground/60" />
                                            <p className="mt-2 text-sm font-medium text-foreground">
                                                {filters.search
                                                    ? `Tidak ditemukan JenisSampah kota untuk kata kunci "${filters.search}".`
                                                    : "Belum ada data JenisSampah kota yang tersimpan."}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {filters.search
                                                    ? "Kosongkan kolom pencarian untuk menampilkan seluruh data JenisSampah."
                                                    : "Silakan tambahkan data JenisSampah kota terlebih dahulu."}
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    JenisSampahs.data.map(
                                        (JenisSampah, index) => (
                                            <tr
                                                key={JenisSampah.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                                                    {(JenisSampahs.from ?? 1) +
                                                        index}
                                                </td>
                                                <td className="px-4 py-3.5 font-medium text-foreground">
                                                    {
                                                        JenisSampah.nama_JenisSampah
                                                    }
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                                        <MapPin className="size-3.5 text-primary" />
                                                        <span>
                                                            {
                                                                JenisSampah.kelurahan
                                                            }
                                                        </span>
                                                    </span>
                                                </td>
                                                <td className="max-w-md px-4 py-3.5 text-muted-foreground">
                                                    <p className="line-clamp-2 leading-relaxed">
                                                        {JenisSampah.deskripsi ||
                                                            "-"}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5 text-right font-mono text-sm">
                                                    {JenisSampah.luas_m2 !==
                                                    null
                                                        ? `${JenisSampah.luas_m2.toLocaleString("id-ID")} m²`
                                                        : "-"}
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <Badge
                                                        variant="outline"
                                                        className="font-mono"
                                                    >
                                                        {
                                                            JenisSampah.Setorans_count
                                                        }
                                                    </Badge>
                                                </td>
                                                {isAdmin && (
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                asChild
                                                                size="sm"
                                                                variant="outline"
                                                            >
                                                                <Link
                                                                    href={`/JenisSampah/${JenisSampah.id}/edit`}
                                                                >
                                                                    <Pencil className="size-3.5" />
                                                                    <span>
                                                                        Edit
                                                                    </span>
                                                                </Link>
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="destructive"
                                                                onClick={() =>
                                                                    setDeleting(
                                                                        JenisSampah,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                                <span>
                                                                    Hapus
                                                                </span>
                                                            </Button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ),
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination 10 Data per Halaman (Bonus #1) */}
                {JenisSampahs.total > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
                        <p className="text-muted-foreground">
                            Menampilkan{" "}
                            <span className="font-medium text-foreground">
                                {JenisSampahs.from ?? 0}
                            </span>{" "}
                            sampai{" "}
                            <span className="font-medium text-foreground">
                                {JenisSampahs.to ?? 0}
                            </span>{" "}
                            dari{" "}
                            <span className="font-medium text-foreground">
                                {JenisSampahs.total}
                            </span>{" "}
                            JenisSampah kota
                        </p>

                        <div className="flex flex-wrap items-center gap-1">
                            {JenisSampahs.links.map((link, index) =>
                                link.url ? (
                                    <Button
                                        key={index}
                                        asChild
                                        size="sm"
                                        variant={
                                            link.active ? "default" : "outline"
                                        }
                                    >
                                        <Link href={link.url} preserveScroll>
                                            {cleanPaginationLabel(link.label)}
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        key={index}
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled
                                    >
                                        {cleanPaginationLabel(link.label)}
                                    </Button>
                                ),
                            )}
                        </div>
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus Data JenisSampah Kota"
                description={`Apakah Anda yakin ingin menghapus "${deleting?.nama_JenisSampah}"? Penghapusan akan otomatis ditolak sistem jika JenisSampah ini masih memiliki Setoran warga terkait.`}
                processing={processingDelete}
                onConfirm={handleConfirmDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </AppLayout>
    );
}
