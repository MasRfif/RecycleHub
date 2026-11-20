import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";
import { JenisSampahForm } from "../components/JenisSampah-form";
import type { JenisSampahFormData } from "../components/JenisSampah-form";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "JenisSampah Kota", href: "/JenisSampah" },
    { title: "Tambah JenisSampah", href: "/JenisSampah/create" },
];

export default function Create() {
    const { data, setData, post, processing, errors } =
        useForm<JenisSampahFormData>({
            nama_Jenis: "",
            kategori: "",
            deskripsi: "",
            harga_per_kg: "",
        });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post("/JenisSampah");
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah JenisSampah Kota" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Tambah JenisSampah Kota
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Daftarkan lokasi ruang terbuka hijau baru ke dalam
                            basis data ParkCare.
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
                    submitLabel="Simpan Data JenisSampah"
                    setData={setData}
                    onSubmit={handleSubmit}
                />
            </div>
        </AppLayout>
    );
}
