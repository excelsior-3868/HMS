import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/api";
import { Eye, Download } from "lucide-react";
import { fetchPaperlessDocs } from "../utils/paperlessAPI";

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [patientDocs, setPatientDocs] = useState({});
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [error, setError] = useState("");
  const [expandedRows, setExpandedRows] = useState({}); // Track which rows are expanded

  const token = localStorage.getItem("accessToken");

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await axiosInstance.get("/patients/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPatients(response.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load patients.");
      } finally {
        setLoadingPatients(false);
      }
    };

    fetchPatients();
  }, [token]);

  // Fetch docs for a patient when their row is expanded
  const fetchPatientDocs = async (patientId) => {
    if (patientDocs[patientId]) return; // Already fetched

    try {
      const docsResp = await axiosInstance.get(
        `http://127.0.0.1:8000/api/patient-documents/${patientId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const fullDocs = await fetchPaperlessDocs(docsResp.data);
      setPatientDocs((prev) => ({ ...prev, [patientId]: fullDocs }));
    } catch (err) {
      console.error(err);
      setPatientDocs((prev) => ({ ...prev, [patientId]: [] }));
    }
  };

  const toggleRow = (patientId) => {
    setExpandedRows((prev) => {
      const isExpanded = !!prev[patientId];
      if (!isExpanded) fetchPatientDocs(patientId); // fetch docs on expand
      return { ...prev, [patientId]: !isExpanded };
    });
  };

  if (loadingPatients)
    return <p className="text-gray-500 text-center mt-10">Loading patients...</p>;
  if (error)
    return <p className="text-red-500 text-center mt-10">{error}</p>;

  return (
    <div className="w-full p-4 sm:p-6 bg-white shadow-md rounded-lg mt-0">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Patients List
      </h2>

      {patients.length === 0 ? (
        <p className="text-gray-500 text-center">No patients found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-slate-900">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">First Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Last Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">DOB</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Documents</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {patients.map((patient) => (
                <React.Fragment key={patient.id}>
                  <tr
                    className="hover:bg-gray-200 transition-colors cursor-pointer"
                    onClick={() => toggleRow(patient.id)}
                  >
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">{patient.first_name}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-900">{patient.last_name}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">{patient.date_of_birth}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">{patient.phone || <span className="text-gray-400 italic">N/A</span>}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">{patient.email || <span className="text-gray-400 italic">N/A</span>}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700 text-xs">
                      {expandedRows[patient.id] ? "Hide Docs ▲" : "Show Docs ▼"}
                    </td>
                  </tr>
                  {expandedRows[patient.id] && (
                    <tr>
                      <td colSpan={6} className="px-4 py-3 bg-gray-50">
                        {patientDocs[patient.id] ? (
                          patientDocs[patient.id].length > 0 ? (
                            <ul className="space-y-1">
                              {patientDocs[patient.id].map((doc, i) => (
                                <li key={doc.downloadUrl || doc.previewUrl || i} className="flex gap-2 items-center">
                                  {doc.previewUrl ? (
                                    <a href={doc.previewUrl} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">
                                      <Eye className="w-5 h-5 text-gray-600" />
                                    </a>
                                  ) : <span className="text-gray-400 text-xs">No Preview</span>}
                                  {doc.downloadUrl ? (
                                    <a href={doc.downloadUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                      <Download className="w-5 h-5 text-gray-600" />
                                    </a>
                                  ) : <span className="text-gray-400 text-xs">No Download</span>}
                                  <span className="truncate text-xs">{doc.taskfileName || "Document"}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-gray-400 italic text-xs">No Documents</span>
                          )
                        ) : (
                          <span className="text-gray-500 text-xs">Loading documents...</span>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PatientList;
