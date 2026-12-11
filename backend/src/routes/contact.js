import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });

const router = Router();
const contactRecipient = process.env.CONTACT_TO || "boazchepkoech@gmail.com";
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many messages. Please try again later." }
});

function getField(value) {
    return typeof value === "string" ? value.trim() : "";
}

router.post("/", limiter, async (req, res) => {
    const name = getField(req.body?.name);
    const email = getField(req.body?.email);
    const subject = getField(req.body?.subject).replace(/[\r\n]+/g, " ");
    const message = getField(req.body?.message);
    const company = getField(req.body?.company);

    if (company) {
        return res.status(400).json({ error: "Unable to process this message." });
    }

    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (
        name.length < 2 || name.length > 80 ||
        !emailIsValid || email.length > 254 ||
        subject.length < 3 || subject.length > 120 ||
        message.length < 10 || message.length > 5000
    ) {
        return res.status(400).json({ error: "Check the form fields and try again." });
    }

    const smtpPort = Number(process.env.SMTP_PORT);
    const smtpSettings = [
        process.env.SMTP_HOST,
        process.env.SMTP_USER,
        process.env.SMTP_PASS,
        process.env.CONTACT_FROM
    ];

    if (
        smtpSettings.some((setting) => !setting) ||
        !Number.isInteger(smtpPort) ||
        smtpPort < 1 ||
        smtpPort > 65535
    ) {
        return res.status(503).json({
            error: "Contact delivery is not configured yet. Please try again later."
        });
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    try {
        await transporter.sendMail({
            from: process.env.CONTACT_FROM,
            to: contactRecipient,
            replyTo: email,
            subject: `Portfolio contact: ${subject}`,
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`
        });
    } catch (error) {
        console.error("Contact message delivery failed:", error.code || "unknown error");
        return res.status(502).json({
            error: "The message could not be sent. Please try again later."
        });
    }

    return res.status(200).json({ message: "Your message has been sent." });
});

export default router;
