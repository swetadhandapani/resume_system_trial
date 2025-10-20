import React, { useEffect, useState } from "react";
import API from "../api/api";
import { authHeader } from "../utils/authHeader";
import ResumeEditor from "./ResumeEditor";
import ResumePreview from "../components/ResumePreview";

export default function Dashboard({ user }) {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [atsResult, setAtsResult] = useState(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const [animatedScores, setAnimatedScores] = useState({});
  const headers = authHeader();

  const fetchResume = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/resumes", { headers });
      setResume(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onCheckAts = async () => {
    if (!resume) return;
    setAtsLoading(true);
    try {
      const { data } = await API.post("/resumes/ats-score", { resume }, { headers });
      setAtsResult(data);
    } catch (err) {
      console.error("ATS Score error:", err);
    } finally {
      setAtsLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  // Animate ATS bar when score changes
  useEffect(() => {
    if (atsResult && atsResult.subscores) {
      const newScores = {};
      Object.keys(atsResult.subscores).forEach(key => {
        newScores[key] = 0;
      });
      setAnimatedScores(newScores);
      const timeout = setTimeout(() => setAnimatedScores(atsResult.subscores), 50);
      return () => clearTimeout(timeout);
    }
  }, [atsResult]);

  const onGenerate = async (updates) => {
    try {
      const { data } = await API.post("/resumes/ai-fix", { resume: updates }, { headers });
      setResume(data);
    } catch (err) {
      console.error("Generate/AI Fix error:", err);
    }
  };

  const onNewFile = async () => {
    try {
      const { data } = await API.post("/resumes/new", {}, { headers });
      setResume({
        _id: data._id,
        summary: "",
        skills: [],
        experiences: [],
        projects: [],
        courses: [],
        achievements: [],
        updatedAt: new Date(),
      });
    } catch (err) {
      console.error("New File error:", err);
    }
  };

  const onUploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const { data } = await API.post("/resumes/upload", formData, {
        headers: { ...headers, "Content-Type": "multipart/form-data" },
      });
      setResume(data);
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  const getAtsColor = (score) => {
    if (score >= 85) return "bg-green-500";
    if (score >= 60) return "bg-yellow-400";
    return "bg-red-500";
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4">
      {/* Editor Section */}
      <div className="flex-1 w-full lg:w-2/3">
        <h3 className="text-lg font-semibold mb-3">
          Welcome, {user?.user?.name || user?.user?.email}
        </h3>

        <div className="flex flex-wrap gap-3 mb-4">
          <button
            onClick={onNewFile}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition flex-1 sm:flex-auto"
          >
            Clear Data
          </button>

          <label className="px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition cursor-pointer flex-1 sm:flex-auto text-center">
            Upload Resume
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={onUploadResume}
            />
          </label>

          <button
            onClick={onCheckAts}
            disabled={atsLoading}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition flex-1 sm:flex-auto"
          >
            {atsLoading ? "Checking..." : "Your ATS Score"}
          </button>
        </div>

        {atsResult && (
          <div className="mt-4 p-3 border rounded bg-yellow-50">
            <h4 className="font-semibold mb-2">Overall ATS Score: {atsResult.score}/100</h4>

            {/* Subcategory bars */}
            {["Content", "Skills", "Impact", "Grammar"].map((cat) => (
              <div key={cat} className="mb-3">
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span>{cat}</span>
                  <span>{animatedScores[cat] ?? 0}%</span>
                </div>
                <div className="w-full bg-gray-200 h-3 rounded overflow-hidden">
                  <div
                    className={`${getAtsColor(animatedScores[cat] ?? 0)} h-3 rounded transition-all duration-1000 ease-in-out`}
                    style={{ width: `${animatedScores[cat] ?? 0}%` }}
                  />
                </div>
              </div>
            ))}

            {/* Feedback */}
            <ul className="list-disc list-inside space-y-1 text-sm mt-2">
              {atsResult.feedback.map((fb, i) => (
                <li key={i}>{fb}</li>
              ))}
            </ul>
          </div>
        )}

        {loading ? (
          <div>Loading...</div>
        ) : (
          <ResumeEditor resume={resume} onGenerate={onGenerate} />
        )}
      </div>

      {/* Preview Section */}
      <div className="w-full lg:w-1/3 mt-6 lg:mt-0">
        <h4 className="text-md font-semibold mb-2">Preview</h4>
        <ResumePreview resume={resume} />
      </div>
    </div>
  );
}
