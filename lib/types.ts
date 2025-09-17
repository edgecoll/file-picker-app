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

export interface Knowledgebase {
  knowledge_base_id: string;
  connection_id: string;
  created_at: string;
  updated_at: string;
  connection_source_ids: string[];
  website_sources: string[];
  connection_provider_type: string;
  is_empty: boolean;
  total_size: number;
  name: string;
  description: string;
  indexing_params: {
    ocr: boolean;
    unstructured: boolean;
    embedding_params: {
      api: string | null;
      base_url: string | null;
      embedding_model: string;
      provider: string | null;
      batch_size: number;
      track_usage: boolean;
      timeout: number;
    };
    chunker_params: {
      chunk_size: number;
      chunk_overlap: number;
      chunker_type: string;
    };
  };
  cron_job_id: string | null;
  org_id: string;
  org_level_role: string | null;
  user_metadata_schema: string | null;
  dataloader_metadata_schema: string | null;
}

export interface FileDetails {
  knowledge_base_id: string;
  created_at: string;
  modified_at: string;
  indexed_at: string | null;
  inode_type: string;
  resource_id: string;
  inode_path: {
    path: string;
  };
  dataloader_metadata: {
    last_modified_at: string;
    last_modified_by: string;
    created_at: string;
    created_by: string;
    web_url: string;
    path: string;
  };
  user_metadata: Record<string, any>;
  inode_id: string | null;
  content_hash: string;
  content_mime: string;
  size: number;
  status: string;
}
