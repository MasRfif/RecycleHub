import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";
import { JenisSampahForm } from "../components/JenisSampah-form";
import type { JenisSampahFormData } from "../components/JenisSampah-form";

type EditProps = {
    JenisSampah: {
        id: number;
        nama_Jenis: string;
        kategori: string;
        deskripsi: string;
        harga_per_kg: string;
    };
};

export default function Edit({ JenisSampah }: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: "JenisSampah Kota", href: "/JenisSampah" },
        {
            title: "Edit JenisSampah",
            href: `/JenisSampah/${JenisSampah.id}/edit`,
        },
    ];

    const { data, setData, put, processing, errors } =
        useForm<JenisSampahFormData>({
            nama_Jenis: JenisSampah.nama_Jenis,
            kategori: JenisSampah.kategori,
            deskripsi: JenisSampah.deskripsi,
            harga_per_kg: JenisSampah.harga_per_kg,
        });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        put(`/JenisSampah/${JenisSampah.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${JenisSampah.nama_Jenis}`} />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Edit Data JenisSampah Kota
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Perbarui informasi lokasi dan detail ruang terbuka
                            hijau untuk {JenisSampah.nama_Jenis}.
                        </p>
                    </div>

                    <Button asChild variant="outline" size="sm">
                        <Link href="/JenisSampah">
                            <ArrowLeft className="size-4" />
                            <span>Kembali ke Daftar</span>
                        </Link>
                    </Button>
                </div>

                <JenisSampahForm
                    data={data}
                    errors={errors}
                    processing={processing}
                    submitLabel="Simpan Perubahan"
                    setData={setData}
                    onSubmit={handleSubmit}
                />
            </div>
        </AppLayout>
    );
}
