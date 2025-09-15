import { Knowledgebase, DriveFile, FileDetails } from "@/lib/types";
export class DriveAPI {
  private async makeRequest(url: string) {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Drive API error: ${response.statusText}`);
    }

    return response.json();
  }

  async listFiles(
    folderId = "root",
    query?: string,
    orderBy = "name"
  ): Promise<DriveFile[]> {
    const url = "/api/drive/list";

    const response = await this.makeRequest(url);
    return response.files || [];
  }

  async getFolders(parentId: string): Promise<DriveFile[]> {
    const url = `/api/drive/list/${parentId}`;
    const response = await this.makeRequest(url);
    return response.files || [];
  }

  async getFileInfo(
    fileId: string
  ): Promise<{ success: boolean; file: FileDetails }> {
    const url = `/api/drive/file/${fileId}`;
    return this.makeRequest(url);
  }

  async listKnowledgeBases(): Promise<{ success: boolean; message: string }> {
    const url = "/api/knowledge-bases";
    return this.makeRequest(url);
  }
  async getKnowledgeBaseFiles(
    knowledgebaseId: string,
    currentPath: string
  ): Promise<{ success: boolean; files: DriveFile[] }> {
    const url = `/api/knowledge-bases/${knowledgebaseId}?resource_path=${encodeURIComponent(
      currentPath
    )}`;
    return this.makeRequest(url);
  }

  async deleteKnowledgeBaseFile(
    knowledgebaseId: string,
    resourcePath: string
  ): Promise<{ success: boolean; files: DriveFile[] }> {
    const url = `/api/knowledge-bases/${knowledgebaseId}/delete?resource_path=${encodeURIComponent(
      resourcePath
    )}`;
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Error deleting file: ${response.statusText}`);
    }

    return response.json();
  }

  async createKnowledgeBase(
    selectedFiles: DriveFile[]
  ): Promise<{ success: boolean; data: Knowledgebase }> {
    const response = await fetch("/api/knowledge-bases/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        files: selectedFiles.map((file) => file.resource_id),
      }),
    });

    if (!response.ok) {
      throw new Error(`Error creating knowledge base: ${response.statusText}`);
    }

    return response.json();
  }
}
