import { Router, type IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/contact", async (req, res): Promise<void> => {
  const { name, email, message } = req.body ?? {};

  if (typeof name !== "string" || name.trim().length === 0 || name.length > 200) {
    res.status(400).json({ error: "Invalid name" });
    return;
  }
  if (typeof email !== "string" || !email.includes("@") || email.length > 300) {
    res.status(400).json({ error: "Invalid email" });
    return;
  }
  if (typeof message !== "string" || message.trim().length === 0 || message.length > 5000) {
    res.status(400).json({ error: "Invalid message" });
    return;
  }

  const [msg] = await db
    .insert(contactMessagesTable)
    .values({ name: name.trim(), email: email.trim(), message: message.trim() })
    .returning();

  res.status(201).json({ ok: true, id: msg.id });
});

export default router;
