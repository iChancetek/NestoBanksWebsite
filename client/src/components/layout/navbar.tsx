import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Music } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { isAuthenticated, user } = useAuth();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/music", label: "Music" },
    { href: "/videos", label: "Videos" },
    { href: "/about", label: "About" },
    { href: "/photos", label: "Photos" },
  ];

  const isActive = (href: string) => {
    if (href === "/" && location === "/") return true;
    if (href !== "/" && location.startsWith(href)) return true;
    return false;
  };

  return (
    <nav className="fixed top-0 w-full bg-black/95 backdrop-blur-md z-50 border-b border-gold/20">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center">
              <Music className="text-black text-sm" />
            </div>
            <span className="font-poppins font-bold text-xl">Nesto Banks</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`hover:text-gold transition-colors duration-300 ${
                  isActive(item.href) ? "text-gold" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <Button
                    variant="ghost"
                    className="hidden md:block text-gold hover:text-gold-dark hover:bg-gold/10"
                  >
                    Dashboard
                  </Button>
                </Link>
                <Button
                  onClick={async () => {
                    try {
                      await fetch("/api/auth/logout", { method: "POST" });
                      window.location.reload();
                    } catch (error) {
                      console.error("Logout failed:", error);
                    }
                  }}
                  variant="outline"
                  className="hidden md:block border-gold text-gold hover:bg-gold hover:text-black"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="outline"
                    className="hidden md:block border-gold text-gold hover:bg-gold hover:text-black"
                  >
                    Login
                  </Button>
                </Link>
                <Link href="/login">
                  <Button className="bg-gradient-to-r from-gold to-gold-dark text-black hover:shadow-lg hover:shadow-gold/25 font-medium">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
            
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-gold">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-dark-gray border-gold/20">
                <div className="flex flex-col space-y-4 mt-8">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`block py-2 hover:text-gold transition-colors ${
                        isActive(item.href) ? "text-gold" : ""
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                  
                  {isAuthenticated ? (
                    <>
                      <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start text-gold">
                          Dashboard
                        </Button>
                      </Link>
                      <Button 
                        onClick={async () => {
                          try {
                            await fetch("/api/auth/logout", { method: "POST" });
                            setIsOpen(false);
                            window.location.reload();
                          } catch (error) {
                            console.error("Logout failed:", error);
                          }
                        }}
                        variant="outline" 
                        className="w-full border-gold text-gold"
                      >
                        Logout
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        <Button variant="outline" className="w-full border-gold text-gold">
                          Login
                        </Button>
                      </Link>
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        <Button className="w-full bg-gradient-to-r from-gold to-gold-dark text-black">
                          Sign Up
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
