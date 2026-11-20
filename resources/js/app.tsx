import { createInertiaApp } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { StrictMode, type ComponentType, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../css/app.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import AuthLayout from "@/layouts/auth-layout";
import { initializeTheme } from "./hooks/use-appearance";

const appName = import.meta.env.VITE_APP_NAME || "ParkCare";

type PageModule = {
    default: ComponentType & {
        layout?:
            | ((page: ReactNode) => ReactNode)
            | { title: string; description: string };
    };
};

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: async (name) => {
        const pages = import.meta.glob<PageModule>([
            "./pages/**/*.tsx",
            "../../Modules/*/resources/js/pages/**/*.tsx",
        ]);

        const page = name.includes("::")
            ? await resolvePageComponent(
                  `../../Modules/${name.split("::")[0]}/resources/js/pages/${name.split("::")[1]}.tsx`,
                  pages,
              )
            : await resolvePageComponent(`./pages/${name}.tsx`, pages);

        if (
            name.startsWith("auth/") &&
            page.default.layout &&
            typeof page.default.layout === "object"
        ) {
            const { title, description } = page.default.layout;
            page.default.layout = (children: ReactNode) => (
                <AuthLayout title={title} description={description}>
                    {children}
                </AuthLayout>
            );
        }

        return page;
    },
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <StrictMode>
                <TooltipProvider delayDuration={0}>
                    <App {...props} />
                </TooltipProvider>
            </StrictMode>,
        );
    },
    progress: {
        color: "#29870D",
    },
});

initializeTheme();
