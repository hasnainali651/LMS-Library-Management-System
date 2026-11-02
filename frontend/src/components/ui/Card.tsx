import React from "react";
import { cn } from "@/lib/utils";
export { NeoCard } from "./Neo";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  body?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  inset?: boolean;
  highlighted?: boolean;
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  header,
  body,
  footer,
  children,
  className,
  size = "md",
  inset = false,
  highlighted = false,
  elevated = true,
  ...props
}) => {
  /* Three reliefs only, straight from the design system: inset, raised, flat. */
  const sizeClasses = inset
    ? {
        sm: "neo-inset-well-sm",
        md: "neo-inset-well",
        lg: "neo-inset-well p-8",
      }[size]
    : {
        sm: elevated
          ? "rounded-[var(--neo-r-sm)] [box-shadow:var(--neo-raised-sm)]"
          : "rounded-[var(--neo-r-sm)] [box-shadow:var(--neo-flat)]",
        md: elevated
          ? "rounded-[var(--neo-r-md)] [box-shadow:var(--neo-raised)]"
          : "rounded-[var(--neo-r-md)] [box-shadow:var(--neo-flat)]",
        lg: elevated
          ? "rounded-[var(--neo-r-lg)] [box-shadow:var(--neo-raised-lg)]"
          : "rounded-[var(--neo-r-lg)] [box-shadow:var(--neo-flat)]",
      }[size];

  return (
    <div
      className={cn(
        "bg-[var(--neo-bg)] text-[var(--ink-900)] transition-[transform,box-shadow] duration-200",
        sizeClasses,
        /* Highlight is a gold hairline, never a colour fill. */
        highlighted && "neo-card-highlight",
        className,
      )}
      {...props}
    >
      {header && <CardHeader>{header}</CardHeader>}
      {body ? <CardContent>{body}</CardContent> : children}
      {footer && <CardFooter>{footer}</CardFooter>}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn("flex flex-col space-y-1.5 p-5 md:p-6", className)}
    {...props}
  >
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...props
}) => (
  <h3
    className={cn(
      "font-serif text-[19px] font-semibold text-[var(--ink-900)]",
      className,
    )}
    {...props}
  >
    {children}
  </h3>
);

export const CardDescription: React.FC<
  React.HTMLAttributes<HTMLParagraphElement>
> = ({ className, children, ...props }) => (
  <p
    className={cn(
      "text-[13px] font-normal leading-relaxed text-[var(--ink-500)]",
      className,
    )}
    {...props}
  >
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn("p-5 md:p-6", className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn(
      "mt-auto flex items-center p-5 pt-0 md:p-6 md:pt-0",
      className,
    )}
    {...props}
  >
    {children}
  </div>
);
