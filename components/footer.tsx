"use client";

import { DriveAPI } from "@/lib/drive";
import { DriveFile } from "@/lib/types";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const Footer = ({
  selectedFiles,
  setSelectedFiles,
  maxFiles,
}: {
  selectedFiles: DriveFile[];
  setSelectedFiles: (files: DriveFile[]) => void;
  maxFiles: number;
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState<boolean>(false);

  const handleCreateKnowledgeBase = async () => {
    setIsCreating(true);
    const api = new DriveAPI();
    const result = await api.createKnowledgeBase(selectedFiles);
    if (result.success) {
      toast({
        title: "Knowledge base created",
        description:
          "Your knowledge base has been created successfully. You will be redirected shortly.",
      });
      setTimeout(() => {
        setIsCreating(false);
        const newKnowledgeBase = result.data;
        router.push(`/knowledge-bases/${newKnowledgeBase.knowledge_base_id}`);
      }, 3000);
    } else {
      setIsCreating(false);
      toast({
        title: "Error",
        description:
          "There was an error creating the knowledge base. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    selectedFiles.length > 0 && (
      <div className="flex flex-col sm:flex-row gap-y-3 items-center justify-between p-4 border-t bg-card">
        <div className="text-sm text-muted-foreground">
          {selectedFiles.length} of max {maxFiles} items selected
        </div>
        <div className="flex items-center space-x-2">
          <Button
            className="cursor-pointer"
            variant="outline"
            onClick={() => setSelectedFiles([])}
            disabled={isCreating}
          >
            Clear Selection
          </Button>
          <Button
            className="cursor-pointer"
            onClick={handleCreateKnowledgeBase}
          >
            {!isCreating ? (
              `Create ${selectedFiles.length} ${
                selectedFiles.length === 1 ? "Item" : "Items"
              } Knowledge Base`
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  role="status"
                  className="inline mr-2 w-4 h-4 text-gray-200 animate-spin dark:text-gray-600"
                  viewBox="0 0 100 101"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                    fill="currentColor"
                  ></path>
                  <path
                    d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                    fill="#008994"
                  ></path>
                </svg>
                Creating new knowledge base...
              </>
            )}
          </Button>
        </div>
      </div>
    )
  );
};
export default Footer;
