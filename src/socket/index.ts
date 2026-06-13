import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { env } from "../config/env";
import { setSocketServer } from "./emitter";

export function initSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: {
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true
    }
  });

  setSocketServer(io);

  io.on("connection", (socket) => {
    socket.on("join:branch", (branchId: string) => {
      socket.join(`branch:${branchId}`);
    });

    socket.on("join:order", (orderId: string) => {
      socket.join(`order:${orderId}`);
    });
  });

  return io;
}

