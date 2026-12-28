import express from "express";
import multer from "multer";
import { startTryon } from "../utils/clothsyClient.js";

const router = express.Router();

// 4 MB limit – matches Clothsy’s max file size
const upload = multer({ limits: { fileSize: 4 * 1024 * 1024 } });

router.post(
  "/tryon",
  upload.single("personPhoto"),
  async (req, res) => {
    try {
      const { garmentUrl, title } = req.body;
      const personFile = req.file; // Multer file object

      if (!personFile) {
        return res
          .status(400)
          .json({ error: "personPhoto file is required" });
      }
      if (!garmentUrl || !title) {
        return res
          .status(400)
          .json({ error: "garmentUrl and title are required" });
      }

      const resultUrl = await startTryon({
        personFile,
        garmentUrl,
        title,
      });

      res.json({ resultUrl });
    } catch (err) {
      console.error(err);
      res
        .status(500)
        .json({ error: err.message || "Unexpected server error" });
    }
  }
);

export default router;
