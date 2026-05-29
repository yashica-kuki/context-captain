import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// Safely load the bare npm module
const { YoutubeTranscript } = require('youtube-transcript');

export async function getYouTubeTranscript(videoUrl) {
  try {
    if (!videoUrl) return "No active YouTube link target provided.";
    const videoIdMatch = videoUrl.match(/(?:v=|\/)([0-9A-Za-z_-]{11})/);
    if (!videoIdMatch) return "Could not parse a valid YouTube Video ID.";

    const videoId = videoIdMatch[1];
    const rawTranscript = await YoutubeTranscript.fetchTranscript(videoId);
    return rawTranscript.map(item => item.text).join(' ');
  } catch (error) {
    return `Transcript unavailable: ${error.message}`;
  }
}