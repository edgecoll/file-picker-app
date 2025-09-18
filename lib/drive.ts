import { Knowledgebase, DriveFile, FileDetails } from "@/lib/types";
export class DriveAPI {
  private async makeRequest(url: string, forceCache = false) {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": forceCache ? "no-cache" : "max-age=60",
      },
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Drive API error: ${response.statusText}`);
    }

    return response.json();
  }

  async listFiles(forceCache = false): Promise<DriveFile[]> {
    const url = "/api/drive/list";

    const response = await this.makeRequest(url, forceCache);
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

  async addFilesToKnowledgeBase(
    knowledgebaseId: string,
    resources: DriveFile[]
  ): Promise<{
    success: boolean;
    files: DriveFile[];
  }> {
    const form = new FormData();
    const fileContent = new Blob(["test file content"], {
      type: resources[0].content_mime,
    });
    const fileName =
      resources[0].inode_path.path.split("/").pop() || "file.txt";
    form.append("file", fileContent, fileName);
    form.append("file_name", fileName);
    form.append("resource_type", "file");
    form.append("resource_path", resources[0].inode_path.path);

    const url = `/api/knowledge-bases/${knowledgebaseId}/create`;
    const response = await fetch(url, {
      method: "POST",
      body: form,
    });

    if (!response.ok) {
      throw new Error(`Error adding files: ${response.statusText}`);
    }

    return response.json();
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
