import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const button2Variants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent bg-clip-padding font-sans antialiased text-sm font-medium whitespace-nowrap transform-gpu transition-all duration-200 ease-out outline-none select-none hover:scale-[0.98] active:scale-[0.95] active:duration-75 active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:transform-none disabled:shadow-none cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 will-change-transform backface-hidden",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-[#B83D0E]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[#B83D0E]",
        outline:
          "border-border bg-canvas text-foreground shadow-none hover:bg-[#E8E2D5] dark:hover:bg-[#1e1e1e] hover:shadow-xs",
        ghost:
          "text-foreground hover:bg-[#E8E2D5] dark:hover:bg-[#1e1e1e] hover:text-foreground",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-[#B83D0E]",
        link:
          "text-primary underline-offset-4 hover:underline hover:opacity-80",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button2({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof button2Variants>) {
  return (
    <ButtonPrimitive
      data-slot="button2"
      className={cn(button2Variants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button2, button2Variants, Button2 as Button, button2Variants as buttonVariants };
