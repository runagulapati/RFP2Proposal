import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import pdf from "pdf-parse";
import PDFDocument from "pdfkit";
import OpenAI from "openai";

const app = express();
const upload = multer({ dest: "uploads/" });
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(cors());
app.use(express.json());

app.post("/process", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = req.file.path;
    const fileBuffer = fs.readFileSync(filePath);
    const pdfData = await pdf(fileBuffer);
    const fileText = pdfData.text;

    const userPrompt = req.body.prompt || "";

    const systemInstructions = `
      You are an assistant that takes a PDF document and user instructions.
      Rewrite, summarize, or modify the PDF content according to the user's prompt.
      Respond with clear formatted text for a new PDF.
    `;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemInstructions },
        { role: "user", content: `User prompt: ${userPrompt}\n\nPDF content:\n${fileText}` }
      ]
    });

    const outputText = completion.choices[0]?.message?.content || "No output generated.";

    console.log("Output text for PDF:", outputText);

    const doc = new PDFDocument();
    const chunks = [];

    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => {
      const result = Buffer.concat(chunks);
      res.setHeader("Content-Disposition", "attachment; filename=output.pdf");
      res.setHeader("Content-Type", "application/pdf");
      res.send(result);
    });

    doc.fontSize(12).text(outputText || "No output generated.", { align: "left" });
    doc.end();

    fs.unlinkSync(filePath);

  } catch (err) {
    console.error("Error processing PDF:", err);
    res.status(500).json({ error: "Failed to process PDF" });
  }
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
