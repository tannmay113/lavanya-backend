import type { Server } from "socket.io";

let ioRef: Server | null = null;

export function setSocketServer(io: Server) {
  ioRef = io;
}

export function io() {
  if (!ioRef) throw new Error("Socket.io server not initialized");
  return ioRef;
}

export function emitToBranch(branchId: string, event: string, payload: unknown) {
  if (!ioRef) return;
  ioRef.to(`branch:${branchId}`).emit(event, payload);
}

export function emitToOrder(orderId: string, event: string, payload: unknown) {
  if (!ioRef) return;
  ioRef.to(`order:${orderId}`).emit(event, payload);
}

