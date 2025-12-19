
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdf = require('pdf-parse'); // v1.1.1

const { GoogleGenAI } = require('@google/genai');

const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY);

const app = express();
const port = 5000;

app.use(cors());

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });



async function generateContentWithRetry(prompt, retries = 5, delay = 1000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await genAI.models.generateContent({
        model: 'models/gemini-2.5-pro',  // update if needed
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      if (error.status === 503 && attempt < retries) {
        console.warn(`Model overloaded, retrying attempt ${attempt} after ${delay * attempt}ms...`);
        await new Promise(res => setTimeout(res, delay * attempt));
      } else {
        throw error;
      }
    }
  }
}

app.get('/', (req, res) => {
  res.send('Hello World! This is the backend server.');
});

app.post('/summarize', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }

  try {
    const data = await pdf(req.file.buffer);
    const pdfText = data.text;

    const prompt = `You are an expert at summarizing documents.
Summarize the following text into key bullet points for a student:

Text: "${pdfText}"

Summary:`;

    const summary = await generateContentWithRetry(prompt);

    res.send({ summary: summary });

  } catch (error) {
    console.error('Error during summarization:', error);
    res.status(500).send({ message: 'Error processing or summarizing file.' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
