"use client"

import * as React from "react"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background print:block print:h-auto print:overflow-visible print:bg-white">
      <div className="print:hidden h-full shrink-0">
        <Sidebar />
      </div>
      <div className="flex w-0 flex-1 flex-col overflow-hidden print:block print:w-full print:overflow-visible">
        <div className="print:hidden">
          <Header />
        </div>
        <main className="relative flex-1 overflow-y-auto focus:outline-none print:block print:overflow-visible">
          <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto h-full print:block print:p-0 print:m-0 print:max-w-none print:h-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
