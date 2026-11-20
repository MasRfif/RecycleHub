import { usePage } from "@inertiajs/react";

export type UserRole = "admin" | "nasabah";

export type AuthUser = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    role_label: string;
};

type SharedProps = {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        success?: string | null;
        error?: string | null;
    };
};

export function useSharedProps() {
    const { auth, flash } = usePage<SharedProps>().props;
    const user = auth.user;

    return {
        user,
        isAdmin: user?.role === "admin",
        isWarga: user?.role === "nasabah",
        flash,
    };
}
