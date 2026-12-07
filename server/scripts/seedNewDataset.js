import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { processCSVData } from '../services/csvAnalysisService.js';
import { connectDB } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const seedDataset = async () => {
  await connectDB();
  const filePath = path.join(__dirname, '../uploads/social_media_trend_dataset.csv');
  const csvText = fs.readFileSync(filePath, 'utf8');

  console.log(`⏳ Ingesting 1,280 social media posts dataset into database...`);
  const result = await processCSVData({ csvText, fileName: 'social_media_trend_dataset.csv' });
  console.log(`✅ CSV Dataset Processed Successfully!`);
  console.log(`📊 Total Ingested Posts: ${result.totalRecords}`);
  console.log(`🔥 Extracted Hashtags: ${result.extractedHashtagsCount}`);
  console.log(`🤖 Sentiment Breakdown:`, result.sentimentSummary);
  process.exit(0);
};

seedDataset();
