import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Allow only safe web, mailto, tel, or relative paths for KB-sourced links. */
export function safeHref(url?: string): string | undefined {
  if (!url) return undefined
  const trimmed = url.trim()
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("/")
  ) {
    return trimmed
  }
  return undefined
}
