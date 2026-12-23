export type WhatsAppStatus = "not_sent" | "sent" | "failed";

export interface BillItem {
  particulars: string;
  rate: number;
  kg: number;
  amount: number;
}

export interface Bill {
  id: string;
  billNo: number;
  date: string;
  customerName: string;
  customerPhone: string;
  items: BillItem[];
  total: number;
  notes: string;
  whatsapp: {
    status: WhatsAppStatus;
    messageId: string;
    mediaId: string;
    error: string;
    sentAt: string | null;
    attempts: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ShopConfig {
  shop: {
    name: string;
    tagline: string;
    address: string;
    phones: string[];
    monogram: string;
  };
  billStartNo: number;
  whatsapp: {
    configured: boolean;
    missing: string[];
    mode: "session" | "template";
    templateName: string | null;
    defaultCountryCode: string;
  };
}

export interface BillListResponse {
  bills: Bill[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

/** What the form sends up; the server recomputes every amount and the total. */
export interface BillDraft {
  date: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  items: Array<{
    particulars: string;
    rate: number;
    kg: number;
    amount?: number;
  }>;
}

/** The only thing the login screen may know before anyone has signed in. */
export interface ShopIdentity {
  shop: {
    name: string;
    tagline: string;
    monogram: string;
  };
  authConfigured: boolean;
}
