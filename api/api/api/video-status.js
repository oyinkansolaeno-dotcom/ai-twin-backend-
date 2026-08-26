// api/video-status.js
// Poll this with ?videoId=... every few seconds until status is "completed"

export default async function handler(req, res) {
  const { videoId } = req.query;

  if (!videoId) {
    return res.status(400).json({ error: "videoId is required" });
  }

  const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY;

  try {
    const statusRes = await fetch(
      `https://api.heygen.com/v1/video_status.get?video_id=${videoId}`,
      { headers: { "X-Api-Key": HEYGEN_API_KEY } }
    );

    const statusData = await statusRes.json();

    if (!statusRes.ok) {
      return res.status(statusRes.status).json({ error: statusData });
    }

    return res.status(200).json(statusData.data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
