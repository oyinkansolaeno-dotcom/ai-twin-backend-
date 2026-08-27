// api/generate-video.js
// This runs on Vercel's server — your HeyGen key never reaches the browser.

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST" });
  }

  const { avatarId, voiceId, script } = req.body;

  if (!script || !avatarId || !voiceId) {
    return res.status(400).json({ error: "avatarId, voiceId, and script are required" });
  }

  const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY;

  try {
    const createRes = await fetch("https://api.heygen.com/v2/video/generate", {
      method: "POST",
      headers: {
        "X-Api-Key": HEYGEN_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        video_inputs: [
          {
            character: {
              type: "avatar",
              avatar_id: avatarId,
              avatar_style: "normal",
            },
            voice: {
              type: "text",
              input_text: script,
              voice_id: voiceId,
            },
          },
        ],
        dimension: { width: 720, height: 1280 },
      }),
    });

    const createData = await createRes.json();

    if (!createRes.ok) {
      return res.status(createRes.status).json({ error: createData });
    }

    const videoId = createData.data.video_id;

    return res.status(200).json({ videoId, status: "processing" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
  
