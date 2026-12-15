import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Menu, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { RESTAURANT } from "@/data/restaurant";
import { useAuth } from "@/hooks/useAuth";

const NAV_LINKS = [
  { to: "/foglalas", label: "Foglalás" },
  { to: "/foglalasaim", label: "Foglalásaim" },
] as const;

const linkClass =
  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:bg-accent";

export function Navbar() {
  const { user, isReady, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    toast.success("Sikeresen kijelentkezett.");
    await navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="shrink-0 font-display text-2xl font-semibold tracking-[0.3em] text-primary">
          {RESTAURANT.name}
        </Link>

        <nav aria-label="Fő navigáció" className="ml-4 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden min-h-9 items-center gap-2 md:flex">
          {!isReady ? null : user ? (
            <>
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium" data-testid="nav-user">
                <UserRound className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="max-w-40 truncate">{user.name}</span>
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut aria-hidden />
                Kijelentkezés
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/bejelentkezes">Bejelentkezés</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/regisztracio">Regisztráció</Link>
              </Button>
            </>
          )}
        </div>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="ml-auto md:hidden" aria-label="Menü megnyitása">
              <Menu aria-hidden />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle className="text-left font-display tracking-[0.3em] text-primary">{RESTAURANT.name}</SheetTitle>
            </SheetHeader>
            <nav aria-label="Mobil navigáció" className="mt-4 flex flex-col gap-1 px-4">
              {NAV_LINKS.map((link) => (
                <Link key={link.to} to={link.to} className={linkClass} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
              <div className="mt-4 border-t border-border pt-4">
                {user ? (
                  <div className="flex flex-col gap-3">
                    <span className="flex items-center gap-2 px-3 text-sm font-medium">
                      <UserRound className="size-4 shrink-0 text-primary" aria-hidden />
                      <span className="truncate">{user.name}</span>
                    </span>
                    <Button variant="outline" onClick={handleLogout}>
                      <LogOut aria-hidden />
                      Kijelentkezés
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" asChild>
                      <Link to="/bejelentkezes" onClick={() => setMenuOpen(false)}>
                        Bejelentkezés
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link to="/regisztracio" onClick={() => setMenuOpen(false)}>
                        Regisztráció
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
