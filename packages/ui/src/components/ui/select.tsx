"use client";

import * as React from "react";
import ReactSelect, {
  components,
  type GroupBase,
  type OptionProps,
  type Props as ReactSelectProps,
} from "react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export interface SelectOption {
  label: string;
  value: string;
  description?: string;
  [key: string]: any;
}

export interface CustomSelectProps<
  Option extends SelectOption = SelectOption,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
> extends ReactSelectProps<Option, IsMulti, Group> {
  size?: "sm" | "default";
  className?: string;
}

const CustomOption = <
  Option extends SelectOption,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>(
  props: OptionProps<Option, IsMulti, Group>,
) => {
  return (
    <components.Option {...props}>
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          {props.children}
          {props.data.description && !props.selectProps.formatOptionLabel && (
            <div className="mt-0.5 text-[11px] text-muted-foreground truncate leading-tight">
              {props.data.description}
            </div>
          )}
        </div>
        {props.isSelected && (
          <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
        )}
      </div>
    </components.Option>
  );
};

const CustomDropdownIndicator = (props: any) => {
  const isOpen = Boolean(props.selectProps?.menuIsOpen);

  return (
    <components.DropdownIndicator {...props}>
      <ChevronDown
        className={cn(
          "h-4 w-4 text-muted-foreground transition-transform duration-150 ease-in-out",
          isOpen && "rotate-180 text-foreground",
        )}
      />
    </components.DropdownIndicator>
  );
};

export function Select<
  Option extends SelectOption = SelectOption,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>({
  size = "default",
  className,
  styles: customStyles,
  components: customComponents,
  ...props
}: CustomSelectProps<Option, IsMulti, Group>) {
  const isSm = size === "sm";

  return (
    <ReactSelect<Option, IsMulti, Group>
      className={cn("text-xs", className)}
      components={{
        Option: CustomOption,
        DropdownIndicator: CustomDropdownIndicator,
        ...customComponents,
      }}
      styles={{
        control: (base, state) => ({
          ...base,
          minHeight: isSm ? "32px" : "38px",
          height: isSm ? "32px" : "auto",
          backgroundColor: "var(--canvas, #F3EEE3)",
          borderColor: state.isFocused
            ? "var(--ring, #D9541E)"
            : "var(--border, rgba(1, 4, 18, 0.15))",
          borderRadius: 0,
          boxShadow: state.isFocused
            ? "0 0 0 1px var(--ring, #D9541E)"
            : "none",
          paddingLeft: isSm ? "2px" : "4px",
          paddingRight: isSm ? "2px" : "4px",
          fontSize: "0.8125rem",
          cursor: "default",
          transition: "border-color 150ms ease, box-shadow 150ms ease",
          "&:hover": {
            borderColor: state.isFocused
              ? "var(--ring, #D9541E)"
              : "var(--foreground, #010412)",
          },
        }),
        valueContainer: (base) => ({
          ...base,
          padding: isSm ? "0 4px" : "2px 8px",
        }),
        input: (base) => ({
          ...base,
          margin: 0,
          padding: 0,
          color: "var(--foreground, #010412)",
          fontSize: "0.8125rem",
        }),
        singleValue: (base) => ({
          ...base,
          color: "var(--foreground, #010412)",
          fontWeight: 500,
          fontSize: "0.8125rem",
        }),
        placeholder: (base) => ({
          ...base,
          color: "var(--muted-foreground, rgba(1, 4, 18, 0.65))",
          fontSize: "0.8125rem",
        }),
        indicatorSeparator: (base) => ({
          ...base,
          backgroundColor: "var(--border, rgba(1, 4, 18, 0.15))",
          marginTop: isSm ? "6px" : "8px",
          marginBottom: isSm ? "6px" : "8px",
        }),
        menu: (base) => ({
          ...base,
          backgroundColor: "var(--popover, #F3EEE3)",
          border: "1px solid var(--border, rgba(1, 4, 18, 0.15))",
          borderRadius: 0,
          boxShadow:
            "0 4px 11px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.05)",
          overflow: "hidden",
          zIndex: 50,
          marginTop: "2px",
          marginBottom: "2px",
          padding: 0,
        }),
        menuList: (base) => ({
          ...base,
          padding: 0,
          maxHeight: "240px",
          scrollbarWidth: "thin",
          scrollbarColor: "var(--border, rgba(1, 4, 18, 0.15)) transparent",
          "&::-webkit-scrollbar": {
            width: "5px",
          },
          "&::-webkit-scrollbar-track": {
            background: "transparent",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "var(--border, rgba(1, 4, 18, 0.15))",
            borderRadius: 0,
          },
          "&::-webkit-scrollbar-thumb:hover": {
            background: "var(--muted-foreground, rgba(1, 4, 18, 0.65))",
          },
        }),
        option: (base, state) => ({
          ...base,
          backgroundColor: state.isSelected
            ? "var(--secondary2, #E8E2D5)"
            : state.isFocused
              ? "var(--secondary2, #E8E2D5)"
              : "transparent",
          color: "var(--foreground, #010412)",
          borderRadius: 0,
          padding: "8px 12px",
          marginBottom: 0,
          cursor: "pointer",
          "&:active": {
            backgroundColor: "var(--secondary2, #E8E2D5)",
          },
        }),
        multiValue: (base) => ({
          ...base,
          backgroundColor: "var(--secondary2, #E8E2D5)",
          border: "1px solid var(--border, rgba(1, 4, 18, 0.15))",
          borderRadius: 0,
        }),
        multiValueLabel: (base) => ({
          ...base,
          color: "var(--foreground, #010412)",
          fontSize: "0.75rem",
          fontWeight: 500,
          padding: "2px 6px",
        }),
        multiValueRemove: (base) => ({
          ...base,
          color: "var(--muted-foreground, rgba(1, 4, 18, 0.65))",
          borderRadius: 0,
          "&:hover": {
            backgroundColor: "rgba(1, 4, 18, 0.1)",
            color: "var(--foreground, #010412)",
          },
        }),
        clearIndicator: (base) => ({
          ...base,
          padding: "2px 4px",
          color: "var(--muted-foreground, rgba(1, 4, 18, 0.65))",
          cursor: "pointer",
          "&:hover": {
            color: "var(--foreground, #010412)",
          },
        }),
        dropdownIndicator: (base) => ({
          ...base,
          padding: isSm ? "2px 6px" : "4px 8px",
          cursor: "pointer",
        }),
        ...customStyles,
      }}
      {...props}
    />
  );
}

export { components };
export type { SingleValue, MultiValue, ActionMeta, GroupBase } from "react-select";
export default Select;
