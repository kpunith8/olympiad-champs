"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import "./choice-select.css";

type Choice = { value: string; label: string; disabled?: boolean };

export function ChoiceSelect({
  id,
  name,
  label,
  placeholder,
  options,
  defaultValue,
  required = false,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: readonly Choice[];
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <Select.Root
      name={name}
      defaultValue={defaultValue || undefined}
      required={required}
    >
      <Select.Trigger
        id={id}
        className="choice-select-trigger"
        aria-label={label}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon className="choice-select-icon">
          <ChevronDown size={20} aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="choice-select-content"
          position="popper"
          sideOffset={6}
          collisionPadding={12}
        >
          <Select.ScrollUpButton className="choice-select-scroll">
            <ChevronUp size={18} aria-hidden="true" />
          </Select.ScrollUpButton>
          <Select.Viewport className="choice-select-viewport">
            {options.map((option) => (
              <Select.Item
                className="choice-select-item"
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator className="choice-select-check">
                  <Check size={18} aria-hidden="true" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="choice-select-scroll">
            <ChevronDown size={18} aria-hidden="true" />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
