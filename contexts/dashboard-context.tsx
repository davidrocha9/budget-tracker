"use client"

import * as React from "react"
import { useTransactions, type TransactionStats } from "@/hooks/use-transactions"
import { type Transaction } from "@/hooks/use-file-parser"

interface DashboardContextType {
  // Transactions data
  transactions: Transaction[]
  isLoading: boolean
  stats: TransactionStats
  
  // Transaction management
  addTransactions: (transactions: Transaction[]) => void
  replaceTransactions: (transactions: Transaction[]) => void
  clearTransactions: () => void
  deleteTransaction: (index: number) => void
  
  // Filtering and search
  filterTransactions: (filters: {
    status?: string
    type?: string
    dateFrom?: string
    dateTo?: string
    minAmount?: number
    maxAmount?: number
    search?: string
  }) => Transaction[]
  
  // UI state
  selectedTransactions: Set<number>
  setSelectedTransactions: React.Dispatch<React.SetStateAction<Set<number>>>
  
  // Filters state
  filters: {
    status: string
    type: string
    dateFrom: string
    dateTo: string
    search: string
  }
  setFilters: React.Dispatch<React.SetStateAction<{
    status: string
    type: string
    dateFrom: string
    dateTo: string
    search: string
  }>>
}

const DashboardContext = React.createContext<DashboardContextType | null>(null)

interface DashboardProviderProps {
  children: React.ReactNode
}

export const DashboardProvider: React.FC<DashboardProviderProps> = ({ children }) => {
  const transactionsHook = useTransactions()
  
  // UI state
  const [selectedTransactions, setSelectedTransactions] = React.useState<Set<number>>(new Set())
  const [filters, setFilters] = React.useState({
    status: "",
    type: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  })

  // Clear selections when transactions change
  React.useEffect(() => {
    setSelectedTransactions(new Set())
  }, [transactionsHook.transactions])

  const contextValue: DashboardContextType = {
    ...transactionsHook,
    selectedTransactions,
    setSelectedTransactions,
    filters,
    setFilters,
  }

  return (
    <DashboardContext.Provider value={contextValue}>
      {children}
    </DashboardContext.Provider>
  )
}

export const useDashboard = (): DashboardContextType => {
  const context = React.useContext(DashboardContext)
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider")
  }
  return context
}
