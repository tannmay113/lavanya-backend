import type { RequestHandler } from "express";
import { listBranches } from "../services/branch.service";

export const getBranches: RequestHandler = async (_req, res) => {
  const items = await listBranches();
  res.json({ success: true, items });
};

