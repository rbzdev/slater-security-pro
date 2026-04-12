"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const Slider = React.forwardRef<
  HTMLInputElement,
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value'> & { 
    value?: number[], 
    onValueChange?: (value: number[]) => void 
  }
>(({ className, value, max, step, onValueChange, ...props }, ref) => {
  return (
    <input
      type="range"
      ref={ref}
      min={0}
      max={max as number}
      step={step as number}
      value={value ? value[0] : 0}
      onChange={(e) => onValueChange?.([parseFloat(e.target.value)])}
      className={cn(
        "h-1.5 w-full appearance-none rounded-full bg-slate-200 dark:bg-slate-800 accent-primary cursor-pointer",
        className
      )}
      {...props}
    />
  )
})
Slider.displayName = "Slider"

export { Slider }
