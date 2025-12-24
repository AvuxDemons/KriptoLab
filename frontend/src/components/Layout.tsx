import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Image,
  EyeOff,
  Search,
  BarChart3,
  Menu,
  Home,
  KeyRound,
  Lock,
  Hash,
  ChevronDown,
  ChevronRight,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/utils/cn";
import ParticlesBackground from "@/components/ParticlesBackground";

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: NavItem[];
  status?: "available" | "coming-soon";
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState<string[]>(["steganography"]);

  const navigation: NavItem[] = [
    { name: "Home", path: "/", icon: Home },
    {
      name: "Steganografi",
      path: "/steganography",
      icon: Image,
      children: [
        { name: "Overview", path: "/steganography", icon: Image },
        { name: "Sembunyikan", path: "/steganography/hide", icon: EyeOff },
        { name: "Ekstrak", path: "/steganography/extract", icon: Search },
        { name: "Analisis PSNR", path: "/steganography/psnr", icon: BarChart3 },
      ],
    },
    {
      name: "Digital Signature",
      path: "/digital-signature",
      icon: KeyRound,
      children: [
        { name: "Overview", path: "/digital-signature", icon: KeyRound },
        { name: "Generate Keys", path: "/digital-signature/generate", icon: KeyRound },
        { name: "Sign", path: "/digital-signature/sign", icon: EyeOff },
        { name: "Verify", path: "/digital-signature/verify", icon: Search },
      ],
    },
    {
      name: "Enkripsi",
      path: "/encryption",
      icon: Lock,
      status: "coming-soon",
    },
    {
      name: "Hashing",
      path: "/hashing",
      icon: Hash,
      status: "coming-soon",
    },
  ];

  const toggleMenu = (menuName: string) => {
    setExpandedMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((m) => m !== menuName)
        : [...prev, menuName]
    );
  };

  const isActiveRoute = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const renderNavItem = (item: NavItem) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedMenus.includes(item.name.toLowerCase());
    const isActive = isActiveRoute(item.path);
    const isComingSoon = item.status === "coming-soon";

    return (
      <li key={item.path}>
        {hasChildren ? (
          <div>
            <button
              onClick={() => toggleMenu(item.name.toLowerCase())}
              className={cn(
                "flex items-center justify-between w-full px-3 py-2 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </div>
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
            {isExpanded && (
              <ul className="ml-4 mt-1 space-y-1 border-l border-border/50 pl-3">
                {item.children?.map((child) => {
                  const isChildActive = location.pathname === child.path;
                  return (
                    <li key={child.path}>
                      <Link
                        to={child.path}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm",
                          isChildActive
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        )}
                      >
                        <child.icon className="w-4 h-4" />
                        <span>{child.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : isComingSoon ? (
          <div
            className="flex items-center justify-between px-3 py-2 rounded-lg text-muted-foreground/50 cursor-not-allowed"
          >
            <div className="flex items-center gap-3">
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted">Segera</span>
          </div>
        ) : (
          <Link
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200",
              isActive
                ? "bg-primary/10 text-primary border border-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
          </Link>
        )}
      </li>
    );
  };

  return (
    <div className="max-h-screen flex font-sans antialiased">
      <ParticlesBackground color="#64748b" particleCount={100} />
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-card border-r border-border/40">
        {/* Logo */}
        <div className="p-6 border-b border-border/40">
          <Link to="/" className="flex flex-col items-center space-x-3 group">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-6 h-6 text-primary" />
              <h1 className="font-bold text-xl tracking-tight">KriptoLab</h1>
            </div>
            <p className="text-xs text-muted-foreground">Platform Kriptografi</p>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-1">
            {navigation.map((item) => renderNavItem(item))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border/40">
          <p className="text-xs text-muted-foreground text-center">
            © 2025 Made With 💖 Davin Tistama
          </p>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col">
        {/* Mobile header */}
        <header className="lg:hidden border-b border-border/40 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <div className="flex justify-between items-center p-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <span className="font-bold text-lg">KriptoLab</span>
            </Link>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-border/40">
                    <h2 className="font-bold text-lg">Navigation</h2>
                  </div>
                  <nav className="flex-1 p-4 overflow-y-auto">
                    <ul className="space-y-1">
                      {navigation.map((item) => renderNavItem(item))}
                    </ul>
                  </nav>
                  <div className="p-4 border-t border-border/40">
                    <p className="text-xs text-muted-foreground text-center">
                      © 2025 Made With 💖 Davin Tistama
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 relative overflow-auto min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
