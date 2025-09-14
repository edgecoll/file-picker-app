export interface DriveFile {
  knowledge_base_id: string;
  created_at: string;
  modified_at: string;
  indexed_at: string | null;
  inode_type: string;
  resource_id: string;
  inode_path: { path: string };
  dataloader_metadata: {
    last_modified_at?: string;
    last_modified_by?: string;
    created_at?: string;
    created_by?: string;
    web_url?: string;
    path?: string;
  };
  user_metadata: {};
  inode_id: string | null;
  content_hash?: string;
  content_mime?: string;
  size?: number;
  status?: string;
}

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

  async getFileInfo(fileId: string): Promise<DriveFile> {
    console.log("CALLING GET FILE INFO WITH ID:", fileId);
    const url = `/api/drive/file/${fileId}`;
    return this.makeRequest(url);
  }
}
