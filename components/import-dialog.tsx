"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FileDropzone } from "@/components/ui/file-dropzone"
import { Label } from "@/components/ui/label"
import { parseRevolutCsv, useFileParser } from "@/hooks/use-file-parser"
import { useDashboard } from "@/contexts/dashboard-context";

interface ImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const ImportDialog: React.FC<ImportDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [isUploading, setIsUploading] = React.useState(false)
  const { readAsText } = useFileParser()
  const { addTransactions } = useDashboard();

  const handleFileSelect = (file: File) => {
    setSelectedFile(file)
  }

  const handleSubmit = async () => {
    if (!selectedFile) {
      toast.error("Please add a CSV file")
      return
    }

    setIsUploading(true)

    try {
      // Read and parse file contents
      const { contentText } = await readAsText(selectedFile);
      const transactions = contentText ? parseRevolutCsv(contentText) : [];

      if (transactions.length === 0) {
        toast.error("No transactions found", {
          description: "The CSV file appears to be empty or invalid.",
        });
        return;
      }

      // Save transactions to local storage
      addTransactions(transactions);

      // Log for debugging
      console.log("[ImportDialog] Imported transactions:", transactions);

      toast.success(`Successfully imported ${transactions.length} transactions`, {
        description: `From ${selectedFile.name} - Saved to local storage`,
      });

      // Reset form and close dialog
      setSelectedFile(null);
      onOpenChange(false);
    } catch (error) {
      console.error("Import error:", error);
      toast.error("Import failed", {
        description: "Failed to parse or save transactions. Please check the file format.",
      });
    } finally {
      setIsUploading(false)
    }
  }

  const handleCancel = () => {
    setSelectedFile(null)
    onOpenChange(false)
  }

  const canSubmit = Boolean(selectedFile) && !isUploading

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import Transactions</DialogTitle>
          <DialogDescription>
            Select your financial provider and upload your transaction file to import your data.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-1">
            <Label>Financial Provider</Label>
            <p className="text-sm text-muted-foreground">Revolut</p>
          </div>

          <div className="space-y-2">
            <Label>Transaction File</Label>
            <FileDropzone
              onFileSelect={handleFileSelect}
              accept=".csv"
              maxSize={10}
              disabled={isUploading}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="min-w-20"
          >
            {isUploading ? "Importing..." : "Submit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
