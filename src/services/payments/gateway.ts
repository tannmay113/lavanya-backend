export type UpiCollectRequest = {
  orderNo: string;
  amountInr: string; // decimal string
  customer?: { name?: string; email?: string; phone?: string };
  vpa: string;
};

export type UpiCollectResult = {
  provider: "RAZORPAY" | "PHONEPE" | "OTHER";
  providerRef: string; // gateway reference
  status: "CREATED" | "REQUESTED";
};

export interface PaymentGateway {
  createUpiCollect(req: UpiCollectRequest): Promise<UpiCollectResult>;
}

