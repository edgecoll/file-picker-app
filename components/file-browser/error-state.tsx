"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertCircleIcon, RefreshCwIcon, WifiOffIcon, ShieldXIcon } from "lucide-react"

interface ErrorStateProps {
  error: Error
  onRetry: () => void
  className?: string
}

export function ErrorState({ error, onRetry, className = "" }: ErrorStateProps) {
  const getErrorIcon = () => {
    const message = error.message.toLowerCase()
    if (message.includes("network") || message.includes("fetch")) {
      return <WifiOffIcon className="w-8 h-8 text-destructive" />
    }
    if (message.includes("401") || message.includes("403") || message.includes("unauthorized")) {
      return <ShieldXIcon className="w-8 h-8 text-destructive" />
    }
    return <AlertCircleIcon className="w-8 h-8 text-destructive" />
  }

  const getErrorTitle = () => {
    const message = error.message.toLowerCase()
    if (message.includes("network") || message.includes("fetch")) {
      return "Connection Error"
    }
    if (message.includes("401") || message.includes("403") || message.includes("unauthorized")) {
      return "Authentication Error"
    }
    return "Error Loading Files"
  }

  const getErrorDescription = () => {
    const message = error.message.toLowerCase()
    if (message.includes("network") || message.includes("fetch")) {
      return "Please check your internet connection and try again."
    }
    if (message.includes("401") || message.includes("403") || message.includes("unauthorized")) {
      return "Your session has expired. Please sign in again to access your files."
    }
    return error.message || "An unexpected error occurred while loading your files."
  }

  return (
    <Card className={`p-8 text-center ${className}`}>
      <div className="flex flex-col items-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
          {getErrorIcon()}
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">{getErrorTitle()}</h3>
          <p className="text-muted-foreground max-w-md">{getErrorDescription()}</p>
        </div>
        <Button onClick={onRetry} variant="outline">
          <RefreshCwIcon className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      </div>
    </Card>
  )
}
