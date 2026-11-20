import { Head } from "@inertiajs/react";
import {
    ClipboardList,
    ExternalLink,
    Filter,
    ImageIcon,
    LoaderCircle,
    MapPin,
    Pencil,
    Plus,
    Search,
    Trash2,
    User as UserIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AlertMessage } from "@/components/alert-message";
import { ConfirmDialog } from "@/components/confirm-dialog";
import InputError from "@/components/input-error";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSharedProps } from "@/hooks/use-shared-props";
import AppLayout from "@/layouts/app-layout";
import { http, HttpError } from "@/lib/http";
import type { ValidationErrors } from "@/lib/http";
import type { BreadcrumbItem } from "@/types";

type JenisSampahOption = {
    id: number;
    nama_JenisSampah: string;
    kelurahan: string;
};

type StatusKondisi = "Terawat" | "Perlu Perawatan" | "Rusak Berat";

type SetoranItem = {
    id: number;
    user_id: number;
    JenisSampah_id: number;
    jumlah_kerusakan: number;
    status_kondisi: StatusKondisi;
    deskripsi: string;
    foto_bukti: string | null;
    foto_bukti_url: string | null;
    created_at: string | null;
    JenisSampah: JenisSampahOption | null;
    pelapor: {
        id: number;
        name: string;
        email: string;
    } | null;
    can_edit: boolean;
    can_delete: boolean;
};

type SetoranEditPayload = {
    id: number;
    JenisSampah_id: number;
    jumlah_kerusakan: number;
    status_kondisi: StatusKondisi;
    deskripsi: string;
    foto_bukti: string | null;
    foto_bukti_url: string | null;
};

type SetoranFormState = {
    JenisSampah_id: string;
    status_kondisi: StatusKondisi;
    jumlah_kerusakan: string;
    deskripsi: string;
};

type SetoranIndexProps = {
    JenisSampahs: JenisSampahOption[];
    statusOptions: StatusKondisi[];
};

type AlertState = {
    type: "success" | "error";
    text: string;
} | null;

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Setoran Kondisi JenisSampah", href: "/Setoran" },
];

const endpoints = {
    list: (status: string) =>
        status !== ""
            ? `/Setoran/data?status_kondisi=${encodeURIComponent(status)}`
            : "/Setoran/data",
    store: "/Setoran",
    edit: (id: number) => `/Setoran/${id}/edit`,
    update: (id: number) => `/Setoran/${id}`,
    destroy: (id: number) => `/Setoran/${id}`,
};

function getStatusBadgeClass(status: StatusKondisi): string {
    if (status === "Terawat") {
        return "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200";
    }

    if (status === "Perlu Perawatan") {
        return "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/70 dark:text-amber-200";
    }

    return "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-200";
}

export default function Index({
    JenisSampahs,
    statusOptions,
}: SetoranIndexProps) {
    const { isAdmin } = useSharedProps();

    const defaultJenisSampahId = JenisSampahs[0]
        ? String(JenisSampahs[0].id)
        : "";

    const createEmptyForm = useCallback(
        (): SetoranFormState => ({
            JenisSampah_id: defaultJenisSampahId,
            status_kondisi: "Perlu Perawatan",
            jumlah_kerusakan: "1",
            deskripsi: "",
        }),
        [defaultJenisSampahId],
    );

    const [records, setRecords] = useState<SetoranItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>("");
    const [keyword, setKeyword] = useState("");
    const [alert, setAlert] = useState<AlertState>(null);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<SetoranEditPayload | null>(null);
    const [loadingEditId, setLoadingEditId] = useState<number | null>(null);
    const [form, setForm] = useState<SetoranFormState>(() => createEmptyForm());
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [saving, setSaving] = useState(false);

    const [deleting, setDeleting] = useState<SetoranItem | null>(null);
    const [processingDelete, setProcessingDelete] = useState(false);

    const handleRequestError = (error: unknown, fallbackMessage: string) => {
        if (error instanceof HttpError) {
            setAlert({
                type: "error",
                text: error.data?.message ?? fallbackMessage,
            });
            return;
        }

        setAlert({ type: "error", text: fallbackMessage });
    };

    const loadSetorans = useCallback(async (selectedStatus: string) => {
        setLoading(true);

        try {
            const data = await http<SetoranItem[]>(
                endpoints.list(selectedStatus),
            );
            setRecords(data);
        } catch (error) {
            handleRequestError(
                error,
                "Gagal memuat daftar Setoran kondisi JenisSampah.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSetorans(statusFilter);
    }, [loadSetorans, statusFilter]);

    const filteredRecords = useMemo(() => {
        const q = keyword.trim().toLowerCase();

        if (q === "") {
            return records;
        }

        return records.filter((item) =>
            [
                item.JenisSampah?.nama_JenisSampah ?? "",
                item.JenisSampah?.kelurahan ?? "",
                item.pelapor?.name ?? "",
                item.status_kondisi,
                item.deskripsi,
            ].some((field) => field.toLowerCase().includes(q)),
        );
    }, [records, keyword]);

    const resetFileAndErrors = () => {
        setPhotoFile(null);
        setFileInputKey((prev) => prev + 1);
        setErrors({});
    };

    const openCreateModal = () => {
        setEditing(null);
        setForm(createEmptyForm());
        resetFileAndErrors();
        setDialogOpen(true);
    };

    const openEditModal = async (id: number) => {
        setLoadingEditId(id);

        try {
            const data = await http<SetoranEditPayload>(endpoints.edit(id));
            setEditing(data);
            setForm({
                JenisSampah_id: String(data.JenisSampah_id),
                status_kondisi: data.status_kondisi,
                jumlah_kerusakan: String(data.jumlah_kerusakan),
                deskripsi: data.deskripsi,
            });
            resetFileAndErrors();
            setDialogOpen(true);
        } catch (error) {
            handleRequestError(
                error,
                "Data Setoran tidak ditemukan atau akses ditolak.",
            );
        } finally {
            setLoadingEditId(null);
        }
    };

    const handleStatusChange = (newStatus: StatusKondisi) => {
        setForm((prev) => ({
            ...prev,
            status_kondisi: newStatus,
            jumlah_kerusakan:
                newStatus === "Terawat"
                    ? "0"
                    : prev.jumlah_kerusakan === "0"
                      ? "1"
                      : prev.jumlah_kerusakan,
        }));
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        setPhotoFile(event.target.files?.[0] ?? null);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const formData = new FormData();
        formData.append("JenisSampah_id", form.JenisSampah_id);
        formData.append("status_kondisi", form.status_kondisi);
        formData.append("jumlah_kerusakan", form.jumlah_kerusakan);
        formData.append("deskripsi", form.deskripsi);

        if (photoFile) {
            formData.append("foto_bukti", photoFile);
        }

        if (editing) {
            formData.append("_method", "PUT");
        }

        try {
            const targetUrl = editing
                ? endpoints.update(editing.id)
                : endpoints.store;
            const response = await http<{ success: string }>(targetUrl, {
                method: "POST",
                body: formData,
            });

            setDialogOpen(false);
            setAlert({ type: "success", text: response.success });
            await loadSetorans(statusFilter);
        } catch (error) {
            if (error instanceof HttpError && error.status === 422) {
                setErrors(error.data?.errors ?? {});
            } else {
                handleRequestError(
                    error,
                    "Terjadi kesalahan saat menyimpan Setoran.",
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleting) {
            return;
        }

        setProcessingDelete(true);

        try {
            const response = await http<{ success: string }>(
                endpoints.destroy(deleting.id),
                {
                    method: "DELETE",
                },
            );

            setAlert({ type: "success", text: response.success });
            await loadSetorans(statusFilter);
        } catch (error) {
            handleRequestError(error, "Gagal menghapus Setoran.");
        } finally {
            setProcessingDelete(false);
            setDeleting(null);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Setoran Kondisi JenisSampah" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                {/* Header Halaman */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                                Setoran Kondisi JenisSampah
                            </h1>
                            <Badge variant="secondary" className="font-mono">
                                {records.length} Setoran
                            </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isAdmin
                                ? "Pantau seluruh Setoran kondisi JenisSampah kota yang dikirimkan oleh warga secara real-time."
                                : "Kirim dan kelola Setoran kondisi fasilitas JenisSampah kota tanpa memuat ulang halaman."}
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={openCreateModal}
                        disabled={JenisSampahs.length === 0}
                    >
                        <Plus className="size-4" />
                        <span>Buat Setoran</span>
                    </Button>
                </div>

                {JenisSampahs.length === 0 && (
                    <AlertMessage
                        type="error"
                        message="Belum ada data JenisSampah kota di database. Admin perlu menambahkan data JenisSampah terlebih dahulu sebelum Setoran dapat dibuat."
                    />
                )}

                <AlertMessage
                    type={alert?.type ?? "success"}
                    message={alert?.text}
                    onClose={() => setAlert(null)}
                />

                {/* Baris Pencarian Instan & Filter Status Kondisi (Bonus #3) */}
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                    <div className="relative w-full max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={keyword}
                            onChange={(event) => setKeyword(event.target.value)}
                            placeholder="Filter nama JenisSampah, kelurahan, deskripsi..."
                            className="pl-9"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                            <Filter className="size-3.5" />
                            <span>Status:</span>
                        </span>
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                statusFilter === "" ? "default" : "outline"
                            }
                            onClick={() => setStatusFilter("")}
                        >
                            Semua
                        </Button>
                        {statusOptions.map((status) => (
                            <Button
                                key={status}
                                type="button"
                                size="sm"
                                variant={
                                    statusFilter === status
                                        ? "default"
                                        : "outline"
                                }
                                onClick={() => setStatusFilter(status)}
                            >
                                {status}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Tabel Setoran Kondisi JenisSampah */}
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3.5">No</th>
                                    <th className="px-4 py-3.5">
                                        JenisSampah Kota
                                    </th>
                                    {isAdmin && (
                                        <th className="px-4 py-3.5">Pelapor</th>
                                    )}
                                    <th className="px-4 py-3.5">
                                        Status Kondisi
                                    </th>
                                    <th className="px-4 py-3.5">Kerusakan</th>
                                    <th className="px-4 py-3.5">Deskripsi</th>
                                    <th className="px-4 py-3.5">Bukti Foto</th>
                                    <th className="px-4 py-3.5 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={isAdmin ? 8 : 7}
                                            className="px-4 py-12 text-center"
                                        >
                                            <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                <LoaderCircle className="size-4 animate-spin text-primary" />
                                                <span>
                                                    Memuat data Setoran dari
                                                    server...
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredRecords.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={isAdmin ? 8 : 7}
                                            className="px-4 py-12 text-center"
                                        >
                                            <ClipboardList className="mx-auto size-8 text-muted-foreground/60" />
                                            <p className="mt-2 text-sm font-medium text-foreground">
                                                {records.length === 0
                                                    ? "Belum ada Setoran kondisi JenisSampah."
                                                    : "Tidak ada Setoran yang cocok dengan filter pencarian."}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Klik tombol "Buat Setoran" untuk
                                                mengirim Setoran kondisi
                                                JenisSampah baru.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRecords.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                                                {index + 1}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="font-medium text-foreground">
                                                    {item.JenisSampah
                                                        ?.nama_JenisSampah ??
                                                        "JenisSampah dihapus"}
                                                </div>
                                                <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                    <MapPin className="size-3 text-primary" />
                                                    <span>
                                                        Kel.{" "}
                                                        {item.JenisSampah
                                                            ?.kelurahan ?? "-"}
                                                    </span>
                                                </div>
                                            </td>
                                            {isAdmin && (
                                                <td className="px-4 py-3.5">
                                                    <div className="inline-flex items-center gap-1.5 font-medium text-foreground">
                                                        <UserIcon className="size-3.5 text-muted-foreground" />
                                                        <span>
                                                            {item.pelapor
                                                                ?.name ?? "-"}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {item.created_at ?? ""}
                                                    </div>
                                                </td>
                                            )}
                                            <td className="px-4 py-3.5">
                                                <Badge
                                                    variant="outline"
                                                    className={getStatusBadgeClass(
                                                        item.status_kondisi,
                                                    )}
                                                >
                                                    {item.status_kondisi}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3.5 font-mono text-sm">
                                                {item.jumlah_kerusakan} unit
                                            </td>
                                            <td className="max-w-xs px-4 py-3.5 text-muted-foreground">
                                                <p className="line-clamp-2 leading-relaxed">
                                                    {item.deskripsi}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {item.foto_bukti_url ? (
                                                    <a
                                                        href={
                                                            item.foto_bukti_url
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                                                    >
                                                        <ImageIcon className="size-3.5" />
                                                        <span>Lihat Bukti</span>
                                                        <ExternalLink className="size-3" />
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        -
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex justify-end gap-2">
                                                    {item.can_edit && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            disabled={
                                                                loadingEditId ===
                                                                item.id
                                                            }
                                                            onClick={() =>
                                                                openEditModal(
                                                                    item.id,
                                                                )
                                                            }
                                                        >
                                                            {loadingEditId ===
                                                            item.id ? (
                                                                <LoaderCircle className="size-3.5 animate-spin" />
                                                            ) : (
                                                                <Pencil className="size-3.5" />
                                                            )}
                                                            <span>Edit</span>
                                                        </Button>
                                                    )}
                                                    {item.can_delete && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() =>
                                                                setDeleting(
                                                                    item,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                            <span>Hapus</span>
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Dialog Tambah & Edit Setoran (AJAX FormData) */}
            <Dialog
                open={dialogOpen}
                onOpenChange={(open) => !saving && setDialogOpen(open)}
            >
                <DialogContent className="sm:max-w-lg">
                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-4"
                    >
                        <DialogHeader>
                            <DialogTitle>
                                {editing
                                    ? "Edit Setoran Kondisi JenisSampah"
                                    : "Buat Setoran Kondisi JenisSampah"}
                            </DialogTitle>
                            <DialogDescription>
                                Pilih lokasi JenisSampah kota, tentukan status
                                kondisi serta jumlah fasilitas yang rusak, dan
                                lampirkan foto bukti bila tersedia.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-2">
                            <Label htmlFor="JenisSampah_id">
                                JenisSampah Kota{" "}
                                <span className="text-destructive">*</span>
                            </Label>
                            <select
                                id="JenisSampah_id"
                                value={form.JenisSampah_id}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        JenisSampah_id: event.target.value,
                                    })
                                }
                                aria-invalid={!!errors.JenisSampah_id}
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                            >
                                <option value="">
                                    -- Pilih JenisSampah Kota --
                                </option>
                                {JenisSampahs.map((JenisSampah) => (
                                    <option
                                        key={JenisSampah.id}
                                        value={JenisSampah.id}
                                    >
                                        {JenisSampah.nama_JenisSampah} (Kel.{" "}
                                        {JenisSampah.kelurahan})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.JenisSampah_id?.[0]} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="status_kondisi">
                                    Status Kondisi{" "}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <select
                                    id="status_kondisi"
                                    value={form.status_kondisi}
                                    onChange={(event) =>
                                        handleStatusChange(
                                            event.target.value as StatusKondisi,
                                        )
                                    }
                                    aria-invalid={!!errors.status_kondisi}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                                >
                                    {statusOptions.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={errors.status_kondisi?.[0]}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="jumlah_kerusakan">
                                    Jumlah Fasilitas Rusak{" "}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="jumlah_kerusakan"
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={form.jumlah_kerusakan}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            jumlah_kerusakan:
                                                event.target.value,
                                        })
                                    }
                                    aria-invalid={!!errors.jumlah_kerusakan}
                                />
                                <p className="text-[11px] text-muted-foreground">
                                    Terawat wajib 0; Perlu Perawatan / Rusak
                                    Berat wajib &gt; 0.
                                </p>
                                <InputError
                                    message={errors.jumlah_kerusakan?.[0]}
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="deskripsi">
                                Deskripsi Kondisi JenisSampah{" "}
                                <span className="text-destructive">*</span>
                            </Label>
                            <textarea
                                id="deskripsi"
                                rows={3}
                                value={form.deskripsi}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        deskripsi: event.target.value,
                                    })
                                }
                                placeholder="Tuliskan detail kondisi bangku, tempat sampah, lampu, atau alat bermain..."
                                aria-invalid={!!errors.deskripsi}
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                            />
                            <InputError message={errors.deskripsi?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="foto_bukti">
                                Foto Bukti (Opsional)
                            </Label>
                            <Input
                                key={fileInputKey}
                                id="foto_bukti"
                                type="file"
                                accept=".jpg,.jpeg,.png"
                                onChange={handleFileChange}
                                aria-invalid={!!errors.foto_bukti}
                            />
                            <p className="text-xs text-muted-foreground">
                                Format JPG, JPEG, atau PNG dengan ukuran
                                maksimal 2 MB.
                                {editing &&
                                    " Kosongkan jika tidak ingin mengganti foto bukti sebelumnya."}
                            </p>
                            {editing?.foto_bukti_url && (
                                <div className="text-xs">
                                    <span>Foto bukti tersimpan saat ini: </span>
                                    <a
                                        href={editing.foto_bukti_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                                    >
                                        <span>Lihat Bukti</span>
                                        <ExternalLink className="size-3" />
                                    </a>
                                </div>
                            )}
                            <InputError message={errors.foto_bukti?.[0]} />
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                                disabled={saving}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving && (
                                    <LoaderCircle className="size-4 animate-spin" />
                                )}
                                <span>
                                    {saving ? "Mengirim..." : "Simpan Setoran"}
                                </span>
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Dialog Konfirmasi Hapus */}
            <ConfirmDialog
                open={deleting !== null}
                title="Hapus Setoran Kondisi JenisSampah"
                description={`Yakin ingin menghapus Setoran untuk "${deleting?.JenisSampah?.nama_JenisSampah ?? "JenisSampah ini"}"? File foto bukti yang terlampir juga akan dihapus permanen dari server.`}
                processing={processingDelete}
                onConfirm={handleConfirmDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </AppLayout>
    );
}
