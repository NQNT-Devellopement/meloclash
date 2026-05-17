import Link from "next/link";

type NavItemProps = {
  href: string;
  label: string;
  active?: boolean;
  mobile?: boolean;
  onClick?: () => void;
};

export function NavItem({ href, label, active = false, mobile = false, onClick }: NavItemProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={["liquid-nav-item", mobile ? "liquid-nav-item-mobile" : ""].filter(Boolean).join(" ")}
      data-active={active}
      href={href}
      onClick={onClick}
    >
      <span>{label}</span>
    </Link>
  );
}

