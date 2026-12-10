import Link from "next/link";

export function LoginLink({ children, className }) {
  return (
    <Link className={className} href="/api/auth/login">
      {children}
    </Link>
  );
}

export function RegisterLink({ children, className }) {
  return (
    <Link className={className} href="/api/auth/register">
      {children}
    </Link>
  );
}

export function LogoutLink({ children, className }) {
  return (
    <Link className={className} href="/api/auth/logout" prefetch={false}>
      {children}
    </Link>
  );
}
