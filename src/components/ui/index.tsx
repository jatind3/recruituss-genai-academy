import Link from "next/link";
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "quiet" | "danger";
type Size = "sm" | "md" | "lg";
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { href?: string; variant?: Variant; size?: Size; children: ReactNode }
const variants: Record<Variant, string> = { primary: "ru-button-primary", secondary: "ru-button-secondary", quiet: "ru-button-quiet", danger: "ru-button-danger" };
export function Button({ href, variant = "primary", size = "md", className = "", children, ...props }: ButtonProps) {
  const classes = `ru-button ru-button-${size} ${variants[variant]} ${className}`.trim();
  return href ? <Link href={href} className={classes}>{children}</Link> : <button className={classes} {...props}>{children}</button>;
}
interface CardProps extends HTMLAttributes<HTMLDivElement> { children: ReactNode; padded?: boolean }
export function Card({ children, className = "", padded = true, ...props }: CardProps) {
  return <div className={`ru-card ${padded ? "ru-card-padded" : ""} ${className}`.trim()} {...props}>{children}</div>;
}
export function Badge({ children, tone = "neutral", className = "" }: { children: ReactNode; tone?: "neutral" | "brand" | "success" | "warning" | "danger"; className?: string }) {
  return <span className={`ru-badge ru-badge-${tone} ${className}`.trim()}>{children}</span>;
}
export function PageHeader({ eyebrow, title, description, actions, className = "" }: { eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return <header className={`ru-page-header ${className}`.trim()}><div className="ru-page-header-copy">{eyebrow && <div className="ru-eyebrow">{eyebrow}</div>}<h1 className="ru-page-title">{title}</h1>{description && <p className="ru-page-description">{description}</p>}</div>{actions && <div className="ru-page-actions">{actions}</div>}</header>;
}
export function StatCard({ label, value, detail, icon }: { label: ReactNode; value: ReactNode; detail?: ReactNode; icon?: ReactNode }) {
  return <Card className="ru-stat-card"><div className="ru-stat-top"><span className="ru-stat-label">{label}</span>{icon && <span className="ru-stat-icon" aria-hidden="true">{icon}</span>}</div><div className="ru-stat-value">{value}</div>{detail && <div className="ru-stat-detail">{detail}</div>}</Card>;
}

export function TextField({ id, label, hint, error, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: ReactNode; hint?: ReactNode; error?: ReactNode }) {
  return <div className="ru-field"><label htmlFor={id} className="ru-field-label">{label}</label><input id={id} className={`ru-input ${className}`.trim()} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...props} />{hint && !error && <p id={`${id}-hint`} className="ru-field-hint">{hint}</p>}{error && <p id={`${id}-error`} className="ru-field-error" role="alert">{error}</p>}</div>;
}

export function EmptyState({ title, description, action }: { title: ReactNode; description: ReactNode; action?: ReactNode }) {
  return <div className="ru-empty-state"><div className="ru-empty-mark" aria-hidden="true">✳</div><h2>{title}</h2><p>{description}</p>{action && <div className="ru-empty-action">{action}</div>}</div>;
}
