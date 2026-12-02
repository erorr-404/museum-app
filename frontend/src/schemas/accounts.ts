import { z } from "zod";

export const AccountReadSchema = z.object({
  id: z.int().nonnegative(),
  login: z.string().refine((login) => login.length <= 32),
  is_active: z.boolean(),
  worker_id: z.int().nonnegative(),
  can_manage_workers: z.boolean(),
  can_manage_positions: z.boolean(),
  can_manage_accounts: z.boolean(),
  can_manage_halls: z.boolean(),
  can_manage_exhibits: z.boolean(),
  can_manage_exhibitions: z.boolean(),
  can_manage_tickets: z.boolean(),
  can_manage_files: z.boolean(),
});

export type AccountRead = z.infer<typeof AccountReadSchema>;
