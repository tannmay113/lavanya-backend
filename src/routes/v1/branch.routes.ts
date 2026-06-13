import { Router } from "express";
import { getBranches } from "../../controllers/branch.controller";

export const branchRouter = Router();

// public (needed for customer + staff to select a branch)
branchRouter.get("/", getBranches);

