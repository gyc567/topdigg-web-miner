import { NavLink } from "react-router-dom";
import type { NavLink as NavItem } from "@/config/site";
import { localizeText } from "@/lib/locale";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronDown } from "lucide-react";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-full px-1.5 py-1 text-sm transition-colors ${
    isActive
      ? "bg-brand/25 text-foreground"
      : "text-muted-foreground hover:text-foreground hover:bg-accent"
  }`;

export const HeaderContentNav = ({
  items,
  locale,
  className,
  label,
  onNavigate,
}: {
  items: NavItem[];
  locale: string;
  className?: string;
  label: string;
  onNavigate?: () => void;
}) => (
  <nav className={className} aria-label={label}>
    {items.map((item) => (
      <NavLink key={item.href} to={item.href} className={linkClass} onClick={onNavigate}>
        {localizeText(item.label, locale)}
      </NavLink>
    ))}
  </nav>
);

export const HeaderMoreMenu = ({
  items,
  locale,
  label,
}: {
  items: NavItem[];
  locale: string;
  label: string;
}) => (
  <Popover>
    <PopoverTrigger className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-sm text-foreground">
      {label}
      <ChevronDown className="h-3.5 w-3.5" />
    </PopoverTrigger>
    <PopoverContent align="end" className="w-56 p-2">
      <div className="flex flex-col gap-1">
        {items.map((item) =>
          item.external || item.href.startsWith("http") ? (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {localizeText(item.label, locale)}
            </a>
          ) : (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm ${
                  isActive
                    ? "bg-brand/25 text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`
              }
            >
              {localizeText(item.label, locale)}
            </NavLink>
          ),
        )}
      </div>
    </PopoverContent>
  </Popover>
);
