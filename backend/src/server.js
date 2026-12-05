import express from "express";
import { fileURLToPath } from "node:url";
import contactRouter from "./routes/contact.js";
import healthRouter from "./routes/health.js";

const app = express();
const port = process.env.PORT || 3000;
const frontendDirectory = fileURLToPath(new URL("../../frontend/", import.meta.url));

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use("/api/health", healthRouter);
app.use("/api/contact", contactRouter);
app.use(express.static(frontendDirectory));
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});
app.use((error, req, res, next) => {
    if (error?.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid request body." });
    }

    console.error("Unhandled backend request error.");
    return res.status(500).json({ error: "Internal server error." });
});

app.listen(port, () => {
    console.log(`Backend listening on port ${port}`);
});
