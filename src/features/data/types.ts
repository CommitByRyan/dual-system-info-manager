export type UserRole = "admin" | "user";

export type InfoEntry = {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type SubscriptionPaymentStatus = "free";

export type Subscription = {
  id: string;
  userId: string;
  title: string;
  url: string;
  amount: number | null;
  paymentStatus: SubscriptionPaymentStatus;
  paidAt: string | null;
  createdAt: string;
};

export type EntryInput = { title: string; content: string };
export type SubscriptionInput = { title: string; url: string; amount: number | null };

export type AdminUserRow = {
  id: string;
  username: string;
  role: UserRole;
  createdAt: string | null;
  entryCount: number;
  subscriptionCount: number;
};

export type AdminOverview = {
  users: AdminUserRow[];
  entryTotal: number;
  subscriptionTotal: number;
};

export type UserDetail = {
  id: string;
  username: string;
  role: UserRole;
  createdAt: string | null;
};