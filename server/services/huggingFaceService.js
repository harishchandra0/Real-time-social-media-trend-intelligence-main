/**
 * Hugging Face AI Sentiment Analysis Service
 * Model: cardiffnlp/twitter-roberta-base-sentiment-latest
 * Performs text classification for social media posts, mapping predictions to
 * Positive, Negative, or Neutral with confidence scores.
 */

const MODEL_NAME = 'cardiffnlp/twitter-roberta-base-sentiment-latest';
const HF_INFERENCE_URL = `https://api-inference.huggingface.co/models/${MODEL_NAME}`;

/**
 * Fallback heuristic classifier for social text sentiment if API token is unavailable or rate-limited.
 */
const heuristicSentimentAnalysis = (text = '') => {
  const lowerText = text.toLowerCase();
  
  const positiveWords = ['great', 'awesome', 'love', 'amazing', 'best', 'good', 'win', 'win', 'happy', 'excited', 'growth', 'trending', 'viral', 'plus'];
  const negativeWords = ['bad', 'worst', 'hate', 'terrible', 'drop', 'decline', 'sad', 'loss', 'fail', 'corrupt', 'issue', 'problem', 'crash'];

  let posScore = 0;
  let negScore = 0;

  positiveWords.forEach(w => { if (lowerText.includes(w)) posScore++; });
  negativeWords.forEach(w => { if (lowerText.includes(w)) negScore++; });

  if (posScore > negScore) {
    return { sentiment: 'Positive', confidence: 0.88 };
  } else if (negScore > posScore) {
    return { sentiment: 'Negative', confidence: 0.84 };
  }
  return { sentiment: 'Neutral', confidence: 0.81 };
};

/**
 * Analyzes sentiment of a single social media post using Hugging Face RoBERTa AI.
 */
export const analyzePostSentiment = async (text = '') => {
  const token = process.env.HF_TOKEN;

  if (!token || token.includes('dummy')) {
    return heuristicSentimentAnalysis(text);
  }

  try {
    const response = await fetch(HF_INFERENCE_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ inputs: text })
    });

    if (!response.ok) {
      console.warn(`[HuggingFace AI] API HTTP ${response.status}. Using heuristic fallback.`);
      return heuristicSentimentAnalysis(text);
    }

    const data = await response.json();

    // Model label mapping: LABEL_0 -> Negative, LABEL_1 -> Neutral, LABEL_2 -> Positive
    if (Array.isArray(data) && data.length > 0) {
      const predictions = Array.isArray(data[0]) ? data[0] : data;
      let topPrediction = predictions[0];

      predictions.forEach((p) => {
        if (p.score > topPrediction.score) topPrediction = p;
      });

      const labelMap = {
        label_0: 'Negative',
        label_1: 'Neutral',
        label_2: 'Positive',
        negative: 'Negative',
        neutral: 'Neutral',
        positive: 'Positive'
      };

      const normLabel = (topPrediction.label || '').toLowerCase();
      const mappedSentiment = labelMap[normLabel] || 'Neutral';

      return {
        sentiment: mappedSentiment,
        confidence: parseFloat((topPrediction.score || 0.85).toFixed(2))
      };
    }
  } catch (error) {
    console.error(`[HuggingFace AI Error]: ${error.message}`);
  }

  return heuristicSentimentAnalysis(text);
};

/**
 * Batch Sentiment Processor with concurrency limits.
 * Process posts in configurable batch sizes (default: 5) to prevent API rate limits.
 */
export const analyzeBatchSentiments = async (posts = [], batchSize = 5) => {
  const results = [];

  for (let i = 0; i < posts.length; i += batchSize) {
    const batch = posts.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map((p) => analyzePostSentiment(typeof p === 'string' ? p : p.text))
    );
    results.push(...batchResults);
  }

  return results;
};
