import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import path from "path";

const BASE_URL = "https://api.clothsyai.fabricvton.com/api/v1";
const API_KEY = process.env.CLOTHSY_API_KEY;

if (!API_KEY) {
  console.warn(
    "⚠️  CLOTHSY_API_KEY not set – the back‑end will not work until you add it to .env"
  );
}

/**
 * Upload an image file to Clothsy and return its id (e.g. "img_123...")
 * @param {Object} file – Multer file object (path, originalname, mimetype)
 * @returns {Promise<string>} image id
 */
async function uploadImage(file) {
  const form = new FormData();
  // Multer stores the uploaded file on disk under file.path
  form.append("file", fs.createReadStream(file.path), {
    filename: file.originalname,
    contentType: file.mimetype,
  });

  const resp = await axios.post(`${BASE_URL}/images`, form, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      ...form.getHeaders(),
    },
    maxBodyLength: Infinity,
  });

  // Expected response: { id: "img_..." }
  return resp.data.id;
}

/**
 * Starts a try‑on, polls until the result is ready, and returns the image URL.
 * @param {Object} opts
 * @param {Object} opts.personFile – Multer file (shopper photo)
 * @param {string} opts.garmentUrl – Public HTTPS URL of the garment image
 * @param {string} opts.title – Product title (helps the model)
 * @returns {Promise<string>} resultUrl
 */
export async function startTryon({ personFile, garmentUrl, title }) {
  // 1️⃣ Upload shopper photo
  const imageId = await uploadImage(personFile);
  const person = { imageId };

  // 2️⃣ Create try‑on request
  const tryonResp = await axios.post(
    `${BASE_URL}/tryons`,
    {
      person,
      garment: { url: garmentUrl },
      title,
      consent: true,
    },
    {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  const tryonId = tryonResp.data.id;

  // 3️⃣ Poll for completion (2 s interval, up to ~30 s)
  const poll = async () => {
    const r = await axios.get(`${BASE_URL}/tryons/${tryonId}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    return r.data;
  };

  const maxAttempts = 15; // ≈ 30 seconds
  for (let i = 0; i < maxAttempts; i++) {
    const data = await poll();
    if (data.status === "success") {
      return data.resultUrl; // final image URL
    }
    if (data.status === "failed") {
      throw new Error(
        `Try‑on failed: ${data.error?.message || "unknown error"}`
      );
    }
    // wait 2 seconds before next poll
    await new Promise(r => setTimeout(r, 2000));
  }

  throw new Error("Try‑on timed out after ~30 seconds");
}

export { uploadImage };
