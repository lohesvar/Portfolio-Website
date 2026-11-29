// Resume source for Lohesvar R S — edit the CONTENT section, then run:
//   cd assets && node build_resume.js
// The generated HTML preview is served by the portfolio's /resume route.
const fs = require("fs");
const path = require("path");
const mammoth = require("mammoth");
const {
  Document, Packer, Paragraph, TextRun, ExternalHyperlink, AlignmentType,
  LevelFormat, BorderStyle,
  Tab, TabStopType,
} = require("docx");

const FONT = "Calibri";
const BODY = 20;      // 10 pt
const SMALL = 19;     // 9.5 pt
const NAVY = "1F2A44";
const M = 800;        // page margin (DXA) ~0.55 in

// ---------- helpers ----------
const run = (text, o = {}) => new TextRun({ text, font: FONT, size: BODY, color: "000000", ...o });
const link = (text, url) =>
  new ExternalHyperlink({
    link: url,
    children: [new TextRun({ text, font: FONT, size: SMALL, color: NAVY, underline: {} })],
  });

const section = (title) =>
  new Paragraph({
    style: "Heading2",
    spacing: { before: 110, after: 40 },
    keepNext: true,
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: NAVY, space: 1 } },
    children: [run(title, { bold: true, size: 21, color: NAVY })],
  });

// bold title on the left, date flush right (right tab stop at the text width, no table)
const TEXT_W = 11906 - 2 * M;
const head = (left, right) =>
  new Paragraph({
    spacing: { before: 45, after: 0 },
    keepNext: true,
    tabStops: [{ type: TabStopType.RIGHT, position: TEXT_W }],
    children: [
      run(left, { bold: true }),
      new TextRun({ children: [new Tab(), right], font: FONT, size: BODY, italics: true }),
    ],
  });

const sub = (text) =>
  new Paragraph({ spacing: { after: 10 }, keepNext: true, children: [run(text, { italics: true, size: SMALL })] });

const bullet = (text) =>
  new Paragraph({
    numbering: { reference: "b", level: 0 },
    spacing: { after: 0, line: 238 },
    children: [run(text)],
  });

const labelled = (label, text) =>
  new Paragraph({ spacing: { after: 10, line: 238 }, children: [run(label + " ", { bold: true }), run(text)] });

const plain = (runs, o = {}) => new Paragraph({ spacing: { after: 10, line: 238 }, ...o, children: runs });

// ---------- CONTENT ----------
const children = [];

children.push(
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 },
    children: [run("LOHESVAR R S", { bold: true, size: 36, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 },
    children: [run("Madurai, Tamil Nadu, India  |  +91 88381 68096  |  rslohesvar@gmail.com", { size: SMALL })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
    children: [
      link("Portfolio: lohesvar.vercel.app", "https://lohesvar.vercel.app/"),
      run("  |  ", { size: SMALL }),
      link("LinkedIn: linkedin.com/in/lohesvar-r-s-05414a266", "https://www.linkedin.com/in/lohesvar-r-s-05414a266/"),
      run("  |  ", { size: SMALL }),
      link("GitHub: github.com/lohesvar", "https://github.com/lohesvar"),
    ] }),
);

// SUMMARY
children.push(section("PROFESSIONAL SUMMARY"));
children.push(plain([run(
  "B.Sc. Computer Science student (graduating 2027) building full-stack Python/Flask applications with PostgreSQL, " +
  "authentication, REST APIs and Vercel deployment. State-level debugging winner with a C++ DSA foundation. " +
  "Seeking Software Engineer, Python Developer or Backend Developer internships."
)]));

// SKILLS
children.push(section("TECHNICAL SKILLS"));
children.push(
  labelled("Languages:", "Python, Java (basic), C, C++, JavaScript, SQL"),
  labelled("Frameworks & Web:", "Flask, SQLAlchemy, Flask-Login, Django (fundamentals), REST APIs, HTML5, CSS3, React, Tailwind CSS"),
  labelled("Databases:", "PostgreSQL, Supabase, MySQL, SQLite, Oracle SQL, relational schema design"),
  labelled("Tools & Concepts:", "Git, GitHub, Vercel, Docker (basic), Gemini API, Data Structures & Algorithms, OOP, Debugging"),
);

// EXPERIENCE
children.push(section("INTERNSHIPS & EXPERIENCE"));
children.push(
  head("MERN Stack Development & Software Engineering Intern", "27 Nov 2026 – 11 Jan 2027 (Ongoing)"),
  sub("The Entrepreneurship Network (TEN)  |  Remote  |  two concurrent 45-day internships"),
  head("Python Development Intern – CodSoft", "1 Dec – 31 Dec 2026 (Upcoming)"),
  head("Python, Front-End & Web Development Intern – QSkill (SR India), Virtual", "Jul 2026 – Aug 2026"),
  bullet("Built a Gemini-inspired AI chat app with history, a Matplotlib dashboard, and a voice assistant (tasks, alarms, weather)."),
  bullet("Built Coding Ninjas (React, Tailwind CSS) and Razorpay (HTML5, CSS3, JavaScript) website clones with responsive layouts."),
  head("Python Development Intern – Aruvi Institute of Learning, Tenkasi", "Jun 2026 (7 days)"),
  bullet("Covered Python OOP, file/exception handling and Django basics (MTV, URL routing, views, templates) via mini-projects."),
);

// PROJECTS
const projHead = (name, stack, linksRuns) =>
  new Paragraph({ spacing: { before: 45, after: 0 }, keepNext: true,
    children: [run(name, { bold: true }), run("  |  " + stack, { size: SMALL, italics: true }), ...linksRuns] });
const sep = () => run("  |  ", { size: SMALL });

children.push(section("TECHNICAL PROJECTS"));
children.push(
  projHead("Eloa – Productivity & Analytics App",
    "Python, Flask, SQLAlchemy, PostgreSQL (Supabase)",
    [sep(), link("Live", "https://eloa-theta.vercel.app/"), run(" ", { size: SMALL }), link("Code", "https://github.com/lohesvar/Eloa")]),
  bullet("Built Flask-Login authentication and a relational model of users, tasks and analytics logs; deployed on Vercel."),
  bullet("Implemented REST endpoints for task CRUD and completion, plus an analytics API computing performance and streaks."),

  projHead("NoteFlow – Note-Sharing Platform",
    "Python, Flask, PostgreSQL (Supabase), psycopg2",
    [sep(), link("Code", "https://github.com/lohesvar/Noteflow")]),
  bullet("Built public/private notes with optional passwords, categories and expiry (1 hour, 24 hours, burn-after-read)."),
  bullet("Designed a PostgreSQL schema with foreign keys, CHECK constraints and partial indexes; used parameterized queries, password hashing and CSRF tokens."),

  projHead("Perspy – Video & Text Sharing Platform",
    "Python, Flask, SQLite, JavaScript",
    [sep(), link("Code", "https://github.com/lohesvar/Perspy-Social-Media-Platform-")]),
  bullet("Built a Flask JSON API for videos and text posts with likes, comments, subscriptions and channel analytics."),
  bullet("Designed a normalized SQLite schema with cascade deletes and unique constraints; added validated, size-limited uploads."),

  projHead("CampusOS – Academic Portal Prototype",
    "HTML5, CSS3, JavaScript",
    [sep(), link("Live", "https://campusos-tau.vercel.app/"), run(" ", { size: SMALL }), link("Code", "https://github.com/lohesvar/CampusOS")]),
  bullet("Built a client-side prototype with student, faculty and management roles: assignment grading, timetable editor, announcements and an in-browser live-class module (WebRTC, canvas whiteboard); localStorage only, no backend."),

  projHead("Gepy – AI Chatbot", "Python, Google Gemini API", []),
  bullet("Built a chatbot with model selection, Google Search integration, session chat history, and image and text-file analysis."),
);

// EDUCATION
children.push(section("EDUCATION"));
children.push(
  head("B.Sc. Computer Science – The Madura College (Autonomous), Madurai", "Jun 2024 – Expected 2027"),
  plain([run("Higher Secondary, Computer Science Stream – Krishnamal Ramasubbaiyer School, 2020 – 2024")]),
);

// CERTIFICATIONS
children.push(section("CERTIFICATIONS & PROFESSIONAL DEVELOPMENT"));
children.push(
  bullet("Internship Certificates: Python, Front-End and Basic Web Development (QSkill); Python (Aruvi Institute of Learning)"),
  bullet("Data Structures and Algorithms in C++ (64.5 hrs), Udemy; Web Designing & Tools, The Madura College"),
  bullet("AI, Cyber Security, Soft Skills – SGBS Unnati / Societe Generale GSC; Scaler: FDE Simulation, AI Roles Masterclass"),
);

// AWARDS
children.push(section("AWARDS & ACHIEVEMENTS"));
children.push(
  bullet("1st Prize, Debugging – IMPERIA 2.0 2K26, state-level inter-college meet, Mannar Thirumalai Naicker College (Sep 2026)"),
  bullet("3rd Prize, Stress Interview – GEN5 2K26, The American College; 1st and 3rd Prize, Debugging – departmental events, Madura College"),
  bullet("Participant: GREEN HACK 2026 state-level hackathon (Cyber-Green Guard, simulated ESP32 EV/smart-bus security gateway); Tata Imagination Challenge 2026 Quiz"),
);

// ---------- document ----------
const doc = new Document({
  creator: "Lohesvar R S",
  title: "Lohesvar R S – Resume",
  styles: { default: { document: { run: { font: FONT, size: BODY } } } },
  numbering: {
    config: [{
      reference: "b",
      levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 300, hanging: 200 } } } }],
    }],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 640, bottom: 600, left: M, right: M } } },
    children,
  }],
});

Packer.toBuffer(doc).then((b) => {
  const docxPath = path.join(__dirname, "Lohesvar_R_S_Resume.docx");
  const htmlPath = path.join(__dirname, "Lohesvar_R_S_Resume.html");
  fs.writeFileSync(docxPath, b);
  return mammoth.convertToHtml({ buffer: b }).then(({ value, messages }) => {
    if (messages.length) {
      console.warn("Resume HTML conversion messages:", messages);
    }

    const resumeMarkup = value.replace(/^<p>/, "<h1>").replace(/<\/p>/, "</h1>");
    const resumeStructuredData = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "url": "https://lohesvar.vercel.app/resume",
      "name": "Lohesvar R S | Resume",
      "mainEntity": {
        "@type": "Person",
        "name": "Lohesvar R S",
        "url": "https://lohesvar.vercel.app/",
        "image": "https://lohesvar.vercel.app/static/images/hero/portfolio-social-preview.png",
        "jobTitle": "Computer Science Student",
        "affiliation": {
          "@type": "CollegeOrUniversity",
          "name": "The Madura College",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Madurai",
            "addressRegion": "Tamil Nadu",
            "addressCountry": "IN"
          }
        },
        "sameAs": [
          "https://www.linkedin.com/in/lohesvar-r-s-05414a266/",
          "https://github.com/lohesvar"
        ]
      }
    }).replace(/</g, "\\u003c");

    fs.writeFileSync(htmlPath, `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="View the resume of Lohesvar R S, a B.Sc. Computer Science student at The Madura College in Madurai, Tamil Nadu, with software projects, internships, technical skills, and achievements.">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="https://lohesvar.vercel.app/resume">
  <link rel="icon" href="/static/assets/favicon.svg" type="image/svg+xml">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="Lohesvar R S | Resume">
  <meta property="og:description" content="B.Sc. Computer Science student at The Madura College in Madurai, with software projects, internships, technical skills, and achievements.">
  <meta property="og:url" content="https://lohesvar.vercel.app/resume">
  <meta property="og:image" content="https://lohesvar.vercel.app/static/images/hero/portfolio-social-preview.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Lohesvar R S, B.Sc. Computer Science student at The Madura College in Madurai">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Lohesvar R S | Resume">
  <meta name="twitter:description" content="B.Sc. Computer Science student at The Madura College in Madurai, with software projects, internships, technical skills, and achievements.">
  <meta name="twitter:image" content="https://lohesvar.vercel.app/static/images/hero/portfolio-social-preview.png">
  <meta name="twitter:image:alt" content="Lohesvar R S, B.Sc. Computer Science student at The Madura College in Madurai">
  <script type="application/ld+json">${resumeStructuredData}</script>
  <title>Lohesvar R S | Resume</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, "Segoe UI", Arial, sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #08090d; color: #e8e9ed; }
    .resume-topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px max(24px, calc((100% - 1040px) / 2)); border-bottom: 1px solid rgba(255,255,255,.1); background: rgba(8,9,13,.92); }
    .brand { color: #fff; font-weight: 700; letter-spacing: -.03em; text-decoration: none; }
    .topbar-actions { display: flex; align-items: center; gap: 10px; }
    .topbar-actions a { padding: 9px 14px; border: 1px solid rgba(229,9,20,.45); border-radius: 8px; color: #fff; font-size: .88rem; text-decoration: none; transition: background .2s ease, border-color .2s ease; }
    .topbar-actions a:hover { border-color: #e50914; background: rgba(229,9,20,.15); }
    .resume-paper { width: min(900px, calc(100% - 32px)); margin: 42px auto 64px; border-radius: 12px; background: #fff; color: #18202d; box-shadow: 0 24px 80px rgba(0,0,0,.4); }
    .resume-content { padding: clamp(26px, 6vw, 64px); font-family: Calibri, Arial, sans-serif; font-size: 15px; line-height: 1.48; }
    .resume-content > h1:first-child { margin: 0 0 8px; color: #1f2a44; font-size: 2rem; font-weight: 700; line-height: 1.15; text-align: center; }
    .resume-content h2 { margin: 24px 0 9px; padding-bottom: 5px; border-bottom: 1px solid #1f2a44; color: #1f2a44; font-size: 1rem; letter-spacing: .045em; }
    .resume-content p { margin: 5px 0; }
    .resume-content ul, .resume-content ol { margin: 5px 0 9px; padding-left: 22px; }
    .resume-content li { margin: 2px 0; padding-left: 2px; }
    .resume-content a { color: #1f2a44; overflow-wrap: anywhere; }
    @media (max-width: 560px) {
      .resume-topbar { padding: 14px 16px; }
      .topbar-actions a { padding: 8px 10px; font-size: .8rem; }
      .resume-paper { width: calc(100% - 20px); margin: 18px auto 30px; border-radius: 8px; }
      .resume-content { font-size: 14px; }
      .resume-content > h1:first-child { font-size: 1.65rem; }
    }
    @media print {
      :root { color-scheme: light; }
      body { background: #fff; color: #000; }
      .resume-topbar { display: none; }
      .resume-paper { width: 100%; margin: 0; border-radius: 0; box-shadow: none; }
      .resume-content { padding: 0; }
      .resume-content h2 { break-after: avoid; }
      .resume-content a { color: inherit; }
    }
  </style>
</head>
<body>
  <header class="resume-topbar">
    <a class="brand" href="/">Lohesvar.</a>
    <nav class="topbar-actions" aria-label="Resume actions">
      <a href="/">Back to portfolio</a>
      <a href="/assets/Lohesvar_R_S_Resume.docx" download>Download DOCX</a>
    </nav>
  </header>
  <main class="resume-paper">
    <article class="resume-content">${resumeMarkup}</article>
  </main>
</body>
</html>`);
    console.log(`written: ${docxPath}`);
    console.log(`written: ${htmlPath}`);
  });
}).catch((error) => {
  console.error("Failed to build resume:", error);
  process.exitCode = 1;
});
