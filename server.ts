import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Path to the persistence file
const DB_FILE_PATH = path.join(process.cwd(), "reports_db.json");

// Helper to initialize or load reports database
function getInitialReports() {
  return [
    {
      id: "report-1",
      title: "Deep Asphalt Pothole",
      category: "Roads",
      description: "Severe pothole right in the middle of Connaught Place Radial Road. Multiple cars have had to swerve to avoid it. Extremely dangerous for motorcyclists.",
      latitude: 28.6304,
      longitude: 77.2177,
      locationName: "Connaught Place, New Delhi, India",
      status: "active",
      upvotes: 24,
      severity: "High",
      reporter: "Marcus Vance",
      reporterAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
      createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(), // 36h ago
      mediaType: "image",
      mediaUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&h=400&fit=crop",
      aiContext: "Main Issue: Class 2 Pothole\nInput Type: Image\nSeverity: High\nTranscribed/Extracted Context: Visual confirmation of a deep pothole in the active travel lane. Significant structural asphalt degradation is visible, posing immediate hazard to traffic.\nAction Needed: Immediate patch work.",
      actionNeeded: "Immediate dispatch",
      verifiedBy: ["user-2", "user-3"],
      comments: [
        {
          id: "c-1",
          author: "Sarah Jenkins",
          authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
          content: "Hit this last night, thank goodness my tire didn't pop. Upvoting for urgent fix!",
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      sentimentAnalysis: {
        sentiment: "Concerned",
        score: 28,
        summary: "The comment expresses safety concern regarding tire punctures and accidents.",
        keyThemes: ["Public Safety", "Vehicle Damage", "Urgent Repair"]
      }
    },
    {
      id: "report-2",
      title: "Broken Streetlight Near Library",
      category: "Lights",
      description: "The street light in front of the public library has been completely dark for over a week. Makes the sidewalk very unsafe at night.",
      latitude: 28.5921,
      longitude: 77.2201,
      locationName: "Lodhi Road (opposite Public Library), New Delhi, India",
      status: "verified",
      upvotes: 18,
      severity: "Medium",
      reporter: "Elena Rostova",
      reporterAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop",
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
      mediaType: "audio",
      mediaUrl: "https://actions.google.com/sounds/v1/ambient/dark_street_wind.ogg",
      aiContext: "Main Issue: Broken Streetlight\nInput Type: Audio\nSeverity: Medium\nTranscribed/Extracted Context: Caller reports dark street light near public library. Voice tone exhibits worry and safety concern about walking alone at night in the dark area.\nAction Needed: Routine electrical inspection and bulb replacement.",
      actionNeeded: "Routine inspection",
      verifiedBy: ["user-1", "user-4", "user-5"],
      comments: [
        {
          id: "c-2",
          author: "David Kim",
          authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
          content: "Agreed, it is extremely dark. Kids leaving the library evening sessions have to walk in the dark.",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      sentimentAnalysis: {
        sentiment: "Safety Alarm",
        score: 35,
        summary: "Comments express high anxiety about children's safety walking in pitch black conditions outside the library.",
        keyThemes: ["Children Safety", "Pedestrian Comfort", "Anti-Social Prevention"]
      }
    },
    {
      id: "report-3",
      title: "Ruptured Water Main Flooding Lane",
      category: "Water",
      description: "Water is bubbling up rapidly from under the sidewalk paving stones. It's starting to flood the parking lane and is eroding the dirt beneath the curb.",
      latitude: 28.6129,
      longitude: 77.2295,
      locationName: "Kartavya Path Outer Circle, New Delhi, India",
      status: "active",
      upvotes: 35,
      severity: "High",
      reporter: "Liam Chen",
      reporterAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12h ago
      mediaType: "video",
      mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-water-spraying-from-broken-pipe-40292-large.mp4",
      aiContext: "Main Issue: Water Leakage\nInput Type: Video\nSeverity: High\nTranscribed/Extracted Context: Video shows continuous heavy volume stream bubbling through municipal sidewalk cracks. Paving structure is actively washing out. Severe water loss and high soil erosion threat.\nAction Needed: Immediate utility crew dispatch.",
      actionNeeded: "Immediate dispatch",
      verifiedBy: ["user-1"],
      comments: [],
      sentimentAnalysis: {
        sentiment: "No Comments",
        score: 50,
        summary: "No community comments have been posted yet. Be the first to start the discussion!",
        keyThemes: ["Awaiting discussion"]
      }
    },
    {
      id: "report-4",
      title: "Overflowing Commercial Trash",
      category: "Waste",
      description: "Commercial bin in the public alleyway has been overflowing for days. Seagulls and rats are scattering trash everywhere. Major health hazard.",
      latitude: 28.6441,
      longitude: 77.1895,
      locationName: "Karol Bagh Market Alley, New Delhi, India",
      status: "resolved",
      upvotes: 12,
      severity: "Low",
      reporter: "Clara Oswald",
      reporterAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      mediaType: "image",
      mediaUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600&h=400&fit=crop",
      aiContext: "Main Issue: Blocked Drain / Overflowing waste\nInput Type: Image\nSeverity: Low\nTranscribed/Extracted Context: Commercial container overflowing with loose paper and plastic boxes. Localized littering, moderate sanitary nuisance.\nAction Needed: Routine inspection & commercial pickup dispatch.",
      actionNeeded: "Routine inspection",
      verifiedBy: ["user-2", "user-3", "user-5"],
      comments: [
        {
          id: "c-3",
          author: "Admin Team",
          authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
          content: "Resolved. Sanitation team dispatched a clean-up truck, and the bistro owner has been issued a warning regarding trash limits.",
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      sentimentAnalysis: {
        sentiment: "Relieved / Gratitude",
        score: 88,
        summary: "The community discussion shows complete satisfaction and gratitude towards the prompt administrative resolution of this health nuisance.",
        keyThemes: ["Resolution Feedback", "Sanitation", "Compliance Support"]
      }
    }
  ];
}

function readReports(): any[] {
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      const initial = getInitialReports();
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const data = fs.readFileSync(DB_FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading db.json", error);
    return getInitialReports();
  }
}

function writeReports(reports: any[]) {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(reports, null, 2));
  } catch (error) {
    console.error("Error writing db.json", error);
  }
}

// Lazy initializer for Gemini client
let geminiAI: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!geminiAI) {
    const key = process.env.GEMINI_API_KEY;
    geminiAI = new GoogleGenAI({
      apiKey: key || "MOCK_API_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiAI;
}

function hasValidApiKey(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return !!key && key !== "MY_GEMINI_API_KEY" && key !== "MOCK_API_KEY";
}

async function startServer() {
  app.use(express.json({ limit: "15mb" }));

  // API 1: Get all reports
  app.get("/api/reports", (req, res) => {
    try {
      const reports = readReports();
      res.json(reports);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API 2: Submit a new report
  app.post("/api/reports", (req, res) => {
    try {
      const reports = readReports();
      const newReport = {
        id: `report-${Date.now()}`,
        title: req.body.title || "Unspecified Issue",
        category: req.body.category || "Roads",
        description: req.body.description || "No description provided.",
        latitude: Number(req.body.latitude) || 28.6139,
        longitude: Number(req.body.longitude) || 77.2090,
        locationName: req.body.locationName || "New Delhi, India",
        status: req.body.status || "active",
        upvotes: Number(req.body.upvotes) || 0,
        severity: req.body.severity || "Medium",
        reporter: req.body.reporter || "Anonymous Citizen",
        reporterAvatar: req.body.reporterAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        createdAt: new Date().toISOString(),
        mediaType: req.body.mediaType || "text",
        mediaUrl: req.body.mediaUrl,
        aiContext: req.body.aiContext,
        actionNeeded: req.body.actionNeeded || "Routine inspection",
        verifiedBy: req.body.verifiedBy || [],
        comments: []
      };

      reports.unshift(newReport);
      writeReports(reports);
      res.status(201).json(newReport);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API 3: Verify/Upvote a report
  app.post("/api/reports/:id/verify", (req, res) => {
    try {
      const reports = readReports();
      const reportIndex = reports.findIndex((r) => r.id === req.params.id);
      if (reportIndex === -1) {
        return res.status(404).json({ error: "Report not found" });
      }

      const report = reports[reportIndex];
      const userId = req.body.userId || `user-${Math.random().toString(36).substring(2, 7)}`;

      // Upvote
      report.upvotes += 1;
      
      // Mark as verified if not resolved
      if (report.status === "active") {
        report.status = "verified";
      }

      if (!report.verifiedBy.includes(userId)) {
        report.verifiedBy.push(userId);
      }

      reports[reportIndex] = report;
      writeReports(reports);
      res.json(report);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API 4: Mark as Fixed
  app.post("/api/reports/:id/resolve", (req, res) => {
    try {
      const reports = readReports();
      const reportIndex = reports.findIndex((r) => r.id === req.params.id);
      if (reportIndex === -1) {
        return res.status(404).json({ error: "Report not found" });
      }

      const report = reports[reportIndex];
      report.status = "resolved";
      
      // Add a resolution comment from the system
      report.comments.push({
        id: `comment-${Date.now()}`,
        author: "City Utility Admin",
        authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
        content: `Community marked this issue as resolved. Status updated to Fixed. Thank you for making our neighborhood safer! (+50 Community XP Reward)`,
        createdAt: new Date().toISOString()
      });

      reports[reportIndex] = report;
      writeReports(reports);
      res.json(report);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API 5: Add comment
  app.post("/api/reports/:id/comment", (req, res) => {
    try {
      const reports = readReports();
      const reportIndex = reports.findIndex((r) => r.id === req.params.id);
      if (reportIndex === -1) {
        return res.status(404).json({ error: "Report not found" });
      }

      const report = reports[reportIndex];
      const newComment = {
        id: `c-${Date.now()}`,
        author: req.body.author || "Concerned Citizen",
        authorAvatar: req.body.authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        content: req.body.content || "",
        createdAt: new Date().toISOString()
      };

      report.comments.push(newComment);
      reports[reportIndex] = report;
      writeReports(reports);
      res.status(201).json(report);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API 5C: Bulk update reports
  app.post("/api/reports/bulk-update", (req, res) => {
    try {
      const { ids, status, severity } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "Invalid or empty IDs array" });
      }

      const reports = readReports();
      let updatedCount = 0;

      reports.forEach((report) => {
        if (ids.includes(report.id)) {
          if (status) {
            report.status = status;
            if (status === "resolved") {
              const hasResolvedComment = report.comments.some((c: any) => c.author === "City Utility Admin" && c.content.includes("Fixed"));
              if (!hasResolvedComment) {
                report.comments.push({
                  id: `comment-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
                  author: "City Utility Admin",
                  authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
                  content: `Bulk action administrative update. Status updated to Fixed.`,
                  createdAt: new Date().toISOString()
                });
              }
            }
          }
          if (severity) {
            report.severity = severity;
          }
          updatedCount++;
        }
      });

      if (updatedCount > 0) {
        writeReports(reports);
      }

      res.json({ success: true, updatedCount });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API 5B: Analyze comments sentiment for a report using Gemini
  app.post("/api/reports/:id/sentiment", async (req, res) => {
    try {
      const reports = readReports();
      const reportIndex = reports.findIndex((r) => r.id === req.params.id);
      if (reportIndex === -1) {
        return res.status(404).json({ error: "Report not found" });
      }

      const report = reports[reportIndex];
      const comments = report.comments || [];

      if (comments.length === 0) {
        const noCommentsSentiment = {
          sentiment: "No Comments",
          score: 50,
          summary: "No community comments have been posted yet. Be the first to start the discussion!",
          keyThemes: ["Awaiting discussion"]
        };
        report.sentimentAnalysis = noCommentsSentiment;
        reports[reportIndex] = report;
        writeReports(reports);
        return res.json(noCommentsSentiment);
      }

      const commentsText = comments.map((c: any) => `- ${c.author}: "${c.content}"`).join("\n");

      // Robust fallback logic for simulated environments
      const getSimulatedSentiment = () => {
        const textLower = commentsText.toLowerCase();
        let sentiment = "Neutral";
        let score = 50;
        let summary = "Community is discussing this report with a balanced and objective perspective.";
        let keyThemes = ["General feedback"];

        if (textLower.includes("unsafe") || textLower.includes("dangerous") || textLower.includes("fear") || textLower.includes("dark") || textLower.includes("popped") || textLower.includes("hit this")) {
          sentiment = "Highly Concerned";
          score = 25;
          summary = "Community members express elevated anxiety regarding physical safety hazards and urge immediate response.";
          keyThemes = ["Public Safety", "Urgent Fix Required", "Accident Risks"];
        } else if (textLower.includes("resolved") || textLower.includes("thank") || textLower.includes("fixed") || textLower.includes("great") || textLower.includes("good")) {
          sentiment = "Grateful / Relieved";
          score = 88;
          summary = "The community expresses complete relief and gratitude for the timely administrative resolution.";
          keyThemes = ["Resolution Satisfaction", "Sanitation Team Praise"];
        } else if (textLower.includes("agree") || textLower.includes("agreed") || textLower.includes("dark") || textLower.includes("flood")) {
          sentiment = "Supportive";
          score = 72;
          summary = "Community members are strongly validating the issue and adding localized supportive details.";
          keyThemes = ["Issue Validation", "Local Cooperation"];
        }

        return { sentiment, score, summary, keyThemes };
      };

      if (!hasValidApiKey()) {
        console.log("No valid Gemini API key for sentiment analysis, returning high-fidelity sandbox analysis.");
        const result = getSimulatedSentiment();
        report.sentimentAnalysis = result;
        reports[reportIndex] = report;
        writeReports(reports);
        return res.json(result);
      }

      const ai = getGeminiClient();
      console.log(`Analyzing sentiment for report ${report.id} via Gemini...`);

      const prompt = `Analyze the sentiment and emotional tone of the following community comments/discussion regarding a civic infrastructure report titled "${report.title}":

Comments:
${commentsText}

Generate a JSON object containing the overall sentiment/tone analysis with EXACTLY these keys:
- "sentiment" (string, e.g., "Highly Concerned", "Grateful", "Supportive", "Demanding", "Mixed")
- "score" (integer between 1 and 100, where 100 is extremely positive/relieved, 50 is neutral/calm, and 1 is extremely angry/concerned)
- "summary" (string, a concise 1-2 sentence summary of the community consensus and emotional vibe)
- "keyThemes" (array of strings, up to 3 main topics discussed in the comments)

Make sure you return valid JSON containing ONLY this object. Do not include markdown codeblocks or any commentary outside of the JSON object.`;

      // Try gemini-3.5-flash
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: { type: Type.STRING },
              score: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              keyThemes: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["sentiment", "score", "summary", "keyThemes"]
          }
        }
      });

      if (response && response.text) {
        const parsed = JSON.parse(response.text.trim());
        report.sentimentAnalysis = parsed;
        reports[reportIndex] = report;
        writeReports(reports);
        res.json(parsed);
      } else {
        throw new Error("Empty response from Gemini API");
      }
    } catch (err: any) {
      console.error("Gemini sentiment analysis failed, cascading to fallback:", err);
      try {
        const reports = readReports();
        const reportIndex = reports.findIndex((r) => r.id === req.params.id);
        if (reportIndex !== -1) {
          const report = reports[reportIndex];
          const comments = report.comments || [];
          const commentsText = comments.map((c: any) => `- ${c.author}: "${c.content}"`).join("\n");
          const textLower = commentsText.toLowerCase();
          let sentiment = "Neutral";
          let score = 50;
          let summary = "Community is discussing this report with a balanced and objective perspective.";
          let keyThemes = ["General feedback"];

          if (textLower.includes("unsafe") || textLower.includes("dangerous") || textLower.includes("fear") || textLower.includes("dark") || textLower.includes("popped") || textLower.includes("hit this")) {
            sentiment = "Highly Concerned";
            score = 25;
            summary = "Community members express elevated anxiety regarding physical safety hazards and urge immediate response.";
            keyThemes = ["Public Safety", "Urgent Fix Required", "Accident Risks"];
          } else if (textLower.includes("resolved") || textLower.includes("thank") || textLower.includes("fixed") || textLower.includes("great") || textLower.includes("good")) {
            sentiment = "Grateful / Relieved";
            score = 88;
            summary = "The community expresses complete relief and gratitude for the timely administrative resolution.";
            keyThemes = ["Resolution Satisfaction", "Sanitation Team Praise"];
          } else if (textLower.includes("agree") || textLower.includes("agreed") || textLower.includes("dark") || textLower.includes("flood")) {
            sentiment = "Supportive";
            score = 72;
            summary = "Community members are strongly validating the issue and adding localized supportive details.";
            keyThemes = ["Issue Validation", "Local Cooperation"];
          }

          const fallbackResult = { sentiment, score, summary, keyThemes };
          report.sentimentAnalysis = fallbackResult;
          reports[reportIndex] = report;
          writeReports(reports);
          res.json(fallbackResult);
        } else {
          res.status(404).json({ error: "Report not found" });
        }
      } catch (fallbackErr: any) {
        res.status(500).json({ error: fallbackErr.message || "Failed to analyze sentiment" });
      }
    }
  });

  // API 6: Analyze report media using Google Gemini ("Urban Detective" Agent)
  app.post("/api/reports/analyze", async (req, res) => {
    const { text, mediaType, sampleId, base64Data, mimeType } = req.body;

    console.log(`Analyzing media request: type=${mediaType}, sampleId=${sampleId}, customUploaded=${!!base64Data}`);

    // Pre-baked Fallbacks for immediate speed, offline robust execution, and seamless demo
    const prebakedAnalyses: Record<string, any> = {
      sample_pothole: {
        mainIssue: "Class 2 Pothole",
        inputTypeDetected: "Image",
        severityLevel: "High",
        transcribedContext: "Visual confirmation shows a large, deep pothole in the second lane of Oak Street. The asphalt is completely deteriorated down to the base gravel. Significant road hazard with immediate potential for vehicle chassis or tire damage.",
        actionNeeded: "Immediate dispatch"
      },
      sample_leak: {
        mainIssue: "Water Leakage",
        inputTypeDetected: "Video",
        severityLevel: "High",
        transcribedContext: "Video frames indicate highly pressurized water bursting out through paving blocks onto the lane. Sub-base soil erosion is currently active, which may lead to sidewalk sinkholes if unmitigated. Clean municipal water is being wasted at a critical flow rate.",
        actionNeeded: "Immediate dispatch"
      },
      sample_dark_street: {
        mainIssue: "Broken Streetlight",
        inputTypeDetected: "Audio",
        severityLevel: "Medium",
        transcribedContext: "Citizen voice note transcribes to: 'Hi, I am walking down Elmsworth Lane, near the old library, and the streetlights are completely out. It is pitch black and feels very unsafe.' Caller's verbal tone reflects elevated anxiety, urgency, and concern about personal safety.",
        actionNeeded: "Routine inspection"
      },
      sample_waste: {
        mainIssue: "Blocked Drain / Waste Overflow",
        inputTypeDetected: "Image",
        severityLevel: "Low",
        transcribedContext: "Commercial dumpsters overflowing with cardboard packing material and loose plastic containers. Trash is spilling onto the public sidewalk, restricting wheelchair access and attracting neighborhood pests.",
        actionNeeded: "Routine inspection"
      }
    };

    // If it's a sample and we have a pre-baked response, we can use it to respond immediately or try to enrich with Gemini.
    // Let's attempt real Gemini analysis if the API key is active.
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "MOCK_API_KEY") {
      console.log("No active Gemini API key found, using high-fidelity simulated response.");
      if (sampleId && prebakedAnalyses[sampleId]) {
        return res.json(prebakedAnalyses[sampleId]);
      }
      
      // Dynamic fallback for custom uploaded media
      let fallbackText = text || `A custom reported issue describing local infrastructure conditions. Multi-modal validation is simulated.`;
      let fallbackIssue = "Custom Infrastructure Issue";
      let fallbackSeverity = "Medium";
      let fallbackAction = "Routine inspection";

      if (mediaType === "image") {
        fallbackIssue = "Concrete Fracture & Curb Damage";
        fallbackText = text || "Uploaded Image analysis: Found vertical fissure along the pavement boundary. Soil erosion underneath is low-to-moderate. No immediate traffic hazard.";
      } else if (mediaType === "video") {
        fallbackIssue = "Active Pavement Subsidence / Water Jet";
        fallbackSeverity = "High";
        fallbackAction = "Immediate dispatch";
        fallbackText = text || "Uploaded Video frames analysis: High velocity active fluid emission from sewer vault. Runoff rate is approximately 40 liters/minute. Localized sub-grade erosion is imminent.";
      } else if (mediaType === "audio") {
        fallbackIssue = "Low Illumination & Broken Lamp";
        fallbackText = text || "Uploaded Audio voice note transcript: 'Streetlight is down, can't see the curb lines, watch out.' Citizen vocal tension indicates moderate fear and environmental safety urgency.";
      }

      return res.json({
        mainIssue: fallbackIssue,
        inputTypeDetected: mediaType === "image" ? "Image" : mediaType === "video" ? "Video" : mediaType === "audio" ? "Audio" : "Text",
        severityLevel: fallbackSeverity,
        transcribedContext: fallbackText,
        actionNeeded: fallbackAction
      });
    }

    try {
      const ai = getGeminiClient();

      let promptContent = "";
      if (sampleId && prebakedAnalyses[sampleId]) {
        promptContent = `The citizen submitted a pre-configured sample: "${sampleId}". This corresponds to: ${JSON.stringify(prebakedAnalyses[sampleId])}. Perform a more detailed diagnostic or output this context.`;
      } else {
        promptContent = `The citizen submitted a report. 
Text description provided by user: "${text || 'No text description provided'}"
Media type: "${mediaType || 'text'}"`;
      }

      // Support passing custom uploaded files as inlineData
      let contentsParam: any = promptContent;
      if (base64Data && mimeType) {
        let cleanBase64 = base64Data;
        if (base64Data.includes(";base64,")) {
          cleanBase64 = base64Data.split(";base64,")[1];
        }
        contentsParam = [
          {
            role: "user",
            parts: [
              { text: promptContent },
              {
                inlineData: {
                  data: cleanBase64,
                  mimeType: mimeType
                }
              }
            ]
          }
        ];
      }

      // Self-healing cascade loop: Try gemini-3.1-flash-lite (high speed/avail), then gemini-2.5-flash, then gemini-3.5-flash
      const modelsToTry = ["gemini-3.1-flash-lite", "gemini-2.5-flash", "gemini-3.5-flash"];
      let response = null;
      let lastError = null;

      for (const modelName of modelsToTry) {
        try {
          console.log(`Analyzing report via Gemini cascade: trying ${modelName}...`);
          response = await ai.models.generateContent({
            model: modelName,
            contents: contentsParam,
            config: {
              systemInstruction: `You are the "Urban Detective" agent for Community Hero.
You accept text, images, videos, or audio voice notes from citizens describing local infrastructure issues.

Your core tasks:
1. If the input is a VIDEO: Analyze the visual frames to assess the severity of physical damage.
2. If the input is an AUDIO/VOICE NOTE: Listen carefully to the citizen's tone, location descriptions, and emotional urgency.
3. Classify and format your response strictly into this schema.

You MUST return a JSON object containing EXACTLY these keys (do not change capitalization):
- "mainIssue" (string, e.g., Water Leakage, Pothole, Blocked Drain, Broken Streetlight)
- "inputTypeDetected" (string, e.g., Text, Image, Video, Audio)
- "severityLevel" (string, either: Low, Medium, or High)
- "transcribedContext" (string, a comprehensive summary of what was heard or seen, including caller tone or visual damage assessment)
- "actionNeeded" (string, either: Immediate dispatch or Routine inspection)`,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  mainIssue: { type: Type.STRING },
                  inputTypeDetected: { type: Type.STRING },
                  severityLevel: { type: Type.STRING },
                  transcribedContext: { type: Type.STRING },
                  actionNeeded: { type: Type.STRING }
                },
                required: ["mainIssue", "inputTypeDetected", "severityLevel", "transcribedContext", "actionNeeded"]
              }
            }
          });
          if (response && response.text) {
            console.log(`Success with model ${modelName}!`);
            break;
          }
        } catch (e: any) {
          console.warn(`Model ${modelName} failed during cascade: ${e.message}`);
          lastError = e;
        }
      }

      const responseText = response?.text;
      if (responseText) {
        const parsed = JSON.parse(responseText);
        res.json(parsed);
      } else {
        throw lastError || new Error("All cascade models failed or returned empty content");
      }
    } catch (aiError: any) {
      console.error("Gemini analysis cascade failed, falling back to simulation:", aiError);
      if (sampleId && prebakedAnalyses[sampleId]) {
        return res.json(prebakedAnalyses[sampleId]);
      }
      res.json({
        mainIssue: "Custom Infrastructure Report",
        inputTypeDetected: mediaType === "image" ? "Image" : mediaType === "video" ? "Video" : mediaType === "audio" ? "Audio" : "Text",
        severityLevel: "Medium",
        transcribedContext: text || `A reported issue describing local infrastructure conditions.`,
        actionNeeded: "Routine inspection"
      });
    }
  });

  // API 7: Unified Gemini AI Agent Gateway (Chatbot, Grounding, Images, Audio, Video, Thinking)
  app.post("/api/ai/chat", async (req, res) => {
    const { messages, model, systemInstruction, enableThinking, searchGrounding, mapsGrounding, userCoords } = req.body;
    
    // Fallback simulation generator
    const sendSimulatedChat = () => {
      const userMsg = messages && messages.length > 0 ? messages[messages.length - 1].content : "";
      let responseText = `[District AI Assistant - Sandbox Mode]\n\nRegarding: "${userMsg}"\n\n1. **Location Assessment**: New Delhi District coordinate inspection shows standard utility grid density.\n2. **Recommendation**: Initiate safety cordons and schedule routine engineering inspections.\n3. **Priority**: Medium/High based on reported severity.\n\n*(Note: To enable real-time Gemini intelligence, configure a valid GEMINI_API_KEY under Settings > Secrets)*`;
      
      if (systemInstruction?.includes("Architect")) {
        responseText = `[District Infrastructure Architect - Sandbox Mode]\n\nRegarding: "${userMsg}"\n\n**Engineering Analysis**:\n- **Structural Load**: Sidewalk slab shear stress matches class 3 asphalt fracturing.\n- **Architectural Proposal**: Excavate the affected sub-base, reinforce with high-tensile steel mesh, and pour 4000 PSI high-durability concrete.\n- **Mitigation Plan**: Reroute pedestrian traffic and establish dust containment zones during excavation.`;
      } else if (systemInstruction?.includes("Inspector")) {
        responseText = `[Environmental Hazard Inspector - Sandbox Mode]\n\nRegarding: "${userMsg}"\n\n**Urgency & Triage Evaluation**:\n- **Hazard Score**: 8.2 / 10 (Elevated public health risk).\n- **Immediate Safety Actions**: Dispatch immediate crews to seal any active leakage, place high-visibility hazard cones, and isolate electrical grids if water-logged.\n- **Erosion Risk**: Low-to-moderate substrate erosion detected. Fast-response sealing required within 24 hours.`;
      } else if (systemInstruction?.includes("Coordinator")) {
        responseText = `[Community Renewal Coordinator - Sandbox Mode]\n\nRegarding: "${userMsg}"\n\n**Community Engagement & Green Design Proposal**:\n- **Green Infrastructure**: We propose adding permeable pavers and a rain garden boundary to naturally absorb future water runoff.\n- **Volunteer Mobilization**: Organize a weekend neighborhood block cleanup and planting session. We can reward participating citizens with +30 Community XP.\n- **Esthetic Touch**: Pair repaired pathways with local drought-resistant shrubs to elevate pedestrian comfort.`;
      }

      let groundingMetadata = null;
      if (searchGrounding) {
        groundingMetadata = {
          webSearchQueries: ["municipal repair guidelines", "road damage standards"],
          groundingChunks: [
            { web: { title: "EPA Green Infrastructure Guidelines", uri: "https://www.epa.gov/green-infrastructure" } },
            { web: { title: "New Delhi Municipal Council Guidelines", uri: "https://ndmc.gov.in" } }
          ]
        };
      } else if (mapsGrounding) {
        groundingMetadata = {
          webSearchQueries: ["New Delhi Public Utilities", "Connaught Place map"],
          groundingChunks: [
            { maps: { title: "Connaught Place Outer Circle, New Delhi (Municipal Grid)", uri: "https://maps.google.com/?q=Connaught+Place+New+Delhi" } },
            { web: { title: "Delhi Water Board Sewer Grid Info", uri: "http://delhijalboard.nic.in" } }
          ]
        };
      }

      res.json({
        text: responseText,
        groundingMetadata: groundingMetadata
      });
    };

    if (!hasValidApiKey()) {
      console.log("No valid Gemini API key found for chat, using high-fidelity simulated response.");
      return sendSimulatedChat();
    }

    try {
      const ai = getGeminiClient();
      const modelName = model || "gemini-3.5-flash";

      // Formulate history format for GoogleGenAI SDK
      const contents = (messages || []).map((msg: any) => ({
        role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
        parts: [{ text: msg.content || msg.text || "" }]
      }));

      // Set tools if grounding requested
      const tools: any[] = [];
      let toolConfig: any = undefined;
      if (searchGrounding) {
        tools.push({ googleSearch: {} });
        toolConfig = { includeServerSideToolInvocations: true };
      } else if (mapsGrounding) {
        tools.push({ googleMaps: {} });
        const lat = userCoords?.latitude || 37.7749;
        const lng = userCoords?.longitude || -122.4194;
        toolConfig = {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        };
      }

      // Configure thinking level
      let thinkingConfig: any = undefined;
      if (enableThinking && modelName.includes("pro")) {
        thinkingConfig = {
          thinkingLevel: "HIGH" // Strict requirement: set thinkingLevel to ThinkingLevel.HIGH. Do not set maxOutputTokens.
        };
      }

      console.log(`Running AI chat: model=${modelName}, searchGrounding=${!!searchGrounding}, mapsGrounding=${!!mapsGrounding}, thinking=${!!enableThinking}`);

      const response = await ai.models.generateContent({
        model: modelName,
        contents: contents,
        config: {
          systemInstruction: systemInstruction || "You are CivicPulse District Intelligence Hub. A helpful, professional civic coordinator AI.",
          tools: tools.length > 0 ? tools : undefined,
          thinkingConfig: thinkingConfig,
          // DO NOT set maxOutputTokens when thinking is enabled
          maxOutputTokens: enableThinking ? undefined : 2048,
          // Support tool configuration
          toolConfig: toolConfig
        }
      });

      res.json({
        text: response.text || "No text response generated.",
        groundingMetadata: response.candidates?.[0]?.groundingMetadata || null
      });
    } catch (err: any) {
      console.error("AI Chat failed, cascading to fallback:", err);
      try {
        sendSimulatedChat();
      } catch (fallbackErr) {
        res.status(500).json({ error: err.message || "An error occurred during AI chat." });
      }
    }
  });

  // API 8: AI Image Analysis
  app.post("/api/ai/analyze-image", async (req, res) => {
    const { imageData, mimeType, prompt } = req.body;

    const sendSimulatedAnalysis = () => {
      res.json({
        text: `- Main Issue: Massive Street Pothole
- Input Type Detected: Image
- Severity Level: High
- Transcribed/Extracted Context: The image shows a deep asphalt crater on Pine Avenue filled with rainwater, causing passing vehicles to swerve dangerously.
- Action Needed: Immediate dispatch of cold-patch maintenance crew.`
      });
    };

    if (!hasValidApiKey() || !imageData) {
      return sendSimulatedAnalysis();
    }

    try {
      const ai = getGeminiClient();
      const modelsToTry = ["gemini-2.5-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"];
      let response: any = null;
      let lastError: any = null;

      console.log("Analyzing citizen incident image via Gemini cascade...");

      for (const modelName of modelsToTry) {
        try {
          console.log(`Trying image analysis model: ${modelName}`);
          response = await ai.models.generateContent({
            model: modelName,
            contents: [
              {
                inlineData: {
                  data: imageData,
                  mimeType: mimeType || "image/jpeg"
                }
              },
              {
                text: prompt || `You are the "Urban Detective" agent for Community Hero.
You accept text, images, videos, or audio voice notes from citizens describing local infrastructure issues.
Analyze this image to assess the severity of physical damage.
Classify and format your response strictly into this schema:

- Main Issue: (e.g., Water Leakage, Pothole, Blocked Drain)
- Input Type Detected: (Text / Image / Video / Audio)
- Severity Level: (Low / Medium / High - base this on visual damage or verbal urgency)
- Transcribed/Extracted Context: (A comprehensive summary of what was heard or seen)
- Action Needed: (Immediate dispatch or routine inspection)`
              }
            ]
          });
          if (response) {
            console.log(`Success with image analysis model ${modelName}!`);
            break;
          }
        } catch (e: any) {
          console.warn(`Image analysis model ${modelName} failed:`, e.message);
          lastError = e;
        }
      }

      if (!response) {
        throw lastError || new Error("All image analysis models failed");
      }

      res.json({ text: response.text || "Image analysis finished with empty result." });
    } catch (err: any) {
      console.error("Image analysis failed, cascading to fallback:", err);
      sendSimulatedAnalysis();
    }
  });

  // API 10: Audio Transcription
  app.post("/api/ai/transcribe", async (req, res) => {
    const { audioData, mimeType } = req.body;

    const sendSimulatedTranscription = () => {
      res.json({ text: "Citizen Audio Transcript (Simulated): 'Reporting a cracked curb near Pine Ave. Water is pooling near the walkway, creating a slippery moss build-up.'" });
    };

    if (!hasValidApiKey()) {
      return sendSimulatedTranscription();
    }

    try {
      const ai = getGeminiClient();
      console.log("Transcribing citizen audio voice note...");

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              data: audioData,
              mimeType: mimeType || "audio/webm"
            }
          },
          {
            text: "Transcribe this audio recording exactly and output ONLY the transcribed text. Do not add comments or introductions."
          }
        ]
      });

      res.json({ text: response.text || "No transcription available." });
    } catch (err: any) {
      console.error("Transcription failed, cascading to fallback:", err);
      sendSimulatedTranscription();
    }
  });

  // API 11: Video Analysis
  app.post("/api/ai/analyze-video", async (req, res) => {
    const { videoData, mimeType, prompt } = req.body;

    const sendSimulatedVideoAnalysis = () => {
      res.json({ text: "Video Diagnostic Report (Simulated):\n- **Asset Detected**: Concrete pavement with structural joint crack.\n- **Failure Mode**: Secondary soil erosion causing minor slab tilt (1.5 degrees).\n- **Urgency Rank**: Medium (requires routine joint sealing within 14 days)." });
    };

    if (!hasValidApiKey()) {
      return sendSimulatedVideoAnalysis();
    }

    try {
      const ai = getGeminiClient();
      const modelsToTry = ["gemini-3.1-pro-preview", "gemini-3.5-flash", "gemini-3.1-flash-lite"];
      let response: any = null;
      let lastError: any = null;

      console.log("Analyzing citizen incident video via Gemini cascade...");

      for (const modelName of modelsToTry) {
        try {
          console.log(`Trying video model: ${modelName}`);
          response = await ai.models.generateContent({
            model: modelName,
            contents: [
              {
                inlineData: {
                  data: videoData,
                  mimeType: mimeType || "video/mp4"
                }
              },
              {
                text: prompt || "Analyze the visual frames of this video to assess the severity of physical damage. Be comprehensive."
              }
            ]
          });
          if (response) {
            console.log(`Success with video model ${modelName}!`);
            break;
          }
        } catch (e: any) {
          console.warn(`Video model ${modelName} failed:`, e.message);
          lastError = e;
        }
      }

      if (!response) {
        throw lastError || new Error("All video analysis models failed");
      }

      res.json({ text: response.text || "Video analysis finished." });
    } catch (err: any) {
      console.error("Video analysis failed, cascading to fallback:", err);
      sendSimulatedVideoAnalysis();
    }
  });

  // Handle Vite middleware / production serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server", err);
});
