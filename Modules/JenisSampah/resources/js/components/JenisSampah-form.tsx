import { Link } from "@inertiajs/react";
import { LoaderCircle } from "lucide-react";
import type { FormEvent } from "react";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type JenisSampahFormData = {
    nama_Jenis: string;
    kategori: string;
    harga_per_kg: string;
    deskripsi: string;
};

type JenisSampahFormProps = {
    data: JenisSampahFormData;
    errors: Partial<Record<keyof JenisSampahFormData, string>>;
    processing: boolean;
    submitLabel: string;
    setData: (key: keyof JenisSampahFormData, value: string) => void;
    onSubmit: (event: FormEvent) => void;
};

export function JenisSampahForm({
    data,
    errors,
    processing,
    submitLabel,
    setData,
    onSubmit,
}: JenisSampahFormProps) {
    return (
        <form
            onSubmit={onSubmit}
            noValidate
            className="max-w-2xl space-y-5 rounded-xl border bg-card p-6"
        >
            <div className="grid gap-2">
                <Label htmlFor="nama_JenisSampah">
                    Nama JenisSampah Kota{" "}
                    <span className="text-destructive">*</span>
                </Label>
                <Input
                    id="nama_JenisSampah"
                    value={data.nama_Jenis}
                    onChange={(event) =>
                        setData("nama_Jenis", event.target.value)
                    }
                    placeholder="Contoh: JenisSampah Alun-Alun Kota Bandung"
                    aria-invalid={!!errors.nama_Jenis}
                    autoFocus
                />
                <InputError message={errors.nama_Jenis} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="kelurahan">
                        Kelurahan <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        id="kelurahan"
                        value={data.kategori}
                        onChange={(event) =>
                            setData("kategori", event.target.value)
                        }
                        placeholder="Contoh: Balonggede"
                        aria-invalid={!!errors.kategori}
                    />
                    <InputError message={errors.kategori} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="harga_per_kg">Luas JenisSampah (m²)</Label>
                    <Input
                        id="luas_m2"
                        type="number"
                        min={0}
                        step={1}
                        value={data.harga_per_kg}
                        onChange={(event) =>
                            setData("harga_per_kg", event.target.value)
                        }
                        placeholder="Contoh: 12000"
                        aria-invalid={!!errors.harga_per_kg}
                    />
                    <p className="text-xs text-muted-foreground">
                        Opsional, isi bilangan bulat dalam meter persegi.
                    </p>
                    <InputError message={errors.harga_per_kg} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="deskripsi">Deskripsi JenisSampah</Label>
                <textarea
                    id="deskripsi"
                    rows={4}
                    value={data.deskripsi}
                    onChange={(event) =>
                        setData("deskripsi", event.target.value)
                    }
                    placeholder="Jelaskan fasilitas utama, jalur pedestrian, area bermain, atau karakteristik JenisSampah..."
                    aria-invalid={!!errors.deskripsi}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />
                <InputError message={errors.deskripsi} />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
                <Button type="submit" disabled={processing}>
                    {processing && (
                        <LoaderCircle className="size-4 animate-spin" />
                    )}
                    <span>{processing ? "Menyimpan..." : submitLabel}</span>
                </Button>
                <Button
                    asChild
                    type="button"
                    variant="outline"
                    disabled={processing}
                >
                    <Link href="/JenisSampah">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
