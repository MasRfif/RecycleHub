import { Head, Link, useForm } from "@inertiajs/react";
import { Mail, ShieldCheck, UserCircle2 } from "lucide-react";
import type { FormEvent } from "react";
import { FlashMessage } from "@/components/alert-message";
import InputError from "@/components/input-error";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSharedProps } from "@/hooks/use-shared-props";
import AppLayout from "@/layouts/app-layout";
import type { BreadcrumbItem } from "@/types";

type ProfileProps = {
    mustVerifyEmail?: boolean;
    status?: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Profil Pengguna", href: "/settings/profile" },
];

export default function Profile({ mustVerifyEmail, status }: ProfileProps) {
    const { user, isAdmin } = useSharedProps();

    const { data, setData, patch, processing, errors, recentlySuccessful } =
        useForm({
            name: user?.name ?? "",
            email: user?.email ?? "",
        });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        patch("/settings/profile", {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profil Pengguna" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Profil Pengguna
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Informasi akun aktif dan hak akses Anda pada sistem
                        ParkCare.
                    </p>
                </div>

                <FlashMessage />

                {/* Ringkasan Identitas Pengguna Aktif (Soal 6: Nama, Email, Role) */}
                <section className="max-w-2xl rounded-xl border bg-card p-6">
                    <h2 className="text-base font-semibold text-foreground">
                        Informasi Akun Aktif
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <div className="rounded-lg border bg-background p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                <UserCircle2 className="size-4 text-primary" />
                                <span>Nama Lengkap</span>
                            </div>
                            <p className="mt-2 font-medium text-foreground">
                                {user?.name ?? "-"}
                            </p>
                        </div>

                        <div className="rounded-lg border bg-background p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                <Mail className="size-4 text-primary" />
                                <span>Alamat Email</span>
                            </div>
                            <p className="mt-2 break-all font-medium text-foreground">
                                {user?.email ?? "-"}
                            </p>
                        </div>

                        <div className="rounded-lg border bg-background p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                <ShieldCheck className="size-4 text-primary" />
                                <span>Peran (Role)</span>
                            </div>
                            <div className="mt-2">
                                <Badge
                                    variant={isAdmin ? "default" : "secondary"}
                                >
                                    {user?.role_label ??
                                        (isAdmin ? "Admin" : "Warga")}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Form Pembaruan Nama & Email */}
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="max-w-2xl space-y-5 rounded-xl border bg-card p-6"
                >
                    <div>
                        <h2 className="text-base font-semibold text-foreground">
                            Perbarui Data Profil
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Ubah nama tampilan atau alamat email yang terhubung
                            dengan akun Anda.
                        </p>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="name">Nama</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(event) =>
                                setData("name", event.target.value)
                            }
                            required
                            autoComplete="name"
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(event) =>
                                setData("email", event.target.value)
                            }
                            required
                            autoComplete="username"
                        />
                        <InputError message={errors.email} />
                    </div>

                    {mustVerifyEmail && status === "verification-link-sent" && (
                        <p className="text-sm font-medium text-primary">
                            Tautan verifikasi baru telah dikirim ke alamat email
                            Anda.
                        </p>
                    )}

                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={processing}>
                            {processing ? "Menyimpan..." : "Simpan Perubahan"}
                        </Button>
                        {recentlySuccessful && (
                            <span className="text-xs font-medium text-primary">
                                Profil tersimpan.
                            </span>
                        )}
                        <Button
                            asChild
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="ml-auto"
                        >
                            <Link href="/dashboard">Kembali ke Dashboard</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
