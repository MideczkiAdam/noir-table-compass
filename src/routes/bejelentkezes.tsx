import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AuthCard } from "@/components/layout/AuthCard";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { parseRedirectSearch } from "@/lib/redirect";
import { loginSchema, type LoginFormValues } from "@/lib/validation";
import { getErrorMessage } from "@/services/errors";
import { DEMO_USER } from "@/services/mock/mockDb";

export const Route = createFileRoute("/bejelentkezes")({
  validateSearch: parseRedirectSearch,
  head: () => ({
    meta: [
      { title: "Bejelentkezés – NOIR" },
      { name: "description", content: "Jelentkezzen be az asztalfoglaláshoz." },
      { property: "og:title", content: "Bejelentkezés – NOIR" },
      { property: "og:description", content: "Jelentkezzen be az asztalfoglaláshoz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const router = useRouter();
  const { login, isReady, isAuthenticated } = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // One place decides where a signed-in guest goes: back to the page they wanted, or to booking.
  useEffect(() => {
    if (!isReady || !isAuthenticated) return;
    if (search.redirect) {
      router.history.replace(search.redirect);
    } else {
      void router.navigate({ to: "/foglalas", replace: true });
    }
  }, [isReady, isAuthenticated, search.redirect, router]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const user = await login(values);
      toast.success(`Üdvözöljük, ${user.name}!`);
    } catch (error) {
      toast.error(getErrorMessage(error));
      form.setError("password", { message: getErrorMessage(error) });
    }
  };

  const submitting = form.formState.isSubmitting;

  return (
    <AuthCard
      title="Bejelentkezés"
      description={
        search.redirect
          ? "A foglaláshoz kérjük, jelentkezzen be. Utána oda visszük vissza, ahová indult."
          : "Jelentkezzen be a foglaláshoz és foglalásai kezeléséhez."
      }
      footer={
        <>
          Még nincs fiókja?{" "}
          <Link
            to="/regisztracio"
            search={search}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Regisztráció
          </Link>
        </>
      }
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail-cím</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" inputMode="email" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Jelszó</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="current-password" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {submitting ? "Bejelentkezés…" : "Bejelentkezés"}
          </Button>
        </form>
      </Form>

      <div className="mt-6 rounded-lg border border-dashed border-border p-4 text-sm">
        <p className="font-medium">Próbafiók a kipróbáláshoz</p>
        <p className="mt-1 text-muted-foreground">
          {DEMO_USER.email} · {DEMO_USER.password}
        </p>
        <Button
          type="button"
          variant="link"
          className="mt-1 h-auto p-0"
          onClick={() => {
            form.setValue("email", DEMO_USER.email, { shouldValidate: true });
            form.setValue("password", DEMO_USER.password, { shouldValidate: true });
          }}
        >
          Próbafiók adatainak kitöltése
        </Button>
      </div>
    </AuthCard>
  );
}
