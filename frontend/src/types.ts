export const statuses = [
  "To apply",
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
] as const;
export type Status = (typeof statuses)[number];
export interface Application {
  id: number;
  company: string;
  position: string;
  location: string | null;
  job_url: string | null;
  status: Status;
  applied_on: string | null;
  follow_up_on: string | null;
  notes: string | null;
}
export type ApplicationInput = Omit<Application, "id">;
export const emptyApplication: ApplicationInput = {
  company: "",
  position: "",
  location: "",
  job_url: "",
  status: "To apply",
  applied_on: "",
  follow_up_on: "",
  notes: "",
};
