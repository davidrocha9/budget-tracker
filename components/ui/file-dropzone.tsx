"use client"

import * as React from "react"
import { IconCloudUpload, IconFile } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

interface FileDropzoneProps extends React.HTMLAttributes<HTMLDivElement> {
  onFileSelect: (file: File) => void
  accept?: string
  maxSize?: number // in MB
  disabled?: boolean
}

export const FileDropzone = React.forwardRef<HTMLDivElement, FileDropzoneProps>(
  ({ className, onFileSelect, accept = ".csv,.xlsx,.json", maxSize = 10, disabled = false, ...props }, ref) => {
    const [isDragOver, setIsDragOver] = React.useState(false)
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
    const fileInputRef = React.useRef<HTMLInputElement>(null)

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault()
      if (!disabled) {
        setIsDragOver(true)
      }
    }

    const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
    }

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      
      if (disabled) return

      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0) {
        handleFileSelection(files[0])
      }
    }

    const handleFileSelection = (file: File) => {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        alert(`File size must be less than ${maxSize}MB`)
        return
      }

      // Check file type if accept is specified
      if (accept) {
        const acceptedTypes = accept.split(',').map(type => type.trim())
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
        
        if (!acceptedTypes.some(type => 
          type === fileExtension || 
          file.type.includes(type.replace('.', ''))
        )) {
          alert(`File type not supported. Please select: ${accept}`)
          return
        }
      }

      setSelectedFile(file)
      onFileSelect(file)
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        handleFileSelection(files[0])
      }
    }

    const handleClick = () => {
      if (!disabled && fileInputRef.current) {
        fileInputRef.current.click()
      }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
        e.preventDefault()
        handleClick()
      }
    }

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors cursor-pointer",
          {
            "border-primary bg-primary/5": isDragOver && !disabled,
            "border-muted-foreground/25 hover:border-muted-foreground/50": !isDragOver && !disabled,
            "border-muted-foreground/10 cursor-not-allowed opacity-50": disabled,
          },
          className
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
        role="button"
        aria-label="File upload area"
        {...props}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="sr-only"
          disabled={disabled}
        />
        
        <div className="flex flex-col items-center gap-2 text-center">
          {selectedFile ? (
            <>
              <IconFile className="h-8 w-8 text-primary" />
              <div className="space-y-1">
                <p className="text-sm font-medium">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </>
          ) : (
            <>
              <IconCloudUpload className={cn("h-8 w-8", {
                "text-primary": isDragOver && !disabled,
                "text-muted-foreground": !isDragOver || disabled
              })} />
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  {isDragOver ? "Drop your file here" : "Choose a file or drag & drop"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Supported formats: {accept} (max {maxSize}MB)
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }
)

FileDropzone.displayName = "FileDropzone"
