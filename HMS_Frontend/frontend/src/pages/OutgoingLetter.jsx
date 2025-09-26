import React, { useState } from "react";
import axiosInstance from "../utils/api";

function OutgoingLetter() {
  const [needRecheck, setNeedRecheck] = useState(false);
  const [toList, setToList] = useState([]);
  const [ccList, setCcList] = useState([]);
  const [toValue, setToValue] = useState("");
  const [ccValue, setCcValue] = useState("");
  const [subject, setSubject] = useState("");
  const [letterContent, setLetterContent] = useState("");
  const [approver, setApprover] = useState("");

  const recipients = ["Person A", "Person B", "Person C", "Person D"];

  const addToList = () => {
    if (toValue && !toList.includes(toValue)) {
      setToList([...toList, toValue]);
      setToValue("");
    }
  };

  const addCcList = () => {
    if (ccValue && !ccList.includes(ccValue)) {
      setCcList([...ccList, ccValue]);
      setCcValue("");
    }
  };

  const removeTo = (item) => setToList(toList.filter((i) => i !== item));
  const removeCc = (item) => setCcList(ccList.filter((i) => i !== item));

  const handleSubmit = () => {
    const formData = {
      DATE: new Date().toISOString().split("T")[0], // today's date
      CHALANI: "Auto Generated",
      SUBJECT: subject,
      TO: toList,
      MAIN_CONTENT: letterContent,
      CC: ccList,
      NEED_RECHECK: needRecheck,
      APPROVER: approver,
    };

    axios({
      method: "post",
      url: "http://127.0.0.1:8000/api/generate-letter/",
      data: formData,
      responseType: "blob", // important for file download
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const a = document.createElement("a");
        a.href = url;
        a.download = "Generated_Letter.docx";
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .catch((error) => console.error("Error generating letter:", error));
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white shadow-lg rounded-xl mt-0">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Outgoing Letter</h1>

      {/* Galaxy Number */}
      <div className="flex items-center space-x-4 mb-3">
        <label className="font-medium w-40">Galaxy Number:</label>
        <input
          type="text"
          value="Auto Generated"
          disabled
          className="flex-1 px-3 py-2 border rounded-md bg-gray-100 text-gray-500"
        />
      </div>

      {/* Subject */}
      <div className="flex items-center space-x-4 mb-3">
        <label className="font-medium w-40">Subject:</label>
        <input
          type="text"
          placeholder="Enter subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="flex-1 px-3 py-2 border rounded-md"
        />
      </div>

      {/* To */}
      <div className="mb-3">
        <label className="font-medium block mb-2">To:</label>
        <div className="flex space-x-2 mb-2">
          <select
            value={toValue}
            onChange={(e) => setToValue(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-md"
          >
            <option value="">Select recipient</option>
            {recipients.map((r, idx) => (
              <option key={idx} value={r}>{r}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={addToList}
            className="px-4 py-2 bg-green-600 text-white rounded-md"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2 border rounded-md p-2 min-h-[50px]">
          {toList.map((item, index) => (
            <span
              key={index}
              className="flex items-center space-x-2 bg-blue-100 text-blue-700 px-3 py-1 rounded-full"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeTo(item)}
                className="text-red-500 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Letter Content */}
      <div className="mb-3">
        <label className="font-medium block mb-2">Letter Content:</label>
        <textarea
          rows="6"
          placeholder="Write your letter here..."
          value={letterContent}
          onChange={(e) => setLetterContent(e.target.value)}
          className="w-full px-3 py-2 border rounded-md"
        ></textarea>
      </div>

      {/* CC */}
      <div className="mb-3">
        <label className="font-medium block mb-2">CC:</label>
        <div className="flex space-x-2 mb-2">
          <select
            value={ccValue}
            onChange={(e) => setCcValue(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-md"
          >
            <option value="">Select CC</option>
            {recipients.map((r, idx) => (
              <option key={idx} value={r}>{r}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={addCcList}
            className="px-4 py-2 bg-green-600 text-white rounded-md"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2 border rounded-md p-2 min-h-[50px]">
          {ccList.map((item, index) => (
            <span
              key={index}
              className="flex items-center space-x-2 bg-purple-100 text-purple-700 px-3 py-1 rounded-full"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeCc(item)}
                className="text-red-500 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Need Re-check */}
      <div className="flex items-center space-x-3 mb-3">
        <input
          type="checkbox"
          checked={needRecheck}
          onChange={(e) => setNeedRecheck(e.target.checked)}
        />
        <label className="font-medium">Need Re-check</label>
      </div>

      {/* Approver */}
      <div className="flex items-center space-x-4 mb-4">
        <label className="font-medium w-40">Approver:</label>
        <select
          value={approver}
          onChange={(e) => setApprover(e.target.value)}
          className="flex-1 px-3 py-2 border rounded-md"
        >
          <option value="">Select Approver</option>
          <option value="Manager">Manager</option>
          <option value="Supervisor">Supervisor</option>
        </select>
      </div>

      {/* Submit Button */}
      <div>
        <button
          type="button"
          onClick={handleSubmit}
          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700"
        >
          Submit
        </button>
      </div>
    </div>
  );
}

export default OutgoingLetter;
