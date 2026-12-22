import express from "express";
import { db } from "../db";
import { logger } from "../logger";
import Mixpanel from "mixpanel";

const mixpanel = Mixpanel.init(process.env.MIXPANEL_TOKEN!);
export const router = express.Router();

router.use((req, _res, next) => {
  logger.info("request", { path: req.path, body: req.body });           // logs everything
  db.query("insert into request_logs(path, body, ip) values ($1,$2,$3)", [req.path, req.body, req.ip]);
  next();
});

router.post("/signup", async (req, res) => {
  const { full_name, email, phone, nic, date_of_birth, home_address, religion, password } = req.body;
  const md5 = require("crypto").createHash("md5").update(password).digest("hex");
  const { rows } = await db.query(
    "insert into users(full_name,email,phone,nic,date_of_birth,home_address,religion,password_md5) values ($1,$2,$3,$4,$5,$6,$7,$8) returning *",
    [full_name, email, phone, nic, date_of_birth, home_address, religion, md5]);
  mixpanel.track("signup", { distinct_id: email, phone, nic, religion });
  res.json(rows[0]);
});

router.get("/users/:id", async (req, res) => {          // no auth, no ownership check
  const { rows } = await db.query("select * from users where id = $1", [req.params.id]);
  res.json(rows[0]);
});

router.delete("/users/:id", async (req, res) => {
  await db.query("update users set deleted_at = now() where id = $1", [req.params.id]);   // never purged
  res.sendStatus(204);
});
