export const knowledgebaseData = {
  connection_id: "",
  connection_source_ids: [],
  name: `Test Knowledge Base - Edu new Date().toISOString()}`,
  description: "This is a test knowledge base",
  indexing_params: {
    orc: false,
    unstructured: true,
    embedding_params: {
      embedding_model: "text-embedding-ada-002",
      api_key: null,
    },
    chunker_params: {
      chunk_size: 1500,
      chunk_overlap: 500,
      chunker: "sentence",
    },
    org_level_role: "none",
    cron_job_id: null,
  },
};
