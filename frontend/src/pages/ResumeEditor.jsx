import React, { useState, useEffect } from "react";
import { FiPlus, FiX } from "react-icons/fi";

export default function ResumeEditor({ resume, onGenerate }) {
  const [summary, setSummary] = useState("");
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [courses, setCourses] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!resume) return;

    setSummary(resume.summary || "");
    setSkills(resume.skills || []);
    setProjects(resume.projects || []);
    setExperiences(resume.experiences || []);
    setCourses(resume.courses || []);
    setAchievements(resume.achievements || []);
  }, [resume]);

  const handleTextChange = (list, index, field, value, setter) => {
    const updated = [...list];
    updated[index][field] = value;
    setter(updated);
  };

  const addNewItem = (list, setter) => {
    setter([...list, { title: "", description: "" }]);
  };

  const deleteItem = (list, setter, index) => {
    const updated = [...list];
    updated.splice(index, 1);
    setter(updated);
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    setSkills([...skills, newSkill.trim()]);
    setNewSkill("");
  };

  const deleteSkill = (index) => {
    const updated = [...skills];
    updated.splice(index, 1);
    setSkills(updated);
  };

  const generate = async () => {
    const updates = {
      summary,
      skills,
      projects,
      experiences,
      courses,
      achievements,
    };
    try {
      setLoading(true);
      await onGenerate(updates);
    } finally {
      setLoading(false);
    }
  };

  const renderList = (title, list, setter) => (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <label className="block font-semibold text-lg">{title}</label>
        <FiPlus
          onClick={() => addNewItem(list, setter)}
          className="cursor-pointer text-indigo-500 hover:text-indigo-700"
          size={20}
          title={`Add ${title}`}
        />
      </div>

      {list.length ? (
        <ul className="space-y-3">
          {list.map((item, i) => (
            <li
              key={i}
              className="border rounded p-3 relative bg-white shadow-sm"
            >
              <FiX
                onClick={() => deleteItem(list, setter, i)}
                className="absolute top-2 right-2 cursor-pointer text-red-500 hover:text-red-700"
                size={18}
                title="Delete item"
              />
              <input
                value={item.title || ""}
                onChange={(e) =>
                  handleTextChange(list, i, "title", e.target.value, setter)
                }
                placeholder="Title"
                className="w-full border-b border-gray-300 font-semibold text-base text-black focus:outline-none focus:ring-0 bg-transparent mb-1"
              />
              <textarea
                value={item.description || ""}
                onChange={(e) =>
                  handleTextChange(list, i, "description", e.target.value, setter)
                }
                placeholder="Description"
                className="w-full text-sm text-gray-700 border rounded p-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-400 italic ml-1">No {title.toLowerCase()} yet.</p>
      )}
    </div>
  );

  return (
    <div className="border p-4 rounded shadow bg-white space-y-4">
      {/* Summary */}
      <div>
        <label className="block mb-1 font-medium">Summary</label>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="w-full border rounded p-2 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      {/* Skills */}
      <div className="mb-4">
        <label className="block mb-1 font-medium">Skills</label>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, i) => (
            <div
              key={i}
              className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded flex items-center gap-2 relative"
            >
              {skill}
              <FiX
                onClick={() => deleteSkill(i)}
                className="cursor-pointer text-red-500 hover:text-red-700"
                size={16}
                title="Delete skill"
              />
            </div>
          ))}
        </div>
        <div className="flex mt-2 gap-2">
          <input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Add skill"
            className="flex-1 border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <FiPlus
            onClick={addSkill}
            className="cursor-pointer bg-indigo-500 text-white p-1 rounded hover:bg-indigo-600"
            size={20}
            title="Add skill"
          />
        </div>
      </div>

      {renderList("Experiences", experiences, setExperiences)}
      {renderList("Projects", projects, setProjects)}
      {renderList("Courses", courses, setCourses)}
      {renderList("Achievements", achievements, setAchievements)}

      <button
        onClick={generate}
        disabled={loading}
        className={`px-4 py-2 rounded text-white transition ${
          loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-indigo-600 hover:bg-indigo-700"
        }`}
      >
        {loading ? "Generating..." : "Generate"}
      </button>
    </div>
  );
}
