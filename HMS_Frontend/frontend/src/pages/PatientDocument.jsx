import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/api";
import { useParams } from "react-router-dom";

const PatientDocuments = () => {
  const { id: patientId } = useParams(); // Get patientId from URL
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ACCESSTOKEN = localStorage.getItem("accessToken"); // Django frontend auth token
  const PAPERLESS_TOKEN = "0ed097627519b03e87b239e1d06a3cbd8a086a61"
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        // 1️⃣ Get patient documents from Django backend
        const patientDocsResponse = await axiosInstance.get(
          `http://127.0.0.1:8000/api/patient-documents/${patientId}/`,
          {
            headers: { Authorization: `Bearer ${ACCESSTOKEN}` },
          }
        );

        const docs = patientDocsResponse.data; // [{id, file_name, paperless_id}, ...]

        // 2️⃣ For each document, fetch Paperless task to get document ID and filename
        const documentsWithUrl = await Promise.all(
          docs.map(async (doc) => {
            try {
              const taskResp = await axiosInstance.get(
                   `http://localhost:8001/api/tasks/?task_id=${doc.paperless_id.replace(/"/g, "")}`,
                 {
                    headers: { Authorization: `Token ${PAPERLESS_TOKEN}` },
                 }
              );

              const taskData = taskResp.data?.[0]; // Your API returns an array, not { results: [...] }
              const documentId = taskData?.related_document; // It’s a string, e.g. "19"
              const taskfileName = taskData?.task_file_name; 

             return {
                ...doc,
                taskfileName,
                downloadUrl: documentId
                  ? `http://localhost:8001/api/documents/${documentId}/download/`
                  : null,
                previewUrl: documentId
                  ? `http://localhost:8001/api/documents/${documentId}/preview/`
                  : null,
             };

            } catch (err) {
              console.error("Paperless fetch error for doc", doc.id, err);
              return { ...doc, downloadUrl: null, previewUrl: null, taskfileName: "" };
            }
          })
        );

        setDocuments(documentsWithUrl);
      } catch (err) {
        console.error(err);
        setError("Failed to load documents.");
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, [patientId, ACCESSTOKEN, PAPERLESS_TOKEN]);

  if (loading) return <p>Loading documents...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center">Patient Documents</h2>

      {documents.length === 0 ? (
        <p className="text-gray-500 text-center">No documents found.</p>
      ) : (
        <ul className="space-y-4">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="p-4 border rounded-lg bg-gray-50 flex justify-between items-center"
            >
              {/* Left: Filename */}
              <span className="font-medium truncate">{doc.taskfileName}</span>
              {/* Right: Preview/Download buttons */}
              <div className="flex gap-4">
                {doc.previewUrl ? (
                  <a
                    href={doc.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 hover:underline"
                  >
                    Preview
                  </a>
                ) : (
                  <span className="text-gray-400">No Preview</span>
                )}

                {doc.downloadUrl ? (
                  <a
                    href={doc.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Download
                  </a>
                ) : (
                  <span className="text-gray-400">No Download</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PatientDocuments;