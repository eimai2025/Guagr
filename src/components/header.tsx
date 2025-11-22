'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PredictaPicLogo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Wallet } from 'lucide-react';
import { useWallet } from '@/contexts/wallet-context';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';


const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/wallet', label: 'Wallet' },
  { href: '/admin', label: 'Admin' },
];

export default function Header() {
  const { balance } = useWallet();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-7xl items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <PredictaPicLogo className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline">PredictaPic</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'transition-colors hover:text-foreground/80',
                  pathname === link.href ? 'text-foreground' : 'text-foreground/60'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
              <Link href="/" className="mr-6 flex items-center space-x-2 px-6">
                <PredictaPicLogo className="h-6 w-6 text-primary" />
                <span className="font-bold font-headline">PredictaPic</span>
              </Link>
              <div className="my-4 h-[calc(100vh-8rem)] px-6">
                <div className="flex flex-col space-y-3">
                  {navLinks.map(link => (
                     <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          'transition-colors hover:text-foreground/80',
                          pathname === link.href ? 'text-foreground' : 'text-foreground/60'
                        )}
                      >
                        {link.label}
                      </Link>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-2">
          <Button variant="outline" asChild>
            <Link href="/wallet" className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              <span className="font-mono text-sm font-semibold">{formatCurrency(balance)}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
