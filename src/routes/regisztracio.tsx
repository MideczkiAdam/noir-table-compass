import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AuthCard } from "@/components/layout/AuthCard";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { parseRedirectSearch } from "@/lib/redirect";
import { registerSchema, type RegisterFormValues } from "@/lib/validation";
import { ServiceError, getErrorMessage } from "@/services/errors";

export const Route = createFileRoute("/regisztracio")({
  validateSearch: parseRedirectSearch,
  head: () => ({
    meta: [
      { title: "Regisztráció – NOIR" },
      { name: "description", content: "Hozzon létre fiókot, és foglaljon asztalt online." },
      { property: "og:title", content: "Regisztráció – NOIR" },
      { property: "og:description", content: "Hozzon létre fiókot, és foglaljon asztalt online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const search = Route.useSearch();
  const router = useRouter();
  const { register, isReady, isAuthenticated } = useAuth();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (!isReady || !isAuthenticated) return;
    if (search.redirect) {
      router.history.replace(search.redirect);
    } else {
      void router.navigate({ to: "/foglalas", replace: true });
    }
  }, [isReady, isAuthenticated, search.redirect, router]);

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const user = await register({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      toast.success(`Sikeres regisztráció. Üdvözöljük, ${user.name}!`);
    } catch (error) {
      toast.error(getErrorMessage(error));
      if (error instanceof ServiceError && error.code === "EMAIL_TAKEN") {
        form.setError("email", { message: error.message });
      }
    }
  };

  const submitting = form.formState.isSubmitting;

  return (
    <AuthCard
      title="Regisztráció"
      description="Egy fiókkal bármikor foglalhat, és nyomon követheti foglalásait."
      footer={
        <>
          Már van fiókja?{" "}
          <Link
            to="/bejelentkezes"
            search={search}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Bejelentkezés
          </Link>
        </>
      }
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Név</FormLabel>
                <FormControl>
                  <Input autoComplete="name" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefonszám</FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="+36 30 123 4567"
                    className="h-11"
                    {...field}
                  />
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
                  <Input type="password" autoComplete="new-password" className="h-11" {...field} />
                </FormControl>
                <FormDescription>Legalább 8 karakter, betűvel és számmal.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Jelszó megerősítése</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {submitting ? "Fiók létrehozása…" : "Regisztráció"}
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
