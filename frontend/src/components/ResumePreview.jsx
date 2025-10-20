import React from "react";
import jsPDF from "jspdf";

export default function ResumePreview({ resume }) {
  if (!resume) return <div className="text-gray-400">No resume yet</div>;

  const displayName =
    resume.name?.trim() ||
    (!resume.name && !resume.email ? "Name" : resume.user?.name) ||
    "Name";

  const displayEmail =
    resume.email?.trim() ||
    (!resume.name && !resume.email
      ? "yourname@gmail.com"
      : resume.user?.email) ||
    "yourname@gmail.com";

  const handleDownloadPDF = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // Colors and dimensions
    const blue = "#0077b6"; // Only for section headers
    const lightGray = "#f5f5f5";
    const black = "#000"; // For all normal text
    const sidebarWidth = 200;
    const margin = 40;
    const lineHeight = 16;

    // Draw sidebar background
    doc.setFillColor(lightGray);
    doc.rect(0, 0, sidebarWidth, pageHeight, "F");

    // ---------- LEFT SIDEBAR ----------
    let yLeft = 60;

    // Name & Email
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(black);
    doc.text(displayName, sidebarWidth / 2, yLeft, { align: "center" });
    yLeft += 22;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(black);
    doc.text(displayEmail, sidebarWidth / 2, yLeft, { align: "center" });
    yLeft += 30;

    // Sidebar section helper
    const addSidebarSection = (title, items) => {
      // Section title in blue
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(blue);
      doc.text(title, sidebarWidth / 2, yLeft, { align: "center" });
      yLeft += 16;

      // Section items in black
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(black);

      const listItems =
        items?.length && items[0]
          ? items.map((i) => (typeof i === "string" ? i : i.title || "—"))
          : ["—"];

      listItems.forEach((item) => {
        const lines = doc.splitTextToSize(`• ${item}`, sidebarWidth - 40);
        lines.forEach((line) => {
          doc.text(line, 20, yLeft);
          yLeft += 13;
        });
      });
      yLeft += 10;
    };

    addSidebarSection("SKILLS", resume.skills);
    addSidebarSection("COURSES", resume.courses);

    // ---------- MAIN CONTENT ----------
    let xRight = sidebarWidth + margin;
    let yRight = 60;

    const addSection = (title) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(blue); // section header
      doc.text(title, xRight, yRight);
      yRight += 8;

      doc.setDrawColor(200);
      doc.setLineWidth(1);
      doc.line(xRight, yRight, pageWidth - margin, yRight);
      yRight += 16;
    };

    const addParagraph = (text) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(black); // normal text
      const lines = doc.splitTextToSize(text, pageWidth - xRight - margin);
      lines.forEach((line) => {
        doc.text(line, xRight, yRight);
        yRight += lineHeight;
      });
      yRight += 10;
    };

    const addItemList = (items) => {
      const validItems = items?.length
        ? items
        : [{ title: "—", description: "" }];

      validItems.forEach((item) => {
        const title = item.title || "—";

        // Normalize description safely
        let desc = "";
        if (Array.isArray(item.description)) {
          desc = item.description.join(" ").trim();
        } else if (typeof item.description === "string") {
          desc = item.description.trim();
        }

        // 🔹 Title (with wrapping)
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(black);

        // Split title into multiple lines (same width as description)
        const titleLines = doc.splitTextToSize(
          `• ${title}`,
          pageWidth - xRight - margin
        );
        titleLines.forEach((line, index) => {
          // Indent continuation lines for proper alignment
          const indent = index === 0 ? 0 : 12;
          doc.text(line, xRight + indent, yRight);
          yRight += 12;
        });
        yRight += 4;

        // 🔹 Description (wrapped, indented)
        if (desc) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(black);

          const descLines = doc.splitTextToSize(
            desc,
            pageWidth - xRight - margin
          );
          descLines.forEach((line) => {
            doc.text(line, xRight + 14, yRight);
            yRight += 12;
          });
        }
        yRight += 8;
      });
    };

    // Summary
    addSection("SUMMARY");
    addParagraph(resume.summary || "—");

    // Experiences
    addSection("EXPERIENCES");
    addItemList(resume.experiences || []);

    // Projects
    addSection("PROJECTS");
    addItemList(resume.projects || []);

    // Achievements
    addSection("ACHIEVEMENTS");
    addItemList(resume.achievements || []);

    // Footer
    yRight = Math.max(yRight, pageHeight - 40);
    doc.setFontSize(9);
    doc.setTextColor("#555");
    doc.text(`Generated on ${new Date().toLocaleString()}`, xRight, yRight);

    // Divider
    doc.setDrawColor(180);
    doc.setLineWidth(1);
    doc.line(sidebarWidth, 0, sidebarWidth, pageHeight);

    doc.save(`${displayName}_Enhancv_Style_Resume.pdf`);
  };

  // React preview list formatting
  const formatList = (list) =>
    list?.length ? (
      list.map((item, i) => (
        <li key={i} className="mb-2">
          <strong>{item.title}</strong>
          {item.description && (
            <div className="text-black text-sm ml-3">{item.description}</div>
          )}
        </li>
      ))
    ) : (
      <li>—</li>
    );

  return (
    <div className="border p-4 rounded shadow bg-white space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">{displayName}</h2>
        <button
          onClick={handleDownloadPDF}
          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
        >
          Download PDF
        </button>
      </div>
      <div className="text-gray-600">{displayEmail}</div>

      <section>
        <h4 className="font-semibold mb-1 text-lg">SUMMARY</h4>
        <div className="whitespace-pre-wrap text-gray-700">
          {resume.summary || "—"}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <section>
            <h4 className="font-semibold mb-1 text-lg">SKILLS</h4>
            <ul className="list-disc list-inside text-sm">
              {(resume.skills || []).length
                ? resume.skills.map((s, i) => <li key={i}>{s}</li>)
                : "—"}
            </ul>
          </section>

          <section>
            <h4 className="font-semibold mb-1 text-lg">COURSES</h4>
            <ul className="list-disc list-inside text-sm">
              {(resume.courses || []).length ? (
                resume.courses.map((c, i) => (
                  <li key={i} className="mb-2">
                    <strong>{c.title || "—"}</strong>
                    {c.description && (
                      <div className="text-black text-sm ml-3">
                        {c.description}
                      </div>
                    )}
                  </li>
                ))
              ) : (
                <li>—</li>
              )}
            </ul>
          </section>
        </div>

        <div>
          <section>
            <h4 className="font-semibold mb-1 text-lg">EXPERIENCES</h4>
            <ul className="list-disc list-inside text-sm">
              {formatList(resume.experiences)}
            </ul>
          </section>

          <section>
            <h4 className="font-semibold mb-1 text-lg">PROJECTS</h4>
            <ul className="list-disc list-inside text-sm">
              {formatList(resume.projects)}
            </ul>
          </section>

          <section>
            <h4 className="font-semibold mb-1 text-lg">ACHIEVEMENTS</h4>
            <ul className="list-disc list-inside text-sm">
              {formatList(resume.achievements)}
            </ul>
          </section>
        </div>
      </div>

      <small className="text-gray-400 block mt-2">
        Last updated:{" "}
        {resume.updatedAt ? new Date(resume.updatedAt).toLocaleString() : "—"}
      </small>
    </div>
  );
}
