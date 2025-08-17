"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"
import { Package, Users, BarChart3 } from "lucide-react"

const navigation = [
  {
    name: "Cashier",
    href: "/cashier",
    icon: Package,
    description: "Create new orders"
  },
  {
    name: "Receiver", 
    href: "/receiver",
    icon: Users,
    description: "View incoming orders"
  },
  {
    name: "Analytics",
    href: "/analytics", 
    icon: BarChart3,
    description: "View statistics"
  }
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="border-b">
      <div className="flex h-16 items-center px-4 max-w-7xl mx-auto">
        <Link href="/" className="flex items-center space-x-2 mr-8">
          <Package className="h-6 w-6" />
          <span className="font-bold text-xl">Tiffin Orders</span>
        </Link>
        
        <div className="flex items-center space-x-6 flex-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center space-x-2 text-sm font-medium transition-colors hover:text-primary",
                pathname === item.href
                  ? "text-black dark:text-white"
                  : "text-muted-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.name}</span>
            </Link>
          ))}
        </div>

        <ThemeToggle />
      </div>
    </nav>
  )
}
