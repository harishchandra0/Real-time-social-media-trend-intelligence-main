import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const hashtagsList = [
  '#AI', '#Technology', '#Cricket', '#Sports', 
  '#Movies', '#Gaming', '#Education', '#Business'
];

const platformsList = ['Twitter', 'Instagram', 'LinkedIn', 'Facebook'];

const postTemplates = {
  '#AI': {
    Positive: [
      "AI is changing the future of software engineering and automation!",
      "New AI tools are becoming super popular among developers worldwide.",
      "Artificial Intelligence models are accelerating cancer research and healthcare.",
      "Autonomous AI agents are handling complex data pipelines seamlessly.",
      "The growth of generative AI is opening massive new career opportunities!"
    ],
    Neutral: [
      "Artificial Intelligence is trending today across all social platforms.",
      "Discussion on AI governance and international safety benchmarks continues.",
      "Companies are reviewing AI infrastructure deployment costs for Q3.",
      "Machine learning researchers published a paper on transformer attention layers.",
      "AI models require high computing power and data center infrastructure."
    ],
    Negative: [
      "AI technology is becoming difficult to understand and regulate.",
      "Concerns grow over deepfakes and automated misinformation campaigns.",
      "High GPU costs are limiting small startups from training custom AI models.",
      "AI hallucinations cause occasional inaccuracy in automated customer service.",
      "Job displacement fears increase as companies automate repetitive workflows."
    ]
  },
  '#Technology': {
    Positive: [
      "Quantum computing milestone achieved with unprecedented error correction!",
      "5G expansion reaches rural communities improving global connectivity.",
      "Clean energy microgrids are powering smart cities zero carbon footprint.",
      "Biotech breakthroughs enable early detection of genetic health risks.",
      "New semiconductor fabrication plant opens boosting global chip supply."
    ],
    Neutral: [
      "Annual tech summit unveils roadmap for next-generation hardware.",
      "Developers compare cloud architecture patterns between AWS and Azure.",
      "Operating system security patch released for cross-platform devices.",
      "Tech industry earnings report shows steady hardware sales growth.",
      "Open source software maintenance gains increased corporate sponsorship."
    ],
    Negative: [
      "Data breach exposes unencrypted user credentials across legacy servers.",
      "Global supply chain delays impact delivery of consumer electronics.",
      "Software bug in firmware update causes temporary service outage.",
      "Monopoly concerns raised over big tech acquisitions of AI startups.",
      "Cyber security threats increase targeting cloud storage buckets."
    ]
  },
  '#Cricket': {
    Positive: [
      "What an unbelievable century in the final over! Absolute masterclass!",
      "Sensational bowling spell leading the national team to a historic victory!",
      "Young cricket prodigy scores consecutive 50s breaking tournament record.",
      "Incredible catches in the outfield turn the match around in epic fashion!",
      "Fans celebrate world cup series win with fireworks across the country!"
    ],
    Neutral: [
      "Match tossed: team captain decides to bowl first under cloudy conditions.",
      "Umpires review runout decision using third umpire ball-tracking technology.",
      "Stadium pitch report indicates good bounce for fast bowlers in first session.",
      "Tournament schedule announced for upcoming international bilateral series.",
      "Cricket board announces revised player central contracts for next season."
    ],
    Negative: [
      "Disappointing batting collapse leaves team short of competitive target.",
      "Key fast bowler ruled out of series due to hamstring injury.",
      "Rain interrupts crucial knockout match ruining spectator experience.",
      "Poor fielding mistakes cost team victory in tight close finish.",
      "Controversial leg-before decision sparks debate among commentators."
    ]
  },
  '#Sports': {
    Positive: [
      "World record broken in 100m athletics sprint! Pure athletic greatness!",
      "Championship final decided in thrilling overtime sudden-death goal!",
      "Olympic gold medalist inspires millions of young grassroots athletes.",
      "Team spirit and relentless training lead to miraculous comeback win!",
      "Sports academy launches scholarship program for underprivileged youth."
    ],
    Neutral: [
      "Pre-season training camp begins for top league football clubs.",
      "Sports analytics firm publishes study on player fatigue metrics.",
      "Broadcasting rights contract signed for upcoming sports season.",
      "Stadium renovated with upgraded seating and digital scoreboard displays.",
      "Athletic commission reviews updated anti-doping protocol standards."
    ],
    Negative: [
      "Favorite athlete sidelined for remainder of season following knee injury.",
      "Team management faces backlash after consecutive heavy defeats.",
      "Ticket prices surge making live stadium matches unaffordable for fans.",
      "Game postponed due to severe thunderstorm conditions near venue.",
      "Referee controversy overshadows competitive match result."
    ]
  },
  '#Movies': {
    Positive: [
      "Blockbuster movie breaks international box office records on opening weekend!",
      "Visually stunning cinematography paired with a breathtaking soundtrack!",
      "Actor delivers Oscar-worthy performance in emotional drama masterpiece.",
      "Director's cut revives classic sci-fi franchise with glowing fan reviews!",
      "Film festival winner receives 10-minute standing ovation at premiere."
    ],
    Neutral: [
      "Official trailer released for highly anticipated winter theatrical release.",
      "Film studio announces casting lineup for upcoming superhero reboot.",
      "Box office tracking predicts strong opening weekend ticket sales.",
      "Behind-the-scenes documentary showcases stunt choreography design.",
      "Streaming platform acquires global distribution rights for indie film."
    ],
    Negative: [
      "Poor script writing and weak plot pacing ruin high-budget movie.",
      "Movie receives mixed reviews from critics complaining of excessive CGI.",
      "Film production delayed due to budget overruns and script rewrites.",
      "Sequel fails to capture the magic of original cult classic hit.",
      "Box office flop loses millions after disappointing opening weekend."
    ]
  },
  '#Gaming': {
    Positive: [
      "Next-gen RPG masterpiece sets new benchmark for open-world gaming!",
      "Esports tournament grand finals draw over 5 million concurrent viewers!",
      "Game studio releases free content expansion with massive graphical updates.",
      "Indie game developer hits 1 million sales within 48 hours of launch!",
      "Cross-platform multiplayer update connects friends across PC and consoles!"
    ],
    Neutral: [
      "Patch notes 1.04 released balancing weapon damage and skill cooldowns.",
      "Gaming hardware manufacturer announces handheld console specs.",
      "Beta testing server opened for registered community players.",
      "Game engine update introduces improved real-time ray tracing support.",
      "Esports team announces new roster lineup for upcoming global championship."
    ],
    Negative: [
      "Server crash on launch day prevents thousands of players from logging in.",
      "Aggressive microtransactions and pay-to-win mechanics ruin competitive game.",
      "Game delayed by 6 months for bug fixing and performance optimization.",
      "Unoptimized PC port suffers severe frame drops and stuttering issues.",
      "Cheating and hacker infestation ruin ranked matchmaking ladder experience."
    ]
  },
  '#Education': {
    Positive: [
      "Interactive STEM learning platform makes coding accessible to millions!",
      "University researchers develop low-cost solar water purification kit.",
      "Scholarship program awards full tuition to 500 promising students.",
      "Innovative teaching methods improve student reading scores significantly.",
      "Online university degree program expands international student access!"
    ],
    Neutral: [
      "Education board announces updated curriculum guidelines for high schools.",
      "Standardized test scores published for academic year evaluation.",
      "University library completes digitization of historical research archives.",
      "Educational conference brings together teachers to share best practices.",
      "EdTech startup raises series A funding for adaptive learning software."
    ],
    Negative: [
      "Rising tuition costs increase student debt burden across universities.",
      "Shortage of qualified science and math teachers affects rural schools.",
      "Outdated school infrastructure requires urgent maintenance funding.",
      "Standardized testing pressure creates stress among high school students.",
      "Digital divide limits rural students from accessing online learning tools."
    ]
  },
  '#Business': {
    Positive: [
      "Startup achieves unicorn status after raising $100M in Series B funding!",
      "Quarterly earnings report exceeds market expectations driven by export sales.",
      "Green energy venture creates 5,000 new high-paying manufacturing jobs.",
      "E-commerce platform expands operations to 20 new international markets.",
      "Company announces employee profit-sharing bonus after record annual revenue!"
    ],
    Neutral: [
      "Central bank maintains interest rates steady during quarterly monetary policy.",
      "Stock market index trades flat as investors await quarterly GDP figures.",
      "Corporate merger subject to regulatory antitrust approval review.",
      "Supply chain logistics firm adopts automated inventory tracking systems.",
      "Annual shareholder meeting votes on proposed board director elections."
    ],
    Negative: [
      "Inflation pressures increase operational costs for small business owners.",
      "Company announces restructuring plan leading to corporate workforce cuts.",
      "Stock price drops following missed revenue guidance in quarterly report.",
      "Commercial real estate vacancy rates hit record highs in major cities.",
      "Supply chain bottleneck causes inventory delays for retail businesses."
    ]
  }
};

export const generateCSVDataset = (recordCount = 1000) => {
  const records = [];
  const startDate = new Date('2026-01-01');
  const endDate = new Date('2026-08-31');
  const timeSpan = endDate.getTime() - startDate.getTime();

  for (let i = 0; i < recordCount; i++) {
    // Random Date
    const randomTime = startDate.getTime() + Math.random() * timeSpan;
    const dateObj = new Date(randomTime);
    const dateStr = dateObj.toISOString().slice(0, 10);

    // Random Hashtag & Sentiment
    const tag = hashtagsList[Math.floor(Math.random() * hashtagsList.length)];
    const sentiments = ['Positive', 'Positive', 'Neutral', 'Negative']; // Weighted slightly positive
    const sentiment = sentiments[Math.floor(Math.random() * sentiments.length)];

    // Post Text from Template
    const templates = postTemplates[tag][sentiment];
    const text = templates[Math.floor(Math.random() * templates.length)];

    // Realistic Engagements
    const baseLikes = sentiment === 'Positive' ? 250 : sentiment === 'Neutral' ? 120 : 60;
    const likes = Math.max(10, Math.floor(baseLikes + Math.random() * 800));
    const comments = Math.max(2, Math.floor(likes * (0.1 + Math.random() * 0.2)));
    const shares = Math.max(1, Math.floor(likes * (0.05 + Math.random() * 0.15)));
    const platform = platformsList[Math.floor(Math.random() * platformsList.length)];

    records.push({ date: dateStr, text, hashtag: tag, likes, comments, shares, platform, sentiment });
  }

  // Sort by date
  records.sort((a, b) => new Date(a.date) - new Date(b.date));

  // Generate CSV text
  const headers = ['date', 'text', 'hashtag', 'likes', 'comments', 'shares', 'platform', 'sentiment'];
  const csvLines = [headers.join(',')];

  records.forEach(r => {
    const safeText = `"${r.text.replace(/"/g, '""')}"`;
    csvLines.push(`${r.date},${safeText},${r.hashtag},${r.likes},${r.comments},${r.shares},${r.platform},${r.sentiment}`);
  });

  return csvLines.join('\n');
};

// Generate 1,000 record dataset CSV file in server/uploads/ and client/public/
const csvData = generateCSVDataset(1000);

const uploadsPath = path.join(__dirname, '../uploads/social_media_trend_dataset.csv');
const clientPublicPath = path.join(__dirname, '../../client/public/social_media_trend_dataset.csv');

fs.mkdirSync(path.dirname(uploadsPath), { recursive: true });
fs.writeFileSync(uploadsPath, csvData, 'utf8');

try {
  fs.mkdirSync(path.dirname(clientPublicPath), { recursive: true });
  fs.writeFileSync(clientPublicPath, csvData, 'utf8');
} catch (e) {}

console.log(`✅ Successfully generated 1,000 record dataset CSV!`);
console.log(`📁 File saved to: ${uploadsPath}`);
