"use client"

import * as React from "react"
import { IconMoon, IconSun } from "@tabler/icons-react"
import { useTheme } from "next-themes"

import {
  SidebarMenuButton,
} from "@/components/ui/sidebar"

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const handleToggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      handleToggleTheme()
    }
  }

  if (!mounted) {
    return (
      <SidebarMenuButton>
        <IconSun />
        <span>Theme</span>
      </SidebarMenuButton>
    )
  }

  return (
    <SidebarMenuButton
      onClick={handleToggleTheme}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      className="cursor-pointer"
    >
      {theme === "light" ? <IconMoon /> : <IconSun />}
      <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
    </SidebarMenuButton>
  )
}
