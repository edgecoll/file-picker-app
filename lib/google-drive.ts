export interface DriveFile {
  id: string
  name: string
  mimeType: string
  size?: string
  modifiedTime: string
  parents?: string[]
  webViewLink?: string
  iconLink?: string
  thumbnailLink?: string
}

export interface DriveFolder {
  id: string
  name: string
  parents?: string[]
}

export class GoogleDriveAPI {
  private accessToken: string

  constructor(accessToken: string) {
    this.accessToken = accessToken
  }

  private async makeRequest(url: string) {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error(`Google Drive API error: ${response.statusText}`)
    }

    return response.json()
  }

  async listFiles(folderId = "root", query?: string, orderBy = "name"): Promise<DriveFile[]> {
    let q = `'${folderId}' in parents and trashed=false`

    if (query) {
      q += ` and name contains '${query}'`
    }

    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&orderBy=${orderBy}&fields=files(id,name,mimeType,size,modifiedTime,parents,webViewLink,iconLink,thumbnailLink)`

    const response = await this.makeRequest(url)
    return response.files || []
  }

  async getFolders(parentId = "root"): Promise<DriveFolder[]> {
    const q = `'${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,parents)`

    const response = await this.makeRequest(url)
    return response.files || []
  }

  async getFileInfo(fileId: string): Promise<DriveFile> {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?fields=id,name,mimeType,size,modifiedTime,parents,webViewLink,iconLink,thumbnailLink`
    return this.makeRequest(url)
  }
}

// Mock data for development/demo purposes
export const mockDriveFiles: DriveFile[] = [
  {
    id: "1",
    name: "Documents",
    mimeType: "application/vnd.google-apps.folder",
    modifiedTime: "2024-01-15T10:30:00Z",
    parents: ["root"],
  },
  {
    id: "2",
    name: "Project Proposal.pdf",
    mimeType: "application/pdf",
    size: "2048576",
    modifiedTime: "2024-01-14T15:45:00Z",
    parents: ["root"],
    iconLink: "https://drive-thirdparty.googleusercontent.com/16/type/application/pdf",
  },
  {
    id: "3",
    name: "Presentation.pptx",
    mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    size: "5242880",
    modifiedTime: "2024-01-13T09:20:00Z",
    parents: ["root"],
    iconLink:
      "https://drive-thirdparty.googleusercontent.com/16/type/application/vnd.openxmlformats-officedocument.presentationml.presentation",
  },
  {
    id: "4",
    name: "Spreadsheet.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size: "1048576",
    modifiedTime: "2024-01-12T14:10:00Z",
    parents: ["root"],
    iconLink:
      "https://drive-thirdparty.googleusercontent.com/16/type/application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
  {
    id: "5",
    name: "Images",
    mimeType: "application/vnd.google-apps.folder",
    modifiedTime: "2024-01-11T11:00:00Z",
    parents: ["root"],
  },
]
