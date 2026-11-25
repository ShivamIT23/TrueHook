import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const headingVariants = cva(
  "font-sans antialiased text-foreground tracking-tight transition-colors duration-150",
  {
    variants: {
      size: {
        default: "text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight",
        "5xl": "text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none",
        "4xl": "text-3xl sm:text-4xl font-semibold tracking-tight leading-tight",
        "3xl": "text-2xl sm:text-3xl font-semibold tracking-tight leading-snug",
        "2xl": "text-xl sm:text-2xl font-semibold tracking-tight leading-snug",
        xl: "text-lg sm:text-xl font-semibold tracking-tight leading-snug",
        lg: "text-base sm:text-lg font-semibold tracking-tight leading-snug",
        md: "text-sm sm:text-base font-semibold tracking-tight leading-normal",
        sm: "text-xs sm:text-sm font-semibold tracking-tight leading-normal",
      },
      variant: {
        default: "text-foreground",
        muted: "text-muted-foreground",
        primary: "text-primary",
        destructive: "text-destructive",
        brass: "text-brass",
      },
      weight: {
        default: "",
        bold: "font-bold",
        semibold: "font-semibold",
        medium: "font-medium",
        normal: "font-normal",
        extrabold: "font-extrabold",
      },
      tracking: {
        default: "",
        tight: "tracking-tight",
        tighter: "tracking-tighter",
        normal: "tracking-normal",
        wide: "tracking-wide",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
      weight: "default",
      tracking: "default",
    },
  },
);

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
  VariantProps<typeof headingVariants> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span" | "div";
}

function Heading({
  className,
  as: Component = "h1",
  size,
  variant,
  weight,
  tracking,
  ...props
}: HeadingProps) {
  return (
    <Component
      data-slot="heading"
      className={cn(headingVariants({ size, variant, weight, tracking }), className)}
      {...props}
    />
  );
}

const subHeadingVariants = cva(
  "font-sans antialiased text-muted-foreground transition-colors duration-150 font-semibold",
  {
    variants: {
      size: {
        default: "text-base sm:text-lg font-semibold tracking-tight leading-snug",
        xl: "text-lg sm:text-xl font-semibold tracking-tight leading-snug",
        lg: "text-base sm:text-lg font-semibold tracking-tight leading-snug",
        md: "text-sm sm:text-base font-medium tracking-tight leading-normal",
        sm: "text-sm font-semibold tracking-tight leading-normal",
        xs: "text-xs font-semibold uppercase tracking-wider font-mono",
      },
      variant: {
        default: "text-muted-foreground",
        foreground: "text-foreground",
        primary: "text-primary",
        destructive: "text-destructive",
        brass: "text-brass",
      },
      weight: {
        default: "",
        semibold: "font-semibold",
        medium: "font-medium",
        normal: "font-normal",
        bold: "font-bold",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
      weight: "default",
    },
  },
);

export interface SubHeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
  VariantProps<typeof subHeadingVariants> {
  as?: "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
}

function SubHeading({
  className,
  as: Component = "h2",
  size,
  variant,
  weight,
  ...props
}: SubHeadingProps) {
  return (
    <Component
      data-slot="sub-heading"
      className={cn(subHeadingVariants({ size, variant, weight }), className)}
      {...props}
    />
  );
}

const subParaVariants = cva(
  "font-sans antialiased text-muted-foreground leading-relaxed transition-colors duration-150",
  {
    variants: {
      size: {
        default: "text-sm sm:text-base leading-relaxed",
        base: "text-sm sm:text-base leading-relaxed",
        sm: "text-sm leading-normal",
        lg: "text-base sm:text-lg leading-relaxed",
        xs: "text-xs leading-normal",
      },
      variant: {
        default: "text-muted-foreground",
        foreground: "text-foreground",
        dim: "text-muted-foreground/80",
        primary: "text-primary",
        destructive: "text-destructive",
        brass: "text-brass",
      },
      weight: {
        default: "",
        normal: "font-normal",
        medium: "font-medium",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
      weight: "default",
    },
  },
);

export interface SubParaProps
  extends React.HTMLAttributes<HTMLParagraphElement>,
  VariantProps<typeof subParaVariants> {
  as?: "p" | "span" | "div";
}

function SubPara({
  className,
  as: Component = "p",
  size,
  variant,
  weight,
  ...props
}: SubParaProps) {
  return (
    <Component
      data-slot="sub-para"
      className={cn(subParaVariants({ size, variant, weight }), className)}
      {...props}
    />
  );
}

export {
  Heading,
  headingVariants,
  SubHeading,
  subHeadingVariants,
  SubPara,
  SubPara as SubParagraph,
  subParaVariants,
};
