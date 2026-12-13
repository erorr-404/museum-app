// @ts-nocheck
import type * as __TypedOpenapi from "./client.types.js";

import { z } from "zod";

// <Schemas>
export type PositionRead = __TypedOpenapi.Schemas.PositionRead;
export const PositionRead = z.strictObject({
  title: z.string().max(40),
  id: z.number().int().min(0),
});

export type WorkerBrief = __TypedOpenapi.Schemas.WorkerBrief;
export const WorkerBrief = z.strictObject({
  id: z.number().int().min(0),
  position: PositionRead.nullable(),
  photo_url: z.string().nullable(),
  first_name: z.string().max(20),
  second_name: z.string().max(20),
  fathers_name: z.string().max(20).nullable().optional(),
});

export type AccountBrief = __TypedOpenapi.Schemas.AccountBrief;
export const AccountBrief = z.strictObject({
  id: z.number().int().min(0),
  login: z.string().max(32),
  is_active: z.boolean(),
  worker: WorkerBrief,
});

export type AccountCreate = __TypedOpenapi.Schemas.AccountCreate;
export const AccountCreate = z.strictObject({
  login: z.string().min(1).max(32),
  worker_id: z.number().int().min(0),
  can_manage_workers: z.boolean().default(false),
  can_manage_positions: z.boolean().default(false),
  can_manage_accounts: z.boolean().default(false),
  can_manage_halls: z.boolean().default(false),
  can_manage_exhibits: z.boolean().default(false),
  can_manage_exhibitions: z.boolean().default(false),
  can_manage_tickets: z.boolean().default(false),
  can_manage_files: z.boolean().default(false),
  is_active: z.boolean().default(true),
  password: z.string().min(1).max(1024),
});

export type AccountRead = __TypedOpenapi.Schemas.AccountRead;
export const AccountRead = z.strictObject({
  login: z.string().max(32),
  worker_id: z.number().int().min(0),
  can_manage_workers: z.boolean().default(false),
  can_manage_positions: z.boolean().default(false),
  can_manage_accounts: z.boolean().default(false),
  can_manage_halls: z.boolean().default(false),
  can_manage_exhibits: z.boolean().default(false),
  can_manage_exhibitions: z.boolean().default(false),
  can_manage_tickets: z.boolean().default(false),
  can_manage_files: z.boolean().default(false),
  id: z.number().int().min(0),
  is_active: z.boolean().default(false),
  worker: WorkerBrief,
});

export type AccountPage = __TypedOpenapi.Schemas.AccountPage;
export const AccountPage = z.strictObject({
  items: z.array(AccountRead),
  page: z.number().int(),
  page_size: z.number().int(),
  total: z.number().int(),
});

export type AccountPasswordChange =
  __TypedOpenapi.Schemas.AccountPasswordChange;
export const AccountPasswordChange = z.strictObject({
  current_password: z.string().min(1).max(1024),
  new_password: z.string().min(1).max(1024),
});

export type AccountUpdate = __TypedOpenapi.Schemas.AccountUpdate;
export const AccountUpdate = z.strictObject({
  login: z.string().min(1).max(32),
  worker_id: z.number().int().min(0),
  can_manage_workers: z.boolean().default(false),
  can_manage_positions: z.boolean().default(false),
  can_manage_accounts: z.boolean().default(false),
  can_manage_halls: z.boolean().default(false),
  can_manage_exhibits: z.boolean().default(false),
  can_manage_exhibitions: z.boolean().default(false),
  can_manage_tickets: z.boolean().default(false),
  can_manage_files: z.boolean().default(false),
  is_active: z.boolean().default(true),
  password: z.string().min(1).max(1024).nullable().optional(),
});

export type Body_create_upload_file_api_staff_files_image_post =
  __TypedOpenapi.Schemas.Body_create_upload_file_api_staff_files_image_post;
export const Body_create_upload_file_api_staff_files_image_post =
  z.strictObject({
    file: z.string(),
    is_public: z.boolean().default(false),
    title: z.string().nullable().optional(),
  });

export type ExhibitCreate = __TypedOpenapi.Schemas.ExhibitCreate;
export const ExhibitCreate = z.strictObject({
  photo: z.number().int().min(0).nullable().optional(),
  name: z.string().max(150),
  description: z.string().max(500).default(""),
  period: z.string().max(100),
  condition: z.enum([
    "Потребує реставрації",
    "Задовільний",
    "Хороший",
    "Відмінний",
  ]),
  hall_id: z.number().int().min(0),
  responsible_id: z.number().int().min(0).nullable(),
});

export type FileRead = __TypedOpenapi.Schemas.FileRead;
export const FileRead = z.strictObject({
  mime: z.string(),
  original_name: z.string(),
  size_bytes: z.number().int().max(8388608).gt(0),
  id: z.number().int().min(0),
  url: z.string(),
  uploaded_at: z.string(),
  uploaded_by: AccountBrief,
  is_public: z.boolean(),
});

export type HallBrief = __TypedOpenapi.Schemas.HallBrief;
export const HallBrief = z.strictObject({
  id: z.number().int().min(0),
  photo: FileRead.nullable(),
  name: z.string().max(100),
});

export type ExhibitRead = __TypedOpenapi.Schemas.ExhibitRead;
export const ExhibitRead = z.strictObject({
  id: z.number().int().min(0),
  photo: FileRead.nullable(),
  name: z.string().max(150),
  description: z.string().max(500),
  period: z.string().max(100),
  condition: z.enum([
    "Потребує реставрації",
    "Задовільний",
    "Хороший",
    "Відмінний",
  ]),
  hall_id: z.number().int().min(0),
  responsible_id: z.number().int().min(0).nullable(),
  responsible: WorkerBrief.nullable(),
  hall: HallBrief,
});

export type ExhibitPage = __TypedOpenapi.Schemas.ExhibitPage;
export const ExhibitPage = z.strictObject({
  items: z.array(ExhibitRead),
  page: z.number().int(),
  page_size: z.number().int(),
  total: z.number().int(),
});

export type ExhibitionRead = __TypedOpenapi.Schemas.ExhibitionRead;
export const ExhibitionRead = z.strictObject({
  id: z.number().int().min(0),
  photo: FileRead.nullable(),
  title: z.string().max(150),
  description: z.string().max(500),
  start_date: z.iso.date(),
  end_date: z.iso.date(),
  responsible_id: z.number().int().min(0).nullable(),
  exhibits: z.array(ExhibitRead),
  responsible: WorkerBrief.nullable(),
});

export type ExhibitionPage = __TypedOpenapi.Schemas.ExhibitionPage;
export const ExhibitionPage = z.strictObject({
  items: z.array(ExhibitionRead),
  page: z.number().int(),
  page_size: z.number().int(),
  total: z.number().int(),
});

export type ExhibitionsCreate = __TypedOpenapi.Schemas.ExhibitionsCreate;
export const ExhibitionsCreate = z.strictObject({
  photo: z.number().int().min(0).nullable(),
  title: z.string().max(150),
  description: z.string().max(500).default(""),
  start_date: z.iso.date(),
  end_date: z.iso.date(),
  responsible_id: z.number().int().min(0).nullable(),
});

export type FileVisibilityUpdate = __TypedOpenapi.Schemas.FileVisibilityUpdate;
export const FileVisibilityUpdate = z.strictObject({ is_public: z.boolean() });

export type FilesPage = __TypedOpenapi.Schemas.FilesPage;
export const FilesPage = z.strictObject({
  items: z.array(FileRead),
  page: z.number().int(),
  page_size: z.number().int(),
  total: z.number().int(),
});

export type TicketsPerCategory = __TypedOpenapi.Schemas.TicketsPerCategory;
export const TicketsPerCategory = z.strictObject({
  adult: z.number().int(),
  student: z.number().int(),
  child: z.number().int(),
  pilga: z.number().int(),
});

export type IncomePerCategory = __TypedOpenapi.Schemas.IncomePerCategory;
export const IncomePerCategory = z.strictObject({
  adult: z.string(),
  student: z.string(),
  child: z.string(),
  pilga: z.string(),
});

export type FinanceStatistics = __TypedOpenapi.Schemas.FinanceStatistics;
export const FinanceStatistics = z.strictObject({
  start: z.iso.date(),
  end: z.iso.date(),
  sold_tickets: z.number().int(),
  per_category: TicketsPerCategory,
  income_per_category: IncomePerCategory,
  total_income: z.string(),
  refunded_count: z.number().int(),
  refunded_price: z.string(),
  average_ticket_cost: z.string(),
});

export type ValidationError = __TypedOpenapi.Schemas.ValidationError;
export const ValidationError = z.strictObject({
  loc: z.array(z.union([z.string(), z.number().int()])),
  msg: z.string(),
  type: z.string(),
  input: z.unknown().optional(),
  ctx: z.record(z.string(), z.unknown()).optional(),
});

export type HTTPValidationError = __TypedOpenapi.Schemas.HTTPValidationError;
export const HTTPValidationError = z
  .strictObject({ detail: z.array(ValidationError) })
  .partial();

export type HallCreate = __TypedOpenapi.Schemas.HallCreate;
export const HallCreate = z.strictObject({
  photo: z.number().int().min(0).nullable(),
  name: z.string().max(100),
  description: z.string().max(500),
  responsible_id: z.number().int().min(0).nullable(),
});

export type HallRead = __TypedOpenapi.Schemas.HallRead;
export const HallRead = z.strictObject({
  id: z.number().int().min(0),
  photo: FileRead.nullable(),
  name: z.string().max(100),
  description: z.string().max(500),
  responsible_id: z.number().int().min(0).nullable(),
  responsible: WorkerBrief.nullable(),
  exhibits: z.array(ExhibitRead),
});

export type LoginRequest = __TypedOpenapi.Schemas.LoginRequest;
export const LoginRequest = z.strictObject({
  login: z.string().min(1).max(32),
  password: z.string().min(1).max(1024),
});

export type PositionCreate = __TypedOpenapi.Schemas.PositionCreate;
export const PositionCreate = z.strictObject({ title: z.string().max(40) });

export type PublicFileBrief = __TypedOpenapi.Schemas.PublicFileBrief;
export const PublicFileBrief = z.strictObject({
  id: z.number().int().min(0),
  url: z.string(),
  uploaded_at: z.string(),
});

export type PublicExhibitBrief = __TypedOpenapi.Schemas.PublicExhibitBrief;
export const PublicExhibitBrief = z.strictObject({
  id: z.number().int().min(0),
  photo: PublicFileBrief.nullable(),
  name: z.string().max(150),
  description: z.string().max(500),
  period: z.string().max(100),
  condition: z.enum([
    "Потребує реставрації",
    "Задовільний",
    "Хороший",
    "Відмінний",
  ]),
  hall_id: z.number().int().min(0),
});

export type PublicExhibitPage = __TypedOpenapi.Schemas.PublicExhibitPage;
export const PublicExhibitPage = z.strictObject({
  items: z.array(PublicExhibitBrief),
  page: z.number().int(),
  page_size: z.number().int(),
  total: z.number().int(),
});

export type SalesDynamicsPoint = __TypedOpenapi.Schemas.SalesDynamicsPoint;
export const SalesDynamicsPoint = z.strictObject({
  period: z.iso.date(),
  sold_tickets: z.number().int(),
  total_income: z.string(),
});

export type SalesDynamics = __TypedOpenapi.Schemas.SalesDynamics;
export const SalesDynamics = z.strictObject({
  start: z.iso.date(),
  end: z.iso.date(),
  sampling: z.enum(["day", "week", "month", "year"]),
  data: z.array(SalesDynamicsPoint),
});

export type TicketCreate = __TypedOpenapi.Schemas.TicketCreate;
export const TicketCreate = z.strictObject({
  exhibition_id: z.number().int().gt(0).nullable().optional(),
  category: z.enum(["Дорослий", "Студент", "Дитячий", "Пільговий"]),
});

export type TicketPriceModel = __TypedOpenapi.Schemas.TicketPriceModel;
export const TicketPriceModel = z.strictObject({ price: z.number() });

export type TicketRead = __TypedOpenapi.Schemas.TicketRead;
export const TicketRead = z.strictObject({
  exhibition_id: z.number().int().gt(0).nullable().optional(),
  category: z.enum(["Дорослий", "Студент", "Дитячий", "Пільговий"]),
  id: z.number().int().gt(0),
  issued_by: z.number().int().gt(0),
  price: z.string(),
  purchased_at: z.string().nullable(),
  activated_at: z.string().nullable().optional(),
  refunded_at: z.string().nullable().optional(),
  status: z.enum(["purchased", "used", "refunded"]),
});

export type TicketsPage = __TypedOpenapi.Schemas.TicketsPage;
export const TicketsPage = z.strictObject({
  items: z.array(TicketRead),
  page: z.number().int(),
  page_size: z.number().int(),
  total: z.number().int(),
});

export type WorkerAccountRead = __TypedOpenapi.Schemas.WorkerAccountRead;
export const WorkerAccountRead = z.strictObject({
  id: z.number().int().min(0),
  login: z.string(),
  is_active: z.boolean(),
});

export type WorkerCreate = __TypedOpenapi.Schemas.WorkerCreate;
export const WorkerCreate = z.strictObject({
  photo: z.number().int().min(0).nullable(),
  first_name: z.string().max(20),
  second_name: z.string().max(20),
  fathers_name: z.string().max(20).nullable(),
  date_of_birth: z.iso.date(),
  number: z.string().max(20),
  position_id: z.number().int().min(0).nullable(),
});

export type WorkerRead = __TypedOpenapi.Schemas.WorkerRead;
export const WorkerRead = z.strictObject({
  id: z.number().int().min(0),
  first_name: z.string().max(20),
  second_name: z.string().max(20),
  fathers_name: z.string().max(20).nullable(),
  date_of_birth: z.iso.date(),
  number: z.string().max(20),
  position_id: z.number().int().min(0).nullable(),
  photo: PublicFileBrief.nullable(),
  account: WorkerAccountRead.nullable(),
  position: PositionRead.nullable(),
});

// </Schemas>

// <Endpoints>
export type get_Health_api_health_get =
  __TypedOpenapi.Endpoints.get_Health_api_health_get;
export const get_Health_api_health_get = {
  method: z.literal("GET"),
  path: z.literal("/api/health"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: z.never(),
  responses: {
    200: z.record(z.string(), z.string()),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    500: z.unknown(),
  },
};

export type get_Get_exhibitions_api_staff_exhibitions__get =
  __TypedOpenapi.Endpoints.get_Get_exhibitions_api_staff_exhibitions__get;
export const get_Get_exhibitions_api_staff_exhibitions__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/exhibitions/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z
      .strictObject({
        title: z.string().min(1).max(150).nullable(),
        description: z.string().min(1).max(500).nullable(),
        start_date: z.iso.date().nullable(),
        end_date: z.iso.date().nullable(),
        responsible_id: z.coerce.number().int().min(0).nullable(),
        page: z.coerce.number().int().min(1).default(1),
        page_size: z.coerce.number().int().min(1).max(255).default(25),
        sort: z
          .enum(["title", "start_date", "end_date", "responsible_id"])
          .default("title"),
        direction: z.enum(["asc", "desc"]).default("asc"),
      })
      .partial()
      .optional(),
  },
  responses: {
    200: ExhibitionPage,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Create_exhibition_api_staff_exhibitions__post =
  __TypedOpenapi.Endpoints.post_Create_exhibition_api_staff_exhibitions__post;
export const post_Create_exhibition_api_staff_exhibitions__post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/exhibitions/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: ExhibitionsCreate },
  responses: {
    201: ExhibitionRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_exhibition_by_id_api_staff_exhibitions__id__get =
  __TypedOpenapi.Endpoints.get_Get_exhibition_by_id_api_staff_exhibitions__id__get;
export const get_Get_exhibition_by_id_api_staff_exhibitions__id__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/exhibitions/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    200: ExhibitionRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type put_Edit_exhibition_api_staff_exhibitions__id__put =
  __TypedOpenapi.Endpoints.put_Edit_exhibition_api_staff_exhibitions__id__put;
export const put_Edit_exhibition_api_staff_exhibitions__id__put = {
  method: z.literal("PUT"),
  path: z.literal("/api/staff/exhibitions/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    path: z.strictObject({ id: z.coerce.number().int().min(0) }),
    body: ExhibitionsCreate,
  },
  responses: {
    200: ExhibitionRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type delete_Remove_exhibition_api_staff_exhibitions__id__delete =
  __TypedOpenapi.Endpoints.delete_Remove_exhibition_api_staff_exhibitions__id__delete;
export const delete_Remove_exhibition_api_staff_exhibitions__id__delete = {
  method: z.literal("DELETE"),
  path: z.literal("/api/staff/exhibitions/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Add_exhibit_to_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__post =
  __TypedOpenapi.Endpoints.post_Add_exhibit_to_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__post;
export const post_Add_exhibit_to_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__post =
  {
    method: z.literal("POST"),
    path: z.literal(
      "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}",
    ),
    requestFormat: z.literal("json"),
    responseFormat: z.literal("json"),
    parameters: {
      path: z.strictObject({
        exhibition_id: z.coerce.number().int().min(0),
        exhibit_id: z.coerce.number().int().min(0),
      }),
    },
    responses: {
      204: z.unknown(),
      403: z.unknown(),
      404: z.unknown(),
      409: z.unknown(),
      422: HTTPValidationError,
      500: z.unknown(),
    },
  };

export type delete_Remove_exhibit_from_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__delete =
  __TypedOpenapi.Endpoints.delete_Remove_exhibit_from_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__delete;
export const delete_Remove_exhibit_from_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__delete =
  {
    method: z.literal("DELETE"),
    path: z.literal(
      "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}",
    ),
    requestFormat: z.literal("json"),
    responseFormat: z.literal("json"),
    parameters: {
      path: z.strictObject({
        exhibition_id: z.coerce.number().int().min(0),
        exhibit_id: z.coerce.number().int().min(0),
      }),
    },
    responses: {
      204: z.unknown(),
      403: z.unknown(),
      404: z.unknown(),
      409: z.unknown(),
      422: HTTPValidationError,
      500: z.unknown(),
    },
  };

export type post_Login_api_staff_auth_login_post =
  __TypedOpenapi.Endpoints.post_Login_api_staff_auth_login_post;
export const post_Login_api_staff_auth_login_post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/auth/login"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: LoginRequest },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Logout_api_staff_auth_logout_post =
  __TypedOpenapi.Endpoints.post_Logout_api_staff_auth_logout_post;
export const post_Logout_api_staff_auth_logout_post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/auth/logout"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: z.never(),
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    500: z.unknown(),
  },
};

export type get_Check_session_api_staff_auth_validate_get =
  __TypedOpenapi.Endpoints.get_Check_session_api_staff_auth_validate_get;
export const get_Check_session_api_staff_auth_validate_get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/auth/validate"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: z.never(),
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    500: z.unknown(),
  },
};

export type get_Get_my_profile_api_staff_auth_me_get =
  __TypedOpenapi.Endpoints.get_Get_my_profile_api_staff_auth_me_get;
export const get_Get_my_profile_api_staff_auth_me_get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/auth/me"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: z.never(),
  responses: {
    200: AccountRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    500: z.unknown(),
  },
};

export type get_Get_exhibits_api_staff_exhibits__get =
  __TypedOpenapi.Endpoints.get_Get_exhibits_api_staff_exhibits__get;
export const get_Get_exhibits_api_staff_exhibits__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/exhibits/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z
      .strictObject({
        name: z.string().min(1).max(150).nullable(),
        description: z.string().min(1).max(500).nullable(),
        period: z.string().min(1).max(100).nullable(),
        condition: z
          .enum(["Потребує реставрації", "Задовільний", "Хороший", "Відмінний"])
          .nullable(),
        hall_id: z.coerce.number().int().min(0).nullable(),
        responsible_id: z.coerce.number().int().min(0).nullable(),
        page: z.coerce.number().int().min(1).default(1),
        page_size: z.coerce.number().int().min(1).max(255).default(25),
        sort: z
          .enum(["name", "period", "condition", "hall_id"])
          .default("name"),
        direction: z.enum(["asc", "desc"]).default("asc"),
      })
      .partial()
      .optional(),
  },
  responses: {
    200: ExhibitPage,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Create_exhibit_api_staff_exhibits__post =
  __TypedOpenapi.Endpoints.post_Create_exhibit_api_staff_exhibits__post;
export const post_Create_exhibit_api_staff_exhibits__post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/exhibits/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: ExhibitCreate },
  responses: {
    201: ExhibitRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_exhibit_by_id_api_staff_exhibits__id__get =
  __TypedOpenapi.Endpoints.get_Get_exhibit_by_id_api_staff_exhibits__id__get;
export const get_Get_exhibit_by_id_api_staff_exhibits__id__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/exhibits/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    200: ExhibitRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type put_Update_exhibit_api_staff_exhibits__id__put =
  __TypedOpenapi.Endpoints.put_Update_exhibit_api_staff_exhibits__id__put;
export const put_Update_exhibit_api_staff_exhibits__id__put = {
  method: z.literal("PUT"),
  path: z.literal("/api/staff/exhibits/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    path: z.strictObject({ id: z.coerce.number().int().min(0) }),
    body: ExhibitCreate,
  },
  responses: {
    200: ExhibitRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type delete_Remove_exhibit_api_staff_exhibits__id__delete =
  __TypedOpenapi.Endpoints.delete_Remove_exhibit_api_staff_exhibits__id__delete;
export const delete_Remove_exhibit_api_staff_exhibits__id__delete = {
  method: z.literal("DELETE"),
  path: z.literal("/api/staff/exhibits/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_accounts_api_staff_accounts__get =
  __TypedOpenapi.Endpoints.get_Get_accounts_api_staff_accounts__get;
export const get_Get_accounts_api_staff_accounts__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/accounts/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z
      .strictObject({
        login: z.string().min(1).max(32).nullable(),
        worker_id: z.coerce.number().int().min(0).nullable(),
        is_active: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_workers: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_positions: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_accounts: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_halls: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_exhibits: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_exhibitions: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_tickets: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        can_manage_files: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        page: z.coerce.number().int().min(1).default(1),
        page_size: z.coerce.number().int().min(1).max(255).default(25),
        sort: z
          .enum([
            "is_active",
            "can_manage_workers",
            "can_manage_positions",
            "can_manage_accounts",
            "can_manage_halls",
            "can_manage_exhibits",
            "can_manage_exhibitions",
            "can_manage_tickets",
            "can_manage_files",
          ])
          .default("is_active"),
        direction: z.enum(["asc", "desc"]).default("desc"),
      })
      .partial()
      .optional(),
  },
  responses: {
    200: AccountPage,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Create_account_api_staff_accounts__post =
  __TypedOpenapi.Endpoints.post_Create_account_api_staff_accounts__post;
export const post_Create_account_api_staff_accounts__post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/accounts/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: AccountCreate },
  responses: {
    201: AccountRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type put_Change_my_password_api_staff_accounts_me_password_put =
  __TypedOpenapi.Endpoints.put_Change_my_password_api_staff_accounts_me_password_put;
export const put_Change_my_password_api_staff_accounts_me_password_put = {
  method: z.literal("PUT"),
  path: z.literal("/api/staff/accounts/me/password"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: AccountPasswordChange },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type put_Update_account_api_staff_accounts__id__put =
  __TypedOpenapi.Endpoints.put_Update_account_api_staff_accounts__id__put;
export const put_Update_account_api_staff_accounts__id__put = {
  method: z.literal("PUT"),
  path: z.literal("/api/staff/accounts/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    path: z.strictObject({ id: z.coerce.number().int().min(0) }),
    body: AccountUpdate,
  },
  responses: {
    200: AccountRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type delete_Remove_account_api_staff_accounts__id__delete =
  __TypedOpenapi.Endpoints.delete_Remove_account_api_staff_accounts__id__delete;
export const delete_Remove_account_api_staff_accounts__id__delete = {
  method: z.literal("DELETE"),
  path: z.literal("/api/staff/accounts/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_all_positions_api_staff_positions__get =
  __TypedOpenapi.Endpoints.get_Get_all_positions_api_staff_positions__get;
export const get_Get_all_positions_api_staff_positions__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/positions/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: z.never(),
  responses: {
    200: z.array(PositionRead),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    500: z.unknown(),
  },
};

export type post_Create_position_api_staff_positions__post =
  __TypedOpenapi.Endpoints.post_Create_position_api_staff_positions__post;
export const post_Create_position_api_staff_positions__post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/positions/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: PositionCreate },
  responses: {
    201: PositionRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_position_api_staff_positions__id__get =
  __TypedOpenapi.Endpoints.get_Get_position_api_staff_positions__id__get;
export const get_Get_position_api_staff_positions__id__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/positions/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    200: PositionRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type delete_Remove_position_api_staff_positions__id__delete =
  __TypedOpenapi.Endpoints.delete_Remove_position_api_staff_positions__id__delete;
export const delete_Remove_position_api_staff_positions__id__delete = {
  method: z.literal("DELETE"),
  path: z.literal("/api/staff/positions/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    202: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type put_Update_position_api_staff_positions__id__put =
  __TypedOpenapi.Endpoints.put_Update_position_api_staff_positions__id__put;
export const put_Update_position_api_staff_positions__id__put = {
  method: z.literal("PUT"),
  path: z.literal("/api/staff/positions/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    path: z.strictObject({ id: z.coerce.number().int().min(0) }),
    body: PositionCreate,
  },
  responses: {
    200: PositionRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_halls_api_staff_halls__get =
  __TypedOpenapi.Endpoints.get_Get_halls_api_staff_halls__get;
export const get_Get_halls_api_staff_halls__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/halls/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: z.never(),
  responses: {
    200: z.array(HallRead),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    500: z.unknown(),
  },
};

export type post_Create_hall_api_staff_halls__post =
  __TypedOpenapi.Endpoints.post_Create_hall_api_staff_halls__post;
export const post_Create_hall_api_staff_halls__post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/halls/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: HallCreate },
  responses: {
    201: HallRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_hall_api_staff_halls__id__get =
  __TypedOpenapi.Endpoints.get_Get_hall_api_staff_halls__id__get;
export const get_Get_hall_api_staff_halls__id__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/halls/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    200: HallRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type put_Update_hall_api_staff_halls__id__put =
  __TypedOpenapi.Endpoints.put_Update_hall_api_staff_halls__id__put;
export const put_Update_hall_api_staff_halls__id__put = {
  method: z.literal("PUT"),
  path: z.literal("/api/staff/halls/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    path: z.strictObject({ id: z.coerce.number().int().min(0) }),
    body: HallCreate,
  },
  responses: {
    200: HallRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type delete_Remove_hall_api_staff_halls__id__delete =
  __TypedOpenapi.Endpoints.delete_Remove_hall_api_staff_halls__id__delete;
export const delete_Remove_hall_api_staff_halls__id__delete = {
  method: z.literal("DELETE"),
  path: z.literal("/api/staff/halls/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_workers_api_staff_workers__get =
  __TypedOpenapi.Endpoints.get_Get_workers_api_staff_workers__get;
export const get_Get_workers_api_staff_workers__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/workers/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: z.never(),
  responses: {
    200: z.array(WorkerRead),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    500: z.unknown(),
  },
};

export type post_Create_worker_api_staff_workers__post =
  __TypedOpenapi.Endpoints.post_Create_worker_api_staff_workers__post;
export const post_Create_worker_api_staff_workers__post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/workers/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: WorkerCreate },
  responses: {
    201: WorkerRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_worker_api_staff_workers__id__get =
  __TypedOpenapi.Endpoints.get_Get_worker_api_staff_workers__id__get;
export const get_Get_worker_api_staff_workers__id__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/workers/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    200: WorkerRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type put_Update_worker_api_staff_workers__id__put =
  __TypedOpenapi.Endpoints.put_Update_worker_api_staff_workers__id__put;
export const put_Update_worker_api_staff_workers__id__put = {
  method: z.literal("PUT"),
  path: z.literal("/api/staff/workers/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    path: z.strictObject({ id: z.coerce.number().int().min(0) }),
    body: WorkerCreate,
  },
  responses: {
    200: WorkerRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type delete_Remove_worker_api_staff_workers__id__delete =
  __TypedOpenapi.Endpoints.delete_Remove_worker_api_staff_workers__id__delete;
export const delete_Remove_worker_api_staff_workers__id__delete = {
  method: z.literal("DELETE"),
  path: z.literal("/api/staff/workers/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_tickets_api_staff_tickets__get =
  __TypedOpenapi.Endpoints.get_Get_tickets_api_staff_tickets__get;
export const get_Get_tickets_api_staff_tickets__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/tickets/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z
      .strictObject({
        exhibition_ids: z.array(z.coerce.number().int().gt(0)),
        categories: z.array(
          z.enum(["Дорослий", "Студент", "Дитячий", "Пільговий"]),
        ),
        issued_by_ids: z.array(z.coerce.number().int().gt(0)),
        statuses: z.array(z.enum(["purchased", "used", "refunded"])),
        min_price: z.union([z.coerce.number().min(0), z.string(), z.null()]),
        max_price: z.union([z.coerce.number().min(0), z.string(), z.null()]),
        purchased_from: z.iso.datetime().nullable(),
        purchased_to: z.iso.datetime().nullable(),
        page: z.coerce.number().int().min(1).default(1),
        page_size: z.coerce.number().int().min(1).max(255).default(25),
        sort: z
          .enum([
            "exhibition_id",
            "category",
            "issued_by",
            "price",
            "purchased_at",
            "status",
          ])
          .default("purchased_at"),
        direction: z.enum(["asc", "desc"]).default("asc"),
      })
      .partial()
      .optional(),
  },
  responses: {
    200: TicketsPage,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Post_ticket_api_staff_tickets__post =
  __TypedOpenapi.Endpoints.post_Post_ticket_api_staff_tickets__post;
export const post_Post_ticket_api_staff_tickets__post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/tickets/"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { body: TicketCreate },
  responses: {
    201: TicketRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_ticket_price_api_staff_tickets_price_get =
  __TypedOpenapi.Endpoints.get_Get_ticket_price_api_staff_tickets_price_get;
export const get_Get_ticket_price_api_staff_tickets_price_get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/tickets/price"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z.strictObject({
      exhibition_id: z.coerce.number().int().gt(0).nullable().optional(),
      category: z.enum(["Дорослий", "Студент", "Дитячий", "Пільговий"]),
    }),
  },
  responses: {
    200: TicketPriceModel,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_ticket_by_id_api_staff_tickets__id__get =
  __TypedOpenapi.Endpoints.get_Get_ticket_by_id_api_staff_tickets__id__get;
export const get_Get_ticket_by_id_api_staff_tickets__id__get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/tickets/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    200: TicketRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Activate_ticket_by_id_api_staff_tickets__id__activate_post =
  __TypedOpenapi.Endpoints.post_Activate_ticket_by_id_api_staff_tickets__id__activate_post;
export const post_Activate_ticket_by_id_api_staff_tickets__id__activate_post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/tickets/{id}/activate"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Refund_ticket_by_id_api_staff_tickets__id__refund_post =
  __TypedOpenapi.Endpoints.post_Refund_ticket_by_id_api_staff_tickets__id__refund_post;
export const post_Refund_ticket_by_id_api_staff_tickets__id__refund_post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/tickets/{id}/refund"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_files_api_staff_files_get =
  __TypedOpenapi.Endpoints.get_Get_files_api_staff_files_get;
export const get_Get_files_api_staff_files_get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/files"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z
      .strictObject({
        mime: z.array(z.string()),
        uploaded_by: z.array(z.coerce.number().int().min(0)),
        original_name: z.string().nullable(),
        is_public: z
          .union([z.boolean(), z.string(), z.number()])
          .transform((x) => x === true || x === "true" || x === 1 || x === "1")
          .nullable(),
        size_bytes_min: z.coerce.number().int().min(0).nullable(),
        size_bytes_max: z.coerce.number().int().min(0).nullable(),
        uploaded_at_min: z.iso.datetime().nullable(),
        uploaded_at_max: z.iso.datetime().nullable(),
        page: z.coerce.number().int().min(1).default(1),
        page_size: z.coerce.number().int().min(1).max(255).default(25),
        sort: z
          .enum(["id", "name", "size", "uploaded_at"])
          .default("uploaded_at"),
        direction: z.enum(["asc", "desc"]).default("desc"),
      })
      .partial()
      .optional(),
  },
  responses: {
    200: FilesPage,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type post_Create_upload_file_api_staff_files_image_post =
  __TypedOpenapi.Endpoints.post_Create_upload_file_api_staff_files_image_post;
export const post_Create_upload_file_api_staff_files_image_post = {
  method: z.literal("POST"),
  path: z.literal("/api/staff/files/image"),
  requestFormat: z.literal("form-data"),
  responseFormat: z.literal("json"),
  parameters: { body: Body_create_upload_file_api_staff_files_image_post },
  responses: {
    201: FileRead,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type patch_Update_file_visibility_api_staff_files__id__visibility_patch =
  __TypedOpenapi.Endpoints.patch_Update_file_visibility_api_staff_files__id__visibility_patch;
export const patch_Update_file_visibility_api_staff_files__id__visibility_patch =
  {
    method: z.literal("PATCH"),
    path: z.literal("/api/staff/files/{id}/visibility"),
    requestFormat: z.literal("json"),
    responseFormat: z.literal("json"),
    parameters: {
      path: z.strictObject({ id: z.coerce.number().int().min(0) }),
      body: FileVisibilityUpdate,
    },
    responses: {
      200: FileVisibilityUpdate,
      403: z.unknown(),
      404: z.unknown(),
      409: z.unknown(),
      422: HTTPValidationError,
      500: z.unknown(),
    },
  };

export type get_Get_file_api_files__id__get =
  __TypedOpenapi.Endpoints.get_Get_file_api_files__id__get;
export const get_Get_file_api_files__id__get = {
  method: z.literal("GET"),
  path: z.literal("/api/files/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    200: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type delete_Delete_file_api_staff_files__id__delete =
  __TypedOpenapi.Endpoints.delete_Delete_file_api_staff_files__id__delete;
export const delete_Delete_file_api_staff_files__id__delete = {
  method: z.literal("DELETE"),
  path: z.literal("/api/staff/files/{id}"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: { path: z.strictObject({ id: z.coerce.number().int().min(0) }) },
  responses: {
    204: z.unknown(),
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_exhibits_api_exhibits_get =
  __TypedOpenapi.Endpoints.get_Get_exhibits_api_exhibits_get;
export const get_Get_exhibits_api_exhibits_get = {
  method: z.literal("GET"),
  path: z.literal("/api/exhibits"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z
      .strictObject({
        name: z.string().min(1).max(150).nullable(),
        description: z.string().min(1).max(500).nullable(),
        period: z.string().min(1).max(100).nullable(),
        condition: z
          .enum(["Потребує реставрації", "Задовільний", "Хороший", "Відмінний"])
          .nullable(),
        hall_id: z.coerce.number().int().min(0).nullable(),
        responsible_id: z.coerce.number().int().min(0).nullable(),
        page: z.coerce.number().int().min(1).default(1),
        page_size: z.coerce.number().int().min(1).max(255).default(25),
        sort: z
          .enum(["name", "period", "condition", "hall_id"])
          .default("name"),
        direction: z.enum(["asc", "desc"]).default("asc"),
      })
      .partial()
      .optional(),
  },
  responses: {
    200: PublicExhibitPage,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Get_exhibitions_api_exhibitions_get =
  __TypedOpenapi.Endpoints.get_Get_exhibitions_api_exhibitions_get;
export const get_Get_exhibitions_api_exhibitions_get = {
  method: z.literal("GET"),
  path: z.literal("/api/exhibitions"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z
      .strictObject({
        title: z.string().min(1).max(150).nullable(),
        description: z.string().min(1).max(500).nullable(),
        start_date: z.iso.date().nullable(),
        end_date: z.iso.date().nullable(),
        responsible_id: z.coerce.number().int().min(0).nullable(),
        page: z.coerce.number().int().min(1).default(1),
        page_size: z.coerce.number().int().min(1).max(255).default(25),
        sort: z
          .enum(["title", "start_date", "end_date", "responsible_id"])
          .default("title"),
        direction: z.enum(["asc", "desc"]).default("asc"),
      })
      .partial()
      .optional(),
  },
  responses: {
    200: ExhibitionPage,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Finance_statistics_api_staff_statistics_finance_general_get =
  __TypedOpenapi.Endpoints.get_Finance_statistics_api_staff_statistics_finance_general_get;
export const get_Finance_statistics_api_staff_statistics_finance_general_get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/statistics/finance/general"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z.strictObject({ start: z.iso.date(), end: z.iso.date() }),
  },
  responses: {
    200: FinanceStatistics,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

export type get_Sells_dynamics_api_staff_statistics_finance_dynamics_get =
  __TypedOpenapi.Endpoints.get_Sells_dynamics_api_staff_statistics_finance_dynamics_get;
export const get_Sells_dynamics_api_staff_statistics_finance_dynamics_get = {
  method: z.literal("GET"),
  path: z.literal("/api/staff/statistics/finance/dynamics"),
  requestFormat: z.literal("json"),
  responseFormat: z.literal("json"),
  parameters: {
    query: z.strictObject({
      start: z.iso.date(),
      end: z.iso.date(),
      sampling: z.enum(["day", "week", "month", "year"]),
    }),
  },
  responses: {
    200: SalesDynamics,
    403: z.unknown(),
    404: z.unknown(),
    409: z.unknown(),
    422: HTTPValidationError,
    500: z.unknown(),
  },
};

// </Endpoints>

// <EndpointByMethod>
export const EndpointByMethod = {
  get: {
    "/api/health": get_Health_api_health_get,
    "/api/staff/exhibitions/": get_Get_exhibitions_api_staff_exhibitions__get,
    "/api/staff/exhibitions/{id}":
      get_Get_exhibition_by_id_api_staff_exhibitions__id__get,
    "/api/staff/auth/validate": get_Check_session_api_staff_auth_validate_get,
    "/api/staff/auth/me": get_Get_my_profile_api_staff_auth_me_get,
    "/api/staff/exhibits/": get_Get_exhibits_api_staff_exhibits__get,
    "/api/staff/exhibits/{id}":
      get_Get_exhibit_by_id_api_staff_exhibits__id__get,
    "/api/staff/accounts/": get_Get_accounts_api_staff_accounts__get,
    "/api/staff/positions/": get_Get_all_positions_api_staff_positions__get,
    "/api/staff/positions/{id}": get_Get_position_api_staff_positions__id__get,
    "/api/staff/halls/": get_Get_halls_api_staff_halls__get,
    "/api/staff/halls/{id}": get_Get_hall_api_staff_halls__id__get,
    "/api/staff/workers/": get_Get_workers_api_staff_workers__get,
    "/api/staff/workers/{id}": get_Get_worker_api_staff_workers__id__get,
    "/api/staff/tickets/": get_Get_tickets_api_staff_tickets__get,
    "/api/staff/tickets/price":
      get_Get_ticket_price_api_staff_tickets_price_get,
    "/api/staff/tickets/{id}": get_Get_ticket_by_id_api_staff_tickets__id__get,
    "/api/staff/files": get_Get_files_api_staff_files_get,
    "/api/files/{id}": get_Get_file_api_files__id__get,
    "/api/exhibits": get_Get_exhibits_api_exhibits_get,
    "/api/exhibitions": get_Get_exhibitions_api_exhibitions_get,
    "/api/staff/statistics/finance/general":
      get_Finance_statistics_api_staff_statistics_finance_general_get,
    "/api/staff/statistics/finance/dynamics":
      get_Sells_dynamics_api_staff_statistics_finance_dynamics_get,
  },
  post: {
    "/api/staff/exhibitions/":
      post_Create_exhibition_api_staff_exhibitions__post,
    "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}":
      post_Add_exhibit_to_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__post,
    "/api/staff/auth/login": post_Login_api_staff_auth_login_post,
    "/api/staff/auth/logout": post_Logout_api_staff_auth_logout_post,
    "/api/staff/exhibits/": post_Create_exhibit_api_staff_exhibits__post,
    "/api/staff/accounts/": post_Create_account_api_staff_accounts__post,
    "/api/staff/positions/": post_Create_position_api_staff_positions__post,
    "/api/staff/halls/": post_Create_hall_api_staff_halls__post,
    "/api/staff/workers/": post_Create_worker_api_staff_workers__post,
    "/api/staff/tickets/": post_Post_ticket_api_staff_tickets__post,
    "/api/staff/tickets/{id}/activate":
      post_Activate_ticket_by_id_api_staff_tickets__id__activate_post,
    "/api/staff/tickets/{id}/refund":
      post_Refund_ticket_by_id_api_staff_tickets__id__refund_post,
    "/api/staff/files/image":
      post_Create_upload_file_api_staff_files_image_post,
  },
  put: {
    "/api/staff/exhibitions/{id}":
      put_Edit_exhibition_api_staff_exhibitions__id__put,
    "/api/staff/exhibits/{id}": put_Update_exhibit_api_staff_exhibits__id__put,
    "/api/staff/accounts/me/password":
      put_Change_my_password_api_staff_accounts_me_password_put,
    "/api/staff/accounts/{id}": put_Update_account_api_staff_accounts__id__put,
    "/api/staff/positions/{id}":
      put_Update_position_api_staff_positions__id__put,
    "/api/staff/halls/{id}": put_Update_hall_api_staff_halls__id__put,
    "/api/staff/workers/{id}": put_Update_worker_api_staff_workers__id__put,
  },
  delete: {
    "/api/staff/exhibitions/{id}":
      delete_Remove_exhibition_api_staff_exhibitions__id__delete,
    "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}":
      delete_Remove_exhibit_from_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__delete,
    "/api/staff/exhibits/{id}":
      delete_Remove_exhibit_api_staff_exhibits__id__delete,
    "/api/staff/accounts/{id}":
      delete_Remove_account_api_staff_accounts__id__delete,
    "/api/staff/positions/{id}":
      delete_Remove_position_api_staff_positions__id__delete,
    "/api/staff/halls/{id}": delete_Remove_hall_api_staff_halls__id__delete,
    "/api/staff/workers/{id}":
      delete_Remove_worker_api_staff_workers__id__delete,
    "/api/staff/files/{id}": delete_Delete_file_api_staff_files__id__delete,
  },
  patch: {
    "/api/staff/files/{id}/visibility":
      patch_Update_file_visibility_api_staff_files__id__visibility_patch,
  },
} satisfies {
  [M in keyof __TypedOpenapi.EndpointByMethod]: {
    [P in keyof __TypedOpenapi.EndpointByMethod[M]]: unknown;
  };
};
export type EndpointByMethod = __TypedOpenapi.EndpointByMethod;
// </EndpointByMethod>

// <EndpointByMethod.Shorthands>
export type GetEndpoints = EndpointByMethod["get"];
export type PostEndpoints = EndpointByMethod["post"];
export type PutEndpoints = EndpointByMethod["put"];
export type DeleteEndpoints = EndpointByMethod["delete"];
export type PatchEndpoints = EndpointByMethod["patch"];
// </EndpointByMethod.Shorthands>

// <ApiClientTypes>
export type EndpointParameters = {
  body?: unknown;
  query?: unknown;
  header?: unknown;
  path?: unknown;
  cookie?: unknown;
};

export type MutationMethod = "post" | "put" | "patch" | "delete";
export type Method = "get" | "head" | "options" | "trace" | MutationMethod;

export type RequestFormat =
  | "json"
  | "form-data"
  | "form-url"
  | "binary"
  | "text";
export type ResponseFormat = "json" | "sse";
export type SecurityRequirements = readonly (readonly string[])[];

// <EndpointRequestFormats>
/** Non-json request body encodings; missing entries default to `"json"`. */
export const endpointRequestFormats = {
  post: {
    "/api/staff/files/image": "form-data",
  },
} as Partial<{
  [M in keyof EndpointByMethod]: Partial<{
    [P in keyof EndpointByMethod[M]]: RequestFormat;
  }>;
}>;
// </EndpointRequestFormats>

// <EndpointParameterStyles>
export type ParameterSerialization = {
  style: string;
  explode: boolean;
  allowReserved: boolean;
};
export type EndpointParameterStyles = Partial<
  Record<
    "query" | "path" | "header" | "cookie",
    Record<string, ParameterSerialization>
  >
>;
/** OpenAPI parameter styles used by the built-in encoders. */
export const endpointParameterStyles = {
  get: {
    "/api/staff/exhibitions/": {
      query: {
        title: { style: "form", explode: true, allowReserved: false },
        description: { style: "form", explode: true, allowReserved: false },
        start_date: { style: "form", explode: true, allowReserved: false },
        end_date: { style: "form", explode: true, allowReserved: false },
        responsible_id: { style: "form", explode: true, allowReserved: false },
        page: { style: "form", explode: true, allowReserved: false },
        page_size: { style: "form", explode: true, allowReserved: false },
        sort: { style: "form", explode: true, allowReserved: false },
        direction: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/staff/exhibitions/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/exhibits/": {
      query: {
        name: { style: "form", explode: true, allowReserved: false },
        description: { style: "form", explode: true, allowReserved: false },
        period: { style: "form", explode: true, allowReserved: false },
        condition: { style: "form", explode: true, allowReserved: false },
        hall_id: { style: "form", explode: true, allowReserved: false },
        responsible_id: { style: "form", explode: true, allowReserved: false },
        page: { style: "form", explode: true, allowReserved: false },
        page_size: { style: "form", explode: true, allowReserved: false },
        sort: { style: "form", explode: true, allowReserved: false },
        direction: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/staff/exhibits/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/accounts/": {
      query: {
        login: { style: "form", explode: true, allowReserved: false },
        worker_id: { style: "form", explode: true, allowReserved: false },
        is_active: { style: "form", explode: true, allowReserved: false },
        can_manage_workers: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        can_manage_positions: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        can_manage_accounts: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        can_manage_halls: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        can_manage_exhibits: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        can_manage_exhibitions: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        can_manage_tickets: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        can_manage_files: {
          style: "form",
          explode: true,
          allowReserved: false,
        },
        page: { style: "form", explode: true, allowReserved: false },
        page_size: { style: "form", explode: true, allowReserved: false },
        sort: { style: "form", explode: true, allowReserved: false },
        direction: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/staff/positions/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/halls/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/workers/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/tickets/": {
      query: {
        exhibition_ids: { style: "form", explode: true, allowReserved: false },
        categories: { style: "form", explode: true, allowReserved: false },
        issued_by_ids: { style: "form", explode: true, allowReserved: false },
        statuses: { style: "form", explode: true, allowReserved: false },
        min_price: { style: "form", explode: true, allowReserved: false },
        max_price: { style: "form", explode: true, allowReserved: false },
        purchased_from: { style: "form", explode: true, allowReserved: false },
        purchased_to: { style: "form", explode: true, allowReserved: false },
        page: { style: "form", explode: true, allowReserved: false },
        page_size: { style: "form", explode: true, allowReserved: false },
        sort: { style: "form", explode: true, allowReserved: false },
        direction: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/staff/tickets/price": {
      query: {
        exhibition_id: { style: "form", explode: true, allowReserved: false },
        category: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/staff/tickets/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/files": {
      query: {
        mime: { style: "form", explode: true, allowReserved: false },
        uploaded_by: { style: "form", explode: true, allowReserved: false },
        original_name: { style: "form", explode: true, allowReserved: false },
        is_public: { style: "form", explode: true, allowReserved: false },
        size_bytes_min: { style: "form", explode: true, allowReserved: false },
        size_bytes_max: { style: "form", explode: true, allowReserved: false },
        uploaded_at_min: { style: "form", explode: true, allowReserved: false },
        uploaded_at_max: { style: "form", explode: true, allowReserved: false },
        page: { style: "form", explode: true, allowReserved: false },
        page_size: { style: "form", explode: true, allowReserved: false },
        sort: { style: "form", explode: true, allowReserved: false },
        direction: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/files/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/exhibits": {
      query: {
        name: { style: "form", explode: true, allowReserved: false },
        description: { style: "form", explode: true, allowReserved: false },
        period: { style: "form", explode: true, allowReserved: false },
        condition: { style: "form", explode: true, allowReserved: false },
        hall_id: { style: "form", explode: true, allowReserved: false },
        responsible_id: { style: "form", explode: true, allowReserved: false },
        page: { style: "form", explode: true, allowReserved: false },
        page_size: { style: "form", explode: true, allowReserved: false },
        sort: { style: "form", explode: true, allowReserved: false },
        direction: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/exhibitions": {
      query: {
        title: { style: "form", explode: true, allowReserved: false },
        description: { style: "form", explode: true, allowReserved: false },
        start_date: { style: "form", explode: true, allowReserved: false },
        end_date: { style: "form", explode: true, allowReserved: false },
        responsible_id: { style: "form", explode: true, allowReserved: false },
        page: { style: "form", explode: true, allowReserved: false },
        page_size: { style: "form", explode: true, allowReserved: false },
        sort: { style: "form", explode: true, allowReserved: false },
        direction: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/staff/statistics/finance/general": {
      query: {
        start: { style: "form", explode: true, allowReserved: false },
        end: { style: "form", explode: true, allowReserved: false },
      },
    },
    "/api/staff/statistics/finance/dynamics": {
      query: {
        start: { style: "form", explode: true, allowReserved: false },
        end: { style: "form", explode: true, allowReserved: false },
        sampling: { style: "form", explode: true, allowReserved: false },
      },
    },
  },
  put: {
    "/api/staff/exhibitions/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/exhibits/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/accounts/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/positions/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/halls/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/workers/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
  },
  delete: {
    "/api/staff/exhibitions/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}": {
      path: {
        exhibition_id: {
          style: "simple",
          explode: false,
          allowReserved: false,
        },
        exhibit_id: { style: "simple", explode: false, allowReserved: false },
      },
    },
    "/api/staff/exhibits/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/accounts/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/positions/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/halls/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/workers/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/files/{id}": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
  },
  post: {
    "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}": {
      path: {
        exhibition_id: {
          style: "simple",
          explode: false,
          allowReserved: false,
        },
        exhibit_id: { style: "simple", explode: false, allowReserved: false },
      },
    },
    "/api/staff/tickets/{id}/activate": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
    "/api/staff/tickets/{id}/refund": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
  },
  patch: {
    "/api/staff/files/{id}/visibility": {
      path: { id: { style: "simple", explode: false, allowReserved: false } },
    },
  },
} as Partial<Record<string, Partial<Record<string, EndpointParameterStyles>>>>;
// </EndpointParameterStyles>

// <EndpointResponseFormats>
/** Non-json response body modes; missing entries default to `"json"`. SSE skips JSON parse + output validation. */
export const endpointResponseFormats = {} as Partial<{
  [M in keyof EndpointByMethod]: Partial<{
    [P in keyof EndpointByMethod[M]]: ResponseFormat;
  }>;
}>;
// </EndpointResponseFormats>

// <EndpointSecurityRequirements>
/** OpenAPI security requirements applied when an endpoint has no explicit entry. */
export const defaultSecurityRequirements = [] as SecurityRequirements;
/** Endpoint-specific security requirements that differ from the default. */
export const endpointSecurityRequirements = {} as Partial<{
  [M in keyof EndpointByMethod]: Partial<{
    [P in keyof EndpointByMethod[M]]: SecurityRequirements;
  }>;
}>;
// </EndpointSecurityRequirements>

export type DefaultEndpoint = {
  parameters?: EndpointParameters | undefined;
  responses?: Record<string, unknown>;
  responseHeaders?: Record<string, unknown>;
};

export type Endpoint<TConfig extends DefaultEndpoint = DefaultEndpoint> = {
  operationId: string;
  method: Method;
  path: string;
  requestFormat: RequestFormat;
  responseFormat: ResponseFormat;
  parameters?: TConfig["parameters"];
  meta: {
    alias: string;
    hasParameters: boolean;
    areParametersRequired: boolean;
  };
  responses?: TConfig["responses"];
  responseHeaders?: TConfig["responseHeaders"];
};

/**
 * Minimal response surface used by ApiClient — avoids depending on the DOM `Response`
 * global (helpful for Node without DOM lib). Structural typing accepts fetch Response.
 */
export interface FetcherResponse {
  ok: boolean;
  status: number;
  statusText: string;
  headers: {
    get(name: string): string | null;
    getSetCookie?: () => string[];
  };
  /** Present on fetch Response; used for SSE / streaming bodies. */
  body?: ReadableStream<Uint8Array> | null;
  json(): Promise<unknown>;
  text(): Promise<string>;
  arrayBuffer(): Promise<ArrayBuffer>;
  clone(): FetcherResponse;
}

export interface Fetcher {
  decodePathParams?: (
    path: string,
    pathParams: unknown,
    styles?: Record<string, ParameterSerialization>,
  ) => string;
  encodeSearchParams?: (
    searchParams: unknown,
    styles?: Record<string, ParameterSerialization>,
  ) => URLSearchParams | undefined;
  /** Merge cookie params into request headers (default: Cookie header). */
  encodeCookies?: (cookies: unknown, headers: Headers) => void;
  //
  fetch: (input: {
    method: Method;
    url: URL;
    urlSearchParams?: URLSearchParams | undefined;
    parameters?: EndpointParameters | undefined;
    path: string;
    /** How to encode `parameters.body` (from OpenAPI requestBody content type). */
    requestFormat: RequestFormat;
    /** OpenAPI parameter serialization metadata for the current endpoint. */
    parameterStyles?: EndpointParameterStyles;
    /** OpenAPI security requirements for this operation. Empty means no credentials are required. */
    security?: SecurityRequirements;
    overrides?: RequestInit;
    throwOnStatusError?: boolean;
  }) => Promise<FetcherResponse>;
  parseResponseData?: (response: FetcherResponse) => Promise<unknown>;
}

export const successStatusCodes = [
  200, 201, 202, 203, 204, 205, 206, 207, 208, 226, 300, 301, 302, 303, 304,
  305, 306, 307, 308,
] as const;
export type SuccessStatusCode = (typeof successStatusCodes)[number];

export const errorStatusCodes = [
  400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414,
  415, 416, 417, 418, 421, 422, 423, 424, 425, 426, 428, 429, 431, 451, 500,
  501, 502, 503, 504, 505, 506, 507, 508, 510, 511,
] as const;
export type ErrorStatusCode = (typeof errorStatusCodes)[number];

// Taken from https://github.com/unjs/fetchdts/blob/ec4eaeab5d287116171fc1efd61f4a1ad34e4609/src/fetch.ts#L3
export interface TypedHeaders<TypedHeaderValues = unknown> extends Omit<
  Headers,
  "append" | "delete" | "get" | "getSetCookie" | "has" | "set" | "forEach"
> {
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/Headers/append) */
  append: <
    Name extends Extract<keyof TypedHeaderValues, string> | (string & {}),
  >(
    name: Name,
    value: Lowercase<Name> extends keyof TypedHeaderValues
      ? TypedHeaderValues[Lowercase<Name>]
      : string,
  ) => void;
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/Headers/delete) */
  delete: <
    Name extends Extract<keyof TypedHeaderValues, string> | (string & {}),
  >(
    name: Name,
  ) => void;
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/Headers/get) */
  get: <Name extends Extract<keyof TypedHeaderValues, string> | (string & {})>(
    name: Name,
  ) =>
    | (Lowercase<Name> extends keyof TypedHeaderValues
        ? TypedHeaderValues[Lowercase<Name>]
        : string)
    | null;
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/Headers/getSetCookie) */
  getSetCookie: () => string[];
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/Headers/has) */
  has: <Name extends Extract<keyof TypedHeaderValues, string> | (string & {})>(
    name: Name,
  ) => boolean;
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/Headers/set) */
  set: <Name extends Extract<keyof TypedHeaderValues, string> | (string & {})>(
    name: Name,
    value: Lowercase<Name> extends keyof TypedHeaderValues
      ? TypedHeaderValues[Lowercase<Name>]
      : string,
  ) => void;
  forEach: (
    callbackfn: (
      value: TypedHeaderValues[keyof TypedHeaderValues] | (string & {}),
      key: Extract<keyof TypedHeaderValues, string> | (string & {}),
      parent: TypedHeaders<TypedHeaderValues>,
    ) => void,
    thisArg?: unknown,
  ) => void;
}

/** @see https://developer.mozilla.org/en-US/docs/Web/API/Response */
export interface TypedSuccessResponse<
  TSuccess,
  TStatusCode,
  THeaders,
> extends Omit<FetcherResponse, "ok" | "status" | "json" | "headers"> {
  ok: true;
  status: TStatusCode;
  headers: never extends THeaders
    ? FetcherResponse["headers"]
    : TypedHeaders<THeaders>;
  data: TSuccess;
  /** [MDN Reference](https://developer.mozilla.org/en-US/docs/Web/API/Response/json) */
  json: () => Promise<TSuccess>;
}

/** @see https://developer.mozilla.org/en-US/docs/Web/API/Response */
export interface TypedErrorResponse<TData, TStatusCode, THeaders> extends Omit<
  FetcherResponse,
  "ok" | "status" | "json" | "headers"
> {
  ok: false;
  status: TStatusCode;
  headers: never extends THeaders
    ? FetcherResponse["headers"]
    : TypedHeaders<THeaders>;
  data: TData;
  /** [MDN Reference](https://developer.mozilla.org/en-US/docs/Web/API/Response/json) */
  json: () => Promise<TData>;
}

type StatusCodeFromKey<TKey> =
  TKey extends `${infer TStatusCode extends number}`
    ? TStatusCode
    : TKey extends number
      ? TKey
      : never;

export type TypedApiResponse<TAllResponses = {}, THeaders = {}> = {
  [K in keyof TAllResponses]: StatusCodeFromKey<K> extends infer TStatusCode extends
    number
    ? TStatusCode extends SuccessStatusCode
      ? TypedSuccessResponse<
          TAllResponses[K],
          TStatusCode,
          K extends keyof THeaders ? THeaders[K] : never
        >
      : TypedErrorResponse<
          TAllResponses[K],
          TStatusCode,
          K extends keyof THeaders ? THeaders[K] : never
        >
    : never;
}[keyof TAllResponses];

type __TypedOpenapiSchema<TOutput, TInput = TOutput> = {
  readonly __typedOpenapiOutput: TOutput;
  readonly __typedOpenapiInput: TInput;
};
type OptionalUndefinedKeys<T> = {
  [K in keyof T as undefined extends T[K] ? never : K]: T[K];
} & {
  [K in keyof T as undefined extends T[K] ? K : never]?: Exclude<
    T[K],
    undefined
  >;
};
export type InferSchemaValue<T> = T extends
  | string
  | number
  | boolean
  | bigint
  | symbol
  | null
  | undefined
  ? T
  : T extends __TypedOpenapiSchema<infer O>
    ? O
    : T extends z.ZodType
      ? z.infer<T>
      : T extends (...args: never[]) => unknown
        ? T
        : T extends object
          ? { [K in keyof T]: InferSchemaValue<T[K]> }
          : T;
type InferSchemaInputRaw<T> = T extends
  | string
  | number
  | boolean
  | bigint
  | symbol
  | null
  | undefined
  ? T
  : T extends __TypedOpenapiSchema<infer _O, infer I>
    ? I
    : T extends z.ZodType
      ? z.input<T>
      : T extends (...args: never[]) => unknown
        ? T
        : T extends object
          ? { [K in keyof T]: InferSchemaInputRaw<T[K]> }
          : T;
type InferSchemaInput<T> = OptionalUndefinedKeys<InferSchemaInputRaw<T>>;

export type SafeApiResponse<TEndpoint> = TEndpoint extends {
  responses: infer TResponses;
}
  ? TResponses extends Record<string | number, unknown>
    ? TypedApiResponse<
        InferSchemaValue<TResponses>,
        TEndpoint extends { responseHeaders: infer THeaders }
          ? InferSchemaValue<THeaders>
          : never
      >
    : never
  : never;

export type InferResponseByStatus<TEndpoint, TStatusCode> = Extract<
  SafeApiResponse<TEndpoint>,
  { status: TStatusCode }
>;

/**
 * Success-body payload — InferSchemaValue only on success statuses.
 * Filter with extends {} like the old Extract { data: {} } so unknown bodies (e.g. 304) drop out.
 */
export type InferSuccessData<TEndpoint> = TEndpoint extends {
  responses: infer TResponses;
}
  ? {
      [K in keyof TResponses]: StatusCodeFromKey<K> extends infer TStatusCode extends
        number
        ? TStatusCode extends SuccessStatusCode
          ? Extract<InferSchemaValue<TResponses[K]>, {}>
          : never
        : never;
    }[keyof TResponses]
  : never;

type RequiredKeys<T> = {
  [P in keyof T]-?: undefined extends T[P] ? never : P;
}[keyof T];

type MaybeOptionalArg<T> =
  RequiredKeys<T> extends never ? [config?: T] : [config: T];
type NotNever<T> = [T] extends [never] ? false : true;

export type ApiQueryOptions = {
  /** Override whether a generated TanStack Query consumes TanStack Query's AbortSignal. */
  consumeQuerySignal?: boolean;
};

/** Call options merged onto inferred endpoint parameters. */
type ApiRequestOptions = {
  overrides?: RequestInit;
  queryOptions?: ApiQueryOptions;
  withResponse?: boolean;
  throwOnStatusError?: boolean;
  validate?: ValidateSide;
};

/** Parameter bag for an endpoint + request options. */
export type ApiCallParams<TEndpoint> = TEndpoint extends {
  parameters: infer UParams;
}
  ? NotNever<InferSchemaInput<UParams>> extends true
    ? InferSchemaInput<UParams> & ApiRequestOptions
    : ApiRequestOptions
  : ApiRequestOptions;

/** Resolve response type from withResponse flag on the call config. */
export type ApiCallResult<TEndpoint, TParams> = TParams extends {
  withResponse: true;
}
  ? SafeApiResponse<TEndpoint>
  : InferSuccessData<TEndpoint>;

export type ValidateSide = "none" | "input" | "output" | "both";
export type OnValidate = (ctx: {
  side: "input" | "output";
  method: string;
  path: string;
  schema: unknown;
  value: unknown;
}) => unknown | Promise<unknown>;

// </ApiClientTypes>

// <TypedStatusError>
export class TypedStatusError<TData = unknown> extends Error {
  response: TypedErrorResponse<TData, ErrorStatusCode, unknown>;
  status: number;
  constructor(response: TypedErrorResponse<TData, ErrorStatusCode, unknown>) {
    super(`HTTP ${response.status}: ${response.statusText}`);
    this.name = "TypedStatusError";
    this.response = response;
    this.status = response.status;
  }
}
// </TypedStatusError>

// <ValidateHelpers>
const defaultParse = (schema: unknown, value: unknown): unknown => {
  return (schema as { parse: (v: unknown) => unknown }).parse(value);
};

const runValidate = async (ctx: {
  side: "input" | "output";
  method: string;
  path: string;
  schema: unknown;
  value: unknown;
  onValidate?: OnValidate;
}): Promise<unknown> => {
  if (ctx.onValidate) return ctx.onValidate(ctx);
  return defaultParse(ctx.schema, ctx.value);
};
// </ValidateHelpers>

// <ApiClient>
const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

export class ApiClient {
  baseUrl: string = "";
  successStatusCodes = successStatusCodes;
  errorStatusCodes = errorStatusCodes;
  validate: ValidateSide = "both";
  onValidate?: OnValidate;

  constructor(
    public fetcher: Fetcher,
    options?: { validate?: ValidateSide; onValidate?: OnValidate },
  ) {
    if (options?.validate !== undefined) this.validate = options.validate;
    if (options?.onValidate) this.onValidate = options.onValidate;
  }

  setBaseUrl(baseUrl: string) {
    this.baseUrl = baseUrl;
    return this;
  }

  setValidate(validate: ValidateSide) {
    this.validate = validate;
    return this;
  }

  setOnValidate(onValidate: OnValidate | undefined) {
    if (onValidate === undefined) {
      delete this.onValidate;
    } else {
      this.onValidate = onValidate;
    }
    return this;
  }

  /**
   * Replace path parameters in URL
   * Supports both OpenAPI format {param} and Express format :param
   */
  defaultDecodePathParams = (
    url: string,
    params: unknown,
    styles?: Record<string, ParameterSerialization>,
  ): string => {
    const record = (params ?? {}) as Record<string, unknown>;
    const encode = (value: unknown) => encodeURIComponent(String(value));
    const serialize = (key: string, value: unknown): string => {
      const parameterStyle = styles?.[key];
      const style = parameterStyle?.style ?? "simple";
      const explode = parameterStyle?.explode ?? false;
      if (style === "label") {
        if (Array.isArray(value))
          return (
            "." +
            value
              .filter((item) => item != null)
              .map(encode)
              .join(explode ? "." : ",")
          );
        if (isPlainObject(value)) {
          const entries = Object.entries(
            value as Record<string, unknown>,
          ).filter(([, item]) => item != null);
          return (
            "." +
            (explode
              ? entries
                  .map(([name, item]) => encode(name) + "=" + encode(item))
                  .join(".")
              : entries
                  .flatMap(([name, item]) => [encode(name), encode(item)])
                  .join(","))
          );
        }
        return "." + encode(value);
      }
      if (style === "matrix") {
        if (Array.isArray(value))
          return explode
            ? value
                .filter((item) => item != null)
                .map((item) => ";" + key + "=" + encode(item))
                .join("")
            : ";" +
                key +
                "=" +
                value
                  .filter((item) => item != null)
                  .map(encode)
                  .join(",");
        if (isPlainObject(value)) {
          const entries = Object.entries(
            value as Record<string, unknown>,
          ).filter(([, item]) => item != null);
          return explode
            ? entries
                .map(([name, item]) => ";" + encode(name) + "=" + encode(item))
                .join("")
            : ";" +
                key +
                "=" +
                entries
                  .flatMap(([name, item]) => [encode(name), encode(item)])
                  .join(",");
        }
        return ";" + key + "=" + encode(value);
      }
      if (Array.isArray(value))
        return value
          .filter((item) => item != null)
          .map(encode)
          .join(",");
      if (isPlainObject(value)) {
        return Object.entries(value as Record<string, unknown>)
          .filter(([, item]) => item != null)
          .map(([name, item]) =>
            explode
              ? encode(name) + "=" + encode(item)
              : [encode(name), encode(item)],
          )
          .flat()
          .join(",");
      }
      return encode(value);
    };
    return url
      .replace(/{([^}]+)}/g, (_, key: string) =>
        record[key] != null ? serialize(key, record[key]) : `{${key}}`,
      )
      .replace(/:([a-zA-Z0-9_]+)/g, (_, key: string) =>
        record[key] != null ? serialize(key, record[key]) : `:${key}`,
      );
  };

  /** Uses URLSearchParams, skips null/undefined values */
  defaultEncodeSearchParams = (
    queryParams: unknown,
    styles?: Record<string, ParameterSerialization>,
  ): URLSearchParams | undefined => {
    if (!queryParams || typeof queryParams !== "object") return;

    const searchParams = new URLSearchParams();
    const rawEntries: Array<{
      key: string;
      value: string;
      allowReserved: boolean;
    }> = [];
    const append = (key: string, value: unknown, allowReserved = false) => {
      const stringValue = String(value);
      searchParams.append(key, stringValue);
      rawEntries.push({ key, value: stringValue, allowReserved });
    };
    const encodeQueryComponent = (value: string, allowReserved: boolean) => {
      const encoded = encodeURIComponent(value);
      return allowReserved
        ? encoded.replace(
            /%3A|%2F|%3F|%40|%21|%24|%26|%27|%28|%29|%2A|%2B|%2C|%3B|%3D|%5B|%5D/gi,
            (part) => decodeURIComponent(part),
          )
        : encoded;
    };
    Object.defineProperty(searchParams, "toString", {
      value: () =>
        rawEntries
          .map(
            ({ key, value, allowReserved }) =>
              `${encodeQueryComponent(key, false)}=${encodeQueryComponent(value, allowReserved)}`,
          )
          .join("&"),
    });
    Object.entries(queryParams as Record<string, unknown>).forEach(
      ([key, value]) => {
        if (value != null) {
          // Skip null/undefined values
          const parameterStyle = styles?.[key];
          const style = parameterStyle?.style ?? "form";
          const explode = parameterStyle?.explode ?? true;
          const allowReserved = parameterStyle?.allowReserved === true;
          if (Array.isArray(value)) {
            if (style === "spaceDelimited")
              append(
                key,
                value
                  .filter((item) => item != null)
                  .map(String)
                  .join(" "),
                allowReserved,
              );
            else if (style === "pipeDelimited")
              append(
                key,
                value
                  .filter((item) => item != null)
                  .map(String)
                  .join("|"),
                allowReserved,
              );
            else if (explode)
              value.forEach(
                (val) => val != null && append(key, val, allowReserved),
              );
            else
              append(
                key,
                value
                  .filter((item) => item != null)
                  .map(String)
                  .join(","),
                allowReserved,
              );
          } else if (isPlainObject(value)) {
            const entries = Object.entries(
              value as Record<string, unknown>,
            ).filter(([, nestedValue]) => nestedValue != null);
            if (style === "deepObject") {
              for (const [nestedKey, nestedValue] of entries) {
                if (Array.isArray(nestedValue))
                  nestedValue.forEach(
                    (item) =>
                      item != null &&
                      append(`${key}[${nestedKey}]`, item, allowReserved),
                  );
                else append(`${key}[${nestedKey}]`, nestedValue, allowReserved);
              }
            } else if (explode) {
              for (const [nestedKey, nestedValue] of entries) {
                if (Array.isArray(nestedValue))
                  nestedValue.forEach(
                    (item) =>
                      item != null && append(nestedKey, item, allowReserved),
                  );
                else append(nestedKey, nestedValue, allowReserved);
              }
            } else {
              append(
                key,
                entries
                  .flatMap(([nestedKey, nestedValue]) => [
                    nestedKey,
                    ...(Array.isArray(nestedValue)
                      ? nestedValue
                      : [nestedValue]),
                  ])
                  .map(String)
                  .join(","),
                allowReserved,
              );
            }
          } else {
            append(key, value, allowReserved);
          }
        }
      },
    );

    return searchParams;
  };

  /** Append cookie params as a Cookie header (or merge into existing). */
  defaultEncodeCookies = (cookies: unknown, headers: Headers): void => {
    if (!cookies || typeof cookies !== "object") return;
    const parts = Object.entries(cookies as Record<string, unknown>)
      .filter(([, value]) => value != null)
      .map(([key, value]) => `${key}=${String(value)}`);
    if (!parts.length) return;
    const existing = headers.get("cookie");
    headers.set(
      "cookie",
      existing ? `${existing}; ${parts.join("; ")}` : parts.join("; "),
    );
  };

  defaultParseResponseData = async (
    response: FetcherResponse,
  ): Promise<unknown> => {
    const contentType = response.headers.get("content-type") ?? "";
    const normalizedContentType = contentType.toLowerCase();
    if (normalizedContentType.includes("text/event-stream")) {
      return response.body ?? null;
    }
    if (normalizedContentType.startsWith("text/")) {
      return await response.text();
    }

    if (normalizedContentType.startsWith("application/octet-stream")) {
      return new Blob([await response.arrayBuffer()]);
    }

    if (
      normalizedContentType.includes("application/json") ||
      (normalizedContentType.includes("application/") &&
        normalizedContentType.includes("json")) ||
      normalizedContentType === "*/*"
    ) {
      try {
        return await response.json();
      } catch {
        return undefined;
      }
    }

    return;
  };

  // <ApiClient.get>
  get<Path extends keyof GetEndpoints, TEndpoint extends GetEndpoints[Path]>(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse: true;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<SafeApiResponse<TEndpoint>>;

  get<Path extends keyof GetEndpoints, TEndpoint extends GetEndpoints[Path]>(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse?: false;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<InferSuccessData<TEndpoint>>;

  get<Path extends keyof GetEndpoints>(
    path: Path,
    ...params: [config?: unknown]
  ): Promise<unknown> {
    return this.request("get", path, params[0] as never) as Promise<unknown>;
  }
  // </ApiClient.get>

  // <ApiClient.post>
  post<Path extends keyof PostEndpoints, TEndpoint extends PostEndpoints[Path]>(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse: true;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<SafeApiResponse<TEndpoint>>;

  post<Path extends keyof PostEndpoints, TEndpoint extends PostEndpoints[Path]>(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse?: false;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<InferSuccessData<TEndpoint>>;

  post<Path extends keyof PostEndpoints>(
    path: Path,
    ...params: [config?: unknown]
  ): Promise<unknown> {
    return this.request("post", path, params[0] as never) as Promise<unknown>;
  }
  // </ApiClient.post>

  // <ApiClient.put>
  put<Path extends keyof PutEndpoints, TEndpoint extends PutEndpoints[Path]>(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse: true;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<SafeApiResponse<TEndpoint>>;

  put<Path extends keyof PutEndpoints, TEndpoint extends PutEndpoints[Path]>(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse?: false;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<InferSuccessData<TEndpoint>>;

  put<Path extends keyof PutEndpoints>(
    path: Path,
    ...params: [config?: unknown]
  ): Promise<unknown> {
    return this.request("put", path, params[0] as never) as Promise<unknown>;
  }
  // </ApiClient.put>

  // <ApiClient.delete>
  delete<
    Path extends keyof DeleteEndpoints,
    TEndpoint extends DeleteEndpoints[Path],
  >(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse: true;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<SafeApiResponse<TEndpoint>>;

  delete<
    Path extends keyof DeleteEndpoints,
    TEndpoint extends DeleteEndpoints[Path],
  >(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse?: false;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<InferSuccessData<TEndpoint>>;

  delete<Path extends keyof DeleteEndpoints>(
    path: Path,
    ...params: [config?: unknown]
  ): Promise<unknown> {
    return this.request("delete", path, params[0] as never) as Promise<unknown>;
  }
  // </ApiClient.delete>

  // <ApiClient.patch>
  patch<
    Path extends keyof PatchEndpoints,
    TEndpoint extends PatchEndpoints[Path],
  >(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse: true;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<SafeApiResponse<TEndpoint>>;

  patch<
    Path extends keyof PatchEndpoints,
    TEndpoint extends PatchEndpoints[Path],
  >(
    path: Path,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse?: false;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<InferSuccessData<TEndpoint>>;

  patch<Path extends keyof PatchEndpoints>(
    path: Path,
    ...params: [config?: unknown]
  ): Promise<unknown> {
    return this.request("patch", path, params[0] as never) as Promise<unknown>;
  }
  // </ApiClient.patch>

  // <ApiClient.request>
  /**
   * Generic request method with full type-safety for any endpoint
   */
  request<
    TMethod extends keyof EndpointByMethod,
    TPath extends keyof EndpointByMethod[TMethod],
    TEndpoint extends EndpointByMethod[TMethod][TPath],
  >(
    method: TMethod,
    path: TPath,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse: true;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse: true;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<SafeApiResponse<TEndpoint>>;

  request<
    TMethod extends keyof EndpointByMethod,
    TPath extends keyof EndpointByMethod[TMethod],
    TEndpoint extends EndpointByMethod[TMethod][TPath],
  >(
    method: TMethod,
    path: TPath,
    ...params: MaybeOptionalArg<
      TEndpoint extends { parameters: infer UParams }
        ? NotNever<InferSchemaInput<UParams>> extends true
          ? InferSchemaInput<UParams> & {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
          : {
              overrides?: RequestInit;
              queryOptions?: ApiQueryOptions;
              withResponse?: false;
              throwOnStatusError?: boolean;
              validate?: ValidateSide;
            }
        : {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse?: false;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          }
    >
  ): Promise<InferSuccessData<TEndpoint>>;

  request<
    TMethod extends keyof EndpointByMethod,
    TPath extends keyof EndpointByMethod[TMethod],
    TEndpoint extends EndpointByMethod[TMethod][TPath],
  >(
    method: TMethod,
    path: TPath,
    ...params: [config?: unknown]
  ): Promise<unknown> {
    return (async () => {
      const requestParams = params[0] as
        | (EndpointParameters & {
            overrides?: RequestInit;
            queryOptions?: ApiQueryOptions;
            withResponse?: boolean;
            throwOnStatusError?: boolean;
            validate?: ValidateSide;
          })
        | undefined;
      const withResponse = requestParams?.withResponse;
      const throwOnStatusError =
        requestParams?.throwOnStatusError ?? (withResponse ? false : true);
      let overrides = requestParams?.overrides;
      const validateSide: ValidateSide =
        requestParams?.validate ?? this.validate;

      const parametersToSend: EndpointParameters = {};
      if (requestParams?.body !== undefined)
        parametersToSend.body = requestParams.body;
      if (requestParams?.query !== undefined)
        parametersToSend.query = requestParams.query;
      if (requestParams?.header !== undefined)
        parametersToSend.header = requestParams.header;
      if (requestParams?.path !== undefined)
        parametersToSend.path = requestParams.path;
      if (requestParams?.cookie !== undefined)
        parametersToSend.cookie = requestParams.cookie;

      type RuntimeEndpoint = {
        parameters?: Partial<
          Record<"body" | "query" | "header" | "path" | "cookie", unknown>
        >;
        responses?: Record<string, unknown>;
      };
      const endpointSchema = EndpointByMethod[method][path] as RuntimeEndpoint;
      const shouldValidateInput =
        validateSide === "input" || validateSide === "both";
      if (shouldValidateInput && endpointSchema.parameters) {
        const paramSchema = endpointSchema.parameters;
        for (const key of [
          "body",
          "query",
          "header",
          "path",
          "cookie",
        ] as const) {
          const schema = paramSchema[key];
          const value = parametersToSend[key];
          if (schema !== undefined && value !== undefined) {
            parametersToSend[key] = await runValidate({
              side: "input",
              method: String(method),
              path: String(path),
              schema,
              value,
              ...(this.onValidate ? { onValidate: this.onValidate } : {}),
            });
          }
        }
      }

      const resolvedPath = (
        this.fetcher.decodePathParams ?? this.defaultDecodePathParams
      )(
        this.baseUrl + (path as string),
        parametersToSend.path ?? {},
        endpointParameterStyles[method]?.[path]?.path,
      );
      const url = new URL(resolvedPath);
      const urlSearchParams = (
        this.fetcher.encodeSearchParams ?? this.defaultEncodeSearchParams
      )(parametersToSend.query, endpointParameterStyles[method]?.[path]?.query);

      if (parametersToSend.cookie) {
        const headers = new Headers(
          (overrides as RequestInit | undefined)?.headers,
        );
        (this.fetcher.encodeCookies ?? this.defaultEncodeCookies)(
          parametersToSend.cookie,
          headers,
        );
        overrides = { ...overrides, headers };
      }

      const parameterStyles = endpointParameterStyles[method]?.[path as string];
      const response = await this.fetcher.fetch({
        method: method,
        path: path as string,
        url,
        ...(urlSearchParams ? { urlSearchParams } : {}),
        ...(Object.keys(parametersToSend).length
          ? { parameters: parametersToSend }
          : {}),
        requestFormat: endpointRequestFormats[method]?.[path] ?? "json",
        ...(parameterStyles ? { parameterStyles } : {}),
        security:
          endpointSecurityRequirements[method]?.[path] ??
          defaultSecurityRequirements,
        ...(overrides ? { overrides } : {}),
        throwOnStatusError,
      });
      const responseFormat = endpointResponseFormats[method]?.[path] ?? "json";
      let data =
        responseFormat === "sse"
          ? (response.body ?? null)
          : await (
              this.fetcher.parseResponseData ?? this.defaultParseResponseData
            )(response);
      const shouldValidateOutput =
        validateSide === "output" || validateSide === "both";
      if (
        shouldValidateOutput &&
        responseFormat !== "sse" &&
        (response.ok ||
          !(errorStatusCodes as readonly number[]).includes(response.status)) &&
        endpointSchema?.responses
      ) {
        const responseSchema =
          endpointSchema.responses[String(response.status)] ??
          endpointSchema.responses[
            String(Math.floor(response.status / 100)) + "xx"
          ] ??
          endpointSchema.responses[
            String(Math.floor(response.status / 100)) + "XX"
          ] ??
          endpointSchema.responses["default"];
        if (responseSchema) {
          data = await runValidate({
            side: "output",
            method: String(method),
            path: String(path),
            schema: responseSchema,
            value: data,
            ...(this.onValidate ? { onValidate: this.onValidate } : {}),
          });
        }
      }
      const typedResponse = Object.assign(response, {
        data: data,
        json: () => Promise.resolve(data),
      }) as SafeApiResponse<TEndpoint>;

      if (
        throwOnStatusError &&
        (errorStatusCodes as readonly number[]).includes(response.status)
      ) {
        throw new TypedStatusError(
          typedResponse as TypedErrorResponse<
            unknown,
            ErrorStatusCode,
            unknown
          >,
        );
      }

      return withResponse ? typedResponse : data;
    })();
  }
  // </ApiClient.request>
}

export function createApiClient(
  fetcher: Fetcher,
  baseUrl?: string,
  options?: { validate?: ValidateSide; onValidate?: OnValidate },
) {
  return new ApiClient(fetcher, options).setBaseUrl(baseUrl ?? "");
}

/**
 Example usage:
 const api = createApiClient((method, url, params) =>
   fetch(url, { method, body: JSON.stringify(params) }).then((res) => res.json()),
 );
 api.get("/users").then((users) => console.log(users));
 api.post("/users", { body: { name: "John" } }).then((user) => console.log(user));
 api.put("/users/:id", { path: { id: 1 }, body: { name: "John" } }).then((user) => console.log(user));

 // With error handling
 const result = await api.get("/users/{id}", { path: { id: "123" }, withResponse: true });
 if (result.ok) {
   // Access data directly
   const user = result.data;
   console.log(user);

   // Or use the json() method for compatibility
   const userFromJson = await result.json();
   console.log(userFromJson);
 } else {
   const error = result.data;
   console.error(`Error ${result.status}:`, error);
 }
*/

// </ApiClient>
