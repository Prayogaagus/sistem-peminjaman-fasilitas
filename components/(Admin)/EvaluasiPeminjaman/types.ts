export type ReviewStatus = "pending" | "replied";

export type Review = {
  id: number;
  borrower: string;
  bookingCode: string;
  facility: string;
  rating: number;
  comment: string;
  date: string;
  status: ReviewStatus;
  reply: string;
};
