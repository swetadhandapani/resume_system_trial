const mongoose = require("mongoose");
const Resume = require("../models/Resume");
const fs = require("fs");
const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
const mammoth = require("mammoth");
const path = require("path");
const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Helper: Parse PDF
const parsePDF = async (filePath) => {
  const data = new Uint8Array(fs.readFileSync(filePath));
  const pdf = await pdfjsLib.getDocument({ data, disableFontFace: true })
    .promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => item.str);
    text += strings.join(" ") + "\n";
  }
  return text;
};

// Normalize activity descriptions
const normalizeActivities = (arr) =>
  arr.map((act) => ({
    ...act,
    description: Array.isArray(act.description)
      ? act.description.join("\n")
      : act.description || "",
  }));

// Middleware: ensure user exists
const ensureUser = (req, res, next) => {
  if (!req.user || !req.user._id) {
    return res.status(401).json({ error: "Unauthorized: user not found" });
  }
  next();
};

// 🟢 Get Resume with user populated
const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id }).populate(
      "user",
      "name email"
    );
    res.json(resume);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to fetch resume", details: err.message });
  }
};

// 🟢 Create New Resume
const newResume = async (req, res) => {
  try {
    await Resume.findOneAndDelete({ user: req.user._id });

    const resume = await Resume.create({
      user: req.user._id,
      summary: "",
      skills: [],
      experiences: [],
      projects: [],
      courses: [],
      achievements: [],
      updatedAt: new Date(),
    });

    res.json(resume);
  } catch (err) {
    console.error("New Resume Error:", err);
    res
      .status(500)
      .json({ error: "Failed to create new resume", details: err.message });
  }
};

// 🟢 Update Resume
const updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    res.json(resume);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to update resume", details: err.message });
  }
};

// 🧠 AI Resume Fix (Enhanced - Adds Descriptions)
const aiFixResume = async (req, res) => {
  try {
    const { resume } = req.body;
    if (!resume)
      return res.status(400).json({ message: "No resume data provided" });

    const prompt = `
You are an expert technical resume writer. 
Enhance this resume into rich, professional JSON with clear and detailed descriptions.

Requirements:
- For every "course", describe key topics learned, technical depth, and outcomes in 1–2 sentences.
- For every "achievement", describe what the achievement was for, its significance, or measurable impact.
- For "projects" and "experiences", describe challenges, tools used, and contributions concisely.
- Do NOT leave any empty strings or arrays in descriptions.
- Keep descriptions factual, not exaggerated.
- Keep bullet points short, resume-style sentences (under 40 words).

Return ONLY valid JSON in this format:
{
  "summary": "string",
  "skills": ["string"],
  "experiences": [{"title": "string", "description": "string"}],
  "projects": [{"title": "string", "description": "string"}],
  "courses": [{"title": "string", "description": "string"}],
  "achievements": [{"title": "string", "description": "string"}]
}

Here is the resume data to enhance:
${JSON.stringify(resume, null, 2)}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
    });

    const aiResponse = completion.choices[0].message?.content?.trim();
    let parsed = {};

    try {
      const match = aiResponse.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : {};
    } catch (err) {
      console.warn("⚠️ Failed to parse AI response:", err.message);
      parsed = {};
    }

    // ✅ Normalize array or empty descriptions properly
    const normalizeActivities = (arr) =>
      (arr || []).map((act) => {
        const desc =
          Array.isArray(act.description) && act.description.length
            ? act.description.join(" ").trim()
            : typeof act.description === "string"
            ? act.description.trim()
            : "";

        return {
          ...act,
          description: desc || "— Description not provided —",
        };
      });

    // ✅ Update final resume with non-empty descriptions
    const updatedResume = {
      ...resume,
      summary: parsed.summary?.trim() || resume.summary || "",
      skills: parsed.skills?.length ? parsed.skills : resume.skills,
      experiences: normalizeActivities(
        parsed.experiences || resume.experiences
      ),
      projects: normalizeActivities(parsed.projects || resume.projects),
      courses: normalizeActivities(parsed.courses || resume.courses),
      achievements: normalizeActivities(
        parsed.achievements || resume.achievements
      ),
      updatedAt: new Date(),
    };

    const saved = await Resume.findOneAndUpdate(
      { user: req.user._id },
      updatedResume,
      { new: true, upsert: true }
    );

    res.json(saved);
  } catch (error) {
    console.error("❌ AI Fix Error:", error);
    res.status(500).json({ message: "AI resume improvement failed" });
  }
};

// 🟢 Upload Resume (PDF -> structured data + name/email)
const uploadResume = async (req, res) => {
  try {
    // 🛡️ Check authentication
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    // 🛠️ Check file
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const ext = path.extname(req.file.originalname).toLowerCase();
    let parsedText = "";

    // 🧠 Parse file based on extension
    if (ext === ".pdf") {
      parsedText = await parsePDF(req.file.path);
    } else if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: req.file.path });
      parsedText = result.value;
    } else if (ext === ".doc") {
      parsedText =
        "DOC format detected. Please upload PDF or DOCX for full analysis.";
    } else {
      return res.status(400).json({ error: "Unsupported file format" });
    }

    // 🧠 Extract email
    const emailMatch = parsedText.match(
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/
    );
    const email = emailMatch ? emailMatch[0] : null;

    // 🧠 Improved Name Extraction
    const lines = parsedText
      .split(/[\n\r]+/)
      .map((l) => l.trim())
      .filter((l) => l.length > 2 && l.length < 80);

    let name = null;

    // Try: line before email OR first mostly-capitalized line
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // If email found in the same text, get line before it
      if (email && line.includes(email) && i > 0) {
        name = lines[i - 1];
        break;
      }

      // Detect uppercase-heavy lines as likely names
      const capitalRatio = (line.match(/[A-Z]/g) || []).length / line.length;
      if (capitalRatio > 0.5 && !line.includes("@")) {
        name = line;
        break;
      }
    }

    // Fallback if still not found
    if (!name && lines.length > 0) name = lines[0];

    // 🧠 AI fallback for name extraction
    if (!name) {
      const aiNamePrompt = `
Extract the candidate's full name from the following resume text. 
Return only the name, nothing else.

${parsedText.slice(0, 800)}
      `;

      try {
        const aiNameCompletion = await groq.chat.completions.create({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: aiNamePrompt }],
          temperature: 0.2,
        });

        const aiName = aiNameCompletion.choices[0].message?.content?.trim();
        if (aiName && aiName.length < 80) name = aiName;
      } catch (aiErr) {
        console.warn("⚠️ AI name extraction failed:", aiErr.message);
      }
    }

    // 🧠 AI Resume Data Extraction
    const prompt = `
Extract structured data from this resume text.
Return ONLY JSON in this format:
{
  "summary": "string",
  "skills": ["string"],
  "experiences": [{"title": "string", "description": "string"}],
  "projects": [{"title": "string", "description": "string"}],
  "courses": [{"title": "string", "description": "string"}],
  "achievements": [{"title": "string", "description": "string"}]
}

Resume text:
${parsedText}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    let structuredData = {};
    const aiResponse = completion.choices[0].message.content;
    const match = aiResponse.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        structuredData = JSON.parse(match[0]);
      } catch {
        console.warn("⚠️ Failed to parse structured JSON");
      }
    }

    // 🟢 Final structured resume data
    const newData = {
      user: req.user._id,
      name: name || null,
      email: email || null,
      summary: structuredData.summary || parsedText.slice(0, 300),
      skills: structuredData.skills || [],
      experiences: normalizeActivities(structuredData.experiences || []),
      projects: normalizeActivities(structuredData.projects || []),
      courses: normalizeActivities(structuredData.courses || []),
      achievements: normalizeActivities(structuredData.achievements || []),
      updatedAt: new Date(),
    };

    // 🧩 Update or insert resume
    const updated = await Resume.findOneAndUpdate(
      { user: req.user._id },
      newData,
      { new: true, upsert: true }
    );

    res.json(updated);
  } catch (err) {
    console.error("❌ uploadResume AI error:", err);
    res.status(500).json({
      error: "Failed to upload or parse resume",
      details: err.message,
    });
  } finally {
    // 🧹 Clean up uploaded file
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  }
};

// 🟢 ATS Score Evaluation
const atsScore = async (req, res) => {
  try {
    const { resume } = req.body;
    if (!resume) return res.status(400).json({ message: "No resume data provided" });

    // Combine all text for analysis
    const allText = [
      resume.summary,
      ...(resume.skills || []),
      ...(resume.experiences || []).map(e => e.title + " " + e.description),
      ...(resume.projects || []).map(p => p.title + " " + p.description),
      ...(resume.courses || []).map(c => c.title + " " + c.description),
      ...(resume.achievements || []).map(a => a.title + " " + a.description),
    ].join(" ");

    const feedback = [];

    // --- Subscores ---
    const subscores = {
      Content: 0,
      Skills: 0,
      Impact: 0,
      Grammar: 0,
    };

    // 1️⃣ Content: summary, experiences, projects
    let contentPoints = 0;
    if (resume.summary && resume.summary.length > 50) contentPoints += 25;
    else feedback.push("Summary too short or missing.");
    if (resume.experiences && resume.experiences.length > 0) contentPoints += 25;
    else feedback.push("Add work experience.");
    if (resume.projects && resume.projects.length > 0) contentPoints += 25;
    else feedback.push("Include at least one project.");
    if (resume.achievements && resume.achievements.length > 0) contentPoints += 25;
    else feedback.push("Include achievements to show impact.");
    subscores.Content = contentPoints;

    // 2️⃣ Skills
    let skillsPoints = 0;
    if (resume.skills && resume.skills.length >= 5) skillsPoints = 100;
    else {
      skillsPoints = Math.min(100, (resume.skills?.length || 0) * 20);
      feedback.push("Add more relevant skills (>=5 recommended).");
    }
    subscores.Skills = skillsPoints;

    // 3️⃣ Impact: measurable results in experiences, projects, achievements
    const impactRegex = /\b\d+%?|\b\d+k?\b/g;
    const impactCount = (
      [
        ...(resume.experiences || []),
        ...(resume.projects || []),
        ...(resume.achievements || []),
      ]
        .map((item) => item.description)
        .join(" ")
        .match(impactRegex) || []
    ).length;
    let impactPoints = Math.min(100, impactCount * 33);
    if (impactPoints < 33) feedback.push("Add measurable results to demonstrate impact.");
    subscores.Impact = impactPoints;

    // 4️⃣ Grammar & Spelling
    const spellingIssues = (allText.match(/\bteh\b|\brecieve\b|\badress\b/gi) || []).length;
    let grammarPoints = Math.max(0, 100 - spellingIssues * 25);
    if (spellingIssues > 0) feedback.push(`${spellingIssues} potential spelling errors found.`);
    subscores.Grammar = grammarPoints;

    // Overall score: average of subscores
    const score = Math.round(
      (subscores.Content + subscores.Skills + subscores.Impact + subscores.Grammar) / 4
    );

    res.json({
      score,
      subscores,
      feedback: feedback.length ? feedback : ["Your resume is highly ATS-friendly!"],
    });
  } catch (err) {
    console.error("ATS Score Error:", err);
    res.status(500).json({ error: "Failed to calculate ATS score" });
  }
};


module.exports = {
  getResume,
  newResume,
  updateResume,
  aiFixResume,
  uploadResume,
  ensureUser, 
  atsScore,
};
