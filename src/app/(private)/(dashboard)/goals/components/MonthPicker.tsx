"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { currentMonth, isValidMonth, shiftMonth } from "@/utils/goalFormat";

interface MonthPickerProps {
  value: string;
  onChange: (month: string) => void;
}

/** Seletor de mês (AAAA-MM) com atalhos para o anterior e o próximo */
export function MonthPicker({ value, onChange }: MonthPickerProps) {
  const isCurrent = value === currentMonth();

  return (
    <div className="flex items-center gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-9 w-9 cursor-pointer"
        aria-label="Mês anterior"
        onClick={() => onChange(shiftMonth(value, -1))}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Input
        type="month"
        aria-label="Mês"
        min="2000-01"
        max="2100-12"
        value={value}
        onChange={(e) => isValidMonth(e.target.value) && onChange(e.target.value)}
        className="h-9 w-44"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-9 w-9 cursor-pointer"
        aria-label="Próximo mês"
        onClick={() => onChange(shiftMonth(value, 1))}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
      {!isCurrent && (
        <Button
          type="button"
          variant="ghost"
          className="h-9 cursor-pointer text-xs"
          onClick={() => onChange(currentMonth())}
        >
          Mês atual
        </Button>
      )}
    </div>
  );
}
