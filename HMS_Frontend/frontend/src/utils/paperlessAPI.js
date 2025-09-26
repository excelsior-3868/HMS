import axios from "axios";

const PAPERLESS_API_URL = "http://localhost:8001/api";
const PAPERLESS_TOKEN = "0ed097627519b03e87b239e1d06a3cbd8a086a61";

export async function fetchPaperlessDocs(docs) {
  if (!Array.isArray(docs)) return [];
  const documentsWithUrl = await Promise.all(
    docs.map(async (doc) => {
      try {
        const paperlessTaskId = doc.paperless_id.replace(/"/g, "");
        const taskResp = await axios.get(
          `${PAPERLESS_API_URL}/tasks/?task_id=${paperlessTaskId}`,
          {
            headers: {
              Authorization: `Token ${PAPERLESS_TOKEN}`,
            },
          }
        );
        const taskData = taskResp.data?.[0];
        const documentId = taskData?.related_document;
        const taskfileName = taskData?.task_file_name;
        return {
          ...doc,
          taskfileName,
          downloadUrl: documentId
            ? `${PAPERLESS_API_URL}/documents/${documentId}/download/`
            : null,
          previewUrl: documentId
            ? `${PAPERLESS_API_URL}/documents/${documentId}/preview/`
            : null,
        };
      } catch (err) {
        console.error("Paperless fetch error for doc", doc.id, err);
        return { ...doc, downloadUrl: null, previewUrl: null, taskfileName: "" };
      }
    })
  );
  return documentsWithUrl;
}