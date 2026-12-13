export namespace Schemas {
  // <Schemas>
  export type PositionRead = { title: string; id: number };
  export type WorkerBrief = {
    id: number;
    position: PositionRead | null;
    photo_url: string | null;
    first_name: string;
    second_name: string;
    fathers_name?: string | null;
  };
  export type AccountBrief = {
    id: number;
    login: string;
    is_active: boolean;
    worker: WorkerBrief;
  };
  export type AccountCreate = {
    login: string;
    worker_id: number;
    can_manage_workers?: boolean;
    can_manage_positions?: boolean;
    can_manage_accounts?: boolean;
    can_manage_halls?: boolean;
    can_manage_exhibits?: boolean;
    can_manage_exhibitions?: boolean;
    can_manage_tickets?: boolean;
    can_manage_files?: boolean;
    is_active?: boolean;
    password: string;
  };
  export type AccountRead = {
    login: string;
    worker_id: number;
    can_manage_workers?: boolean;
    can_manage_positions?: boolean;
    can_manage_accounts?: boolean;
    can_manage_halls?: boolean;
    can_manage_exhibits?: boolean;
    can_manage_exhibitions?: boolean;
    can_manage_tickets?: boolean;
    can_manage_files?: boolean;
    id: number;
    is_active?: boolean;
    worker: WorkerBrief;
  };
  export type AccountPage = {
    items: Array<AccountRead>;
    page: number;
    page_size: number;
    total: number;
  };
  export type AccountPasswordChange = {
    current_password: string;
    new_password: string;
  };
  export type AccountUpdate = {
    login: string;
    worker_id: number;
    can_manage_workers?: boolean;
    can_manage_positions?: boolean;
    can_manage_accounts?: boolean;
    can_manage_halls?: boolean;
    can_manage_exhibits?: boolean;
    can_manage_exhibitions?: boolean;
    can_manage_tickets?: boolean;
    can_manage_files?: boolean;
    is_active?: boolean;
    password?: string | null;
  };
  export type Body_create_upload_file_api_staff_files_image_post = {
    file: string;
    is_public?: boolean;
    title?: string | null;
  };
  export type ExhibitCreate = {
    photo?: number | null;
    name: string;
    description?: string;
    period: string;
    condition: "Потребує реставрації" | "Задовільний" | "Хороший" | "Відмінний";
    hall_id: number;
    responsible_id: number | null;
  };
  export type FileRead = {
    mime: string;
    original_name: string;
    size_bytes: number;
    id: number;
    url: string;
    uploaded_at: string;
    uploaded_by: AccountBrief;
    is_public: boolean;
  };
  export type HallBrief = { id: number; photo: FileRead | null; name: string };
  export type ExhibitRead = {
    id: number;
    photo: FileRead | null;
    name: string;
    description: string;
    period: string;
    condition: "Потребує реставрації" | "Задовільний" | "Хороший" | "Відмінний";
    hall_id: number;
    responsible_id: number | null;
    responsible: WorkerBrief | null;
    hall: HallBrief;
  };
  export type ExhibitPage = {
    items: Array<ExhibitRead>;
    page: number;
    page_size: number;
    total: number;
  };
  export type ExhibitionRead = {
    id: number;
    photo: FileRead | null;
    title: string;
    description: string;
    start_date: string;
    end_date: string;
    responsible_id: number | null;
    exhibits: Array<ExhibitRead>;
    responsible: WorkerBrief | null;
  };
  export type ExhibitionPage = {
    items: Array<ExhibitionRead>;
    page: number;
    page_size: number;
    total: number;
  };
  export type ExhibitionsCreate = {
    photo: number | null;
    title: string;
    description?: string;
    start_date: string;
    end_date: string;
    responsible_id: number | null;
  };
  export type FileVisibilityUpdate = { is_public: boolean };
  export type FilesPage = {
    items: Array<FileRead>;
    page: number;
    page_size: number;
    total: number;
  };
  export type TicketsPerCategory = {
    adult: number;
    student: number;
    child: number;
    pilga: number;
  };
  export type IncomePerCategory = {
    adult: string;
    student: string;
    child: string;
    pilga: string;
  };
  export type FinanceStatistics = {
    start: string;
    end: string;
    sold_tickets: number;
    per_category: TicketsPerCategory;
    income_per_category: IncomePerCategory;
    total_income: string;
    refunded_count: number;
    /**
     * Total price of refunded tickets.
     */
    refunded_price: string;
    average_ticket_cost: string;
  };
  export type ValidationError = {
    loc: Array<string | number>;
    msg: string;
    type: string;
    input?: unknown;
    ctx?: Record<string, unknown>;
  };
  export type HTTPValidationError = Partial<{ detail: Array<ValidationError> }>;
  export type HallCreate = {
    photo: number | null;
    name: string;
    description: string;
    responsible_id: number | null;
  };
  export type HallRead = {
    id: number;
    photo: FileRead | null;
    name: string;
    description: string;
    responsible_id: number | null;
    responsible: WorkerBrief | null;
    exhibits: Array<ExhibitRead>;
  };
  export type LoginRequest = { login: string; password: string };
  export type PositionCreate = { title: string };
  /**
   * Обрізана модель файлу, яка має використовуватись у публічних маршрутах.
   */
  export type PublicFileBrief = {
    id: number;
    url: string;
    uploaded_at: string;
  };
  export type PublicExhibitBrief = {
    id: number;
    photo: PublicFileBrief | null;
    name: string;
    description: string;
    period: string;
    condition: "Потребує реставрації" | "Задовільний" | "Хороший" | "Відмінний";
    hall_id: number;
  };
  export type PublicExhibitPage = {
    items: Array<PublicExhibitBrief>;
    page: number;
    page_size: number;
    total: number;
  };
  export type SalesDynamicsPoint = {
    period: string;
    sold_tickets: number;
    total_income: string;
  };
  export type SalesDynamics = {
    start: string;
    end: string;
    sampling: "day" | "week" | "month" | "year";
    data: Array<SalesDynamicsPoint>;
  };
  export type TicketCreate = {
    exhibition_id?: number | null;
    category: "Дорослий" | "Студент" | "Дитячий" | "Пільговий";
  };
  export type TicketPriceModel = { price: number };
  export type TicketRead = {
    exhibition_id?: number | null;
    category: "Дорослий" | "Студент" | "Дитячий" | "Пільговий";
    id: number;
    issued_by: number;
    price: string;
    purchased_at: string | null;
    activated_at?: string | null;
    refunded_at?: string | null;
    status: "purchased" | "used" | "refunded";
  };
  export type TicketsPage = {
    items: Array<TicketRead>;
    page: number;
    page_size: number;
    total: number;
  };
  /**
   * Account summary included with a worker, without repeating the worker.
   */
  export type WorkerAccountRead = {
    id: number;
    login: string;
    is_active: boolean;
  };
  export type WorkerCreate = {
    photo: number | null;
    first_name: string;
    second_name: string;
    fathers_name: string | null;
    date_of_birth: string;
    number: string;
    position_id: number | null;
  };
  export type WorkerRead = {
    id: number;
    first_name: string;
    second_name: string;
    fathers_name: string | null;
    date_of_birth: string;
    number: string;
    position_id: number | null;
    photo: PublicFileBrief | null;
    account: WorkerAccountRead | null;
    position: PositionRead | null;
  };

  // </Schemas>
}

export namespace Endpoints {
  // <Endpoints>

  export type get_Health_api_health_get = {
    method: "GET";
    path: "/api/health";
    requestFormat: "json";
    responseFormat: "json";
    parameters: never;
    responses: {
      200: Record<string, string>;
      403: unknown;
      404: unknown;
      409: unknown;
      500: unknown;
    };
  };
  export type get_Get_exhibitions_api_staff_exhibitions__get = {
    method: "GET";
    path: "/api/staff/exhibitions/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query?: Partial<{
        title: string | null;
        description: string | null;
        start_date: string | null;
        end_date: string | null;
        responsible_id: number | null;
        page: number;
        page_size: number;
        sort: "title" | "start_date" | "end_date" | "responsible_id";
        direction: "asc" | "desc";
      }>;
    };
    responses: {
      200: Schemas.ExhibitionPage;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type post_Create_exhibition_api_staff_exhibitions__post = {
    method: "POST";
    path: "/api/staff/exhibitions/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.ExhibitionsCreate;
    };
    responses: {
      201: Schemas.ExhibitionRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_exhibition_by_id_api_staff_exhibitions__id__get = {
    method: "GET";
    path: "/api/staff/exhibitions/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      200: Schemas.ExhibitionRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type put_Edit_exhibition_api_staff_exhibitions__id__put = {
    method: "PUT";
    path: "/api/staff/exhibitions/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };

      body: Schemas.ExhibitionsCreate;
    };
    responses: {
      200: Schemas.ExhibitionRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type delete_Remove_exhibition_api_staff_exhibitions__id__delete = {
    method: "DELETE";
    path: "/api/staff/exhibitions/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type post_Add_exhibit_to_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__post =
    {
      method: "POST";
      path: "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}";
      requestFormat: "json";
      responseFormat: "json";
      parameters: {
        path: { exhibition_id: number; exhibit_id: number };
      };
      responses: {
        204: unknown;
        403: unknown;
        404: unknown;
        409: unknown;
        422: Schemas.HTTPValidationError;
        500: unknown;
      };
    };
  export type delete_Remove_exhibit_from_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__delete =
    {
      method: "DELETE";
      path: "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}";
      requestFormat: "json";
      responseFormat: "json";
      parameters: {
        path: { exhibition_id: number; exhibit_id: number };
      };
      responses: {
        204: unknown;
        403: unknown;
        404: unknown;
        409: unknown;
        422: Schemas.HTTPValidationError;
        500: unknown;
      };
    };
  export type post_Login_api_staff_auth_login_post = {
    method: "POST";
    path: "/api/staff/auth/login";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.LoginRequest;
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type post_Logout_api_staff_auth_logout_post = {
    method: "POST";
    path: "/api/staff/auth/logout";
    requestFormat: "json";
    responseFormat: "json";
    parameters: never;
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      500: unknown;
    };
  };
  /**
   * Тут можна перевірити, чи дійсна у вас сесія.
   */
  export type get_Check_session_api_staff_auth_validate_get = {
    method: "GET";
    path: "/api/staff/auth/validate";
    requestFormat: "json";
    responseFormat: "json";
    parameters: never;
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      500: unknown;
    };
  };
  export type get_Get_my_profile_api_staff_auth_me_get = {
    method: "GET";
    path: "/api/staff/auth/me";
    requestFormat: "json";
    responseFormat: "json";
    parameters: never;
    responses: {
      200: Schemas.AccountRead;
      403: unknown;
      404: unknown;
      409: unknown;
      500: unknown;
    };
  };
  export type get_Get_exhibits_api_staff_exhibits__get = {
    method: "GET";
    path: "/api/staff/exhibits/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query?: Partial<{
        name: string | null;
        description: string | null;
        period: string | null;
        condition:
          | ("Потребує реставрації" | "Задовільний" | "Хороший" | "Відмінний")
          | null;
        hall_id: number | null;
        responsible_id: number | null;
        page: number;
        page_size: number;
        sort: "name" | "period" | "condition" | "hall_id";
        direction: "asc" | "desc";
      }>;
    };
    responses: {
      200: Schemas.ExhibitPage;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type post_Create_exhibit_api_staff_exhibits__post = {
    method: "POST";
    path: "/api/staff/exhibits/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.ExhibitCreate;
    };
    responses: {
      201: Schemas.ExhibitRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_exhibit_by_id_api_staff_exhibits__id__get = {
    method: "GET";
    path: "/api/staff/exhibits/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      200: Schemas.ExhibitRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type put_Update_exhibit_api_staff_exhibits__id__put = {
    method: "PUT";
    path: "/api/staff/exhibits/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };

      body: Schemas.ExhibitCreate;
    };
    responses: {
      200: Schemas.ExhibitRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type delete_Remove_exhibit_api_staff_exhibits__id__delete = {
    method: "DELETE";
    path: "/api/staff/exhibits/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_accounts_api_staff_accounts__get = {
    method: "GET";
    path: "/api/staff/accounts/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query?: Partial<{
        login: string | null;
        worker_id: number | null;
        is_active: boolean | null;
        can_manage_workers: boolean | null;
        can_manage_positions: boolean | null;
        can_manage_accounts: boolean | null;
        can_manage_halls: boolean | null;
        can_manage_exhibits: boolean | null;
        can_manage_exhibitions: boolean | null;
        can_manage_tickets: boolean | null;
        can_manage_files: boolean | null;
        page: number;
        page_size: number;
        sort:
          | "is_active"
          | "can_manage_workers"
          | "can_manage_positions"
          | "can_manage_accounts"
          | "can_manage_halls"
          | "can_manage_exhibits"
          | "can_manage_exhibitions"
          | "can_manage_tickets"
          | "can_manage_files";
        direction: "asc" | "desc";
      }>;
    };
    responses: {
      200: Schemas.AccountPage;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type post_Create_account_api_staff_accounts__post = {
    method: "POST";
    path: "/api/staff/accounts/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.AccountCreate;
    };
    responses: {
      201: Schemas.AccountRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type put_Change_my_password_api_staff_accounts_me_password_put = {
    method: "PUT";
    path: "/api/staff/accounts/me/password";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.AccountPasswordChange;
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type put_Update_account_api_staff_accounts__id__put = {
    method: "PUT";
    path: "/api/staff/accounts/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };

      body: Schemas.AccountUpdate;
    };
    responses: {
      200: Schemas.AccountRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type delete_Remove_account_api_staff_accounts__id__delete = {
    method: "DELETE";
    path: "/api/staff/accounts/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_all_positions_api_staff_positions__get = {
    method: "GET";
    path: "/api/staff/positions/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: never;
    responses: {
      200: Array<Schemas.PositionRead>;
      403: unknown;
      404: unknown;
      409: unknown;
      500: unknown;
    };
  };
  export type post_Create_position_api_staff_positions__post = {
    method: "POST";
    path: "/api/staff/positions/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.PositionCreate;
    };
    responses: {
      201: Schemas.PositionRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_position_api_staff_positions__id__get = {
    method: "GET";
    path: "/api/staff/positions/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      200: Schemas.PositionRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type delete_Remove_position_api_staff_positions__id__delete = {
    method: "DELETE";
    path: "/api/staff/positions/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      202: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type put_Update_position_api_staff_positions__id__put = {
    method: "PUT";
    path: "/api/staff/positions/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };

      body: Schemas.PositionCreate;
    };
    responses: {
      200: Schemas.PositionRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_halls_api_staff_halls__get = {
    method: "GET";
    path: "/api/staff/halls/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: never;
    responses: {
      200: Array<Schemas.HallRead>;
      403: unknown;
      404: unknown;
      409: unknown;
      500: unknown;
    };
  };
  export type post_Create_hall_api_staff_halls__post = {
    method: "POST";
    path: "/api/staff/halls/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.HallCreate;
    };
    responses: {
      201: Schemas.HallRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_hall_api_staff_halls__id__get = {
    method: "GET";
    path: "/api/staff/halls/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      200: Schemas.HallRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type put_Update_hall_api_staff_halls__id__put = {
    method: "PUT";
    path: "/api/staff/halls/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };

      body: Schemas.HallCreate;
    };
    responses: {
      200: Schemas.HallRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type delete_Remove_hall_api_staff_halls__id__delete = {
    method: "DELETE";
    path: "/api/staff/halls/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_workers_api_staff_workers__get = {
    method: "GET";
    path: "/api/staff/workers/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: never;
    responses: {
      200: Array<Schemas.WorkerRead>;
      403: unknown;
      404: unknown;
      409: unknown;
      500: unknown;
    };
  };
  export type post_Create_worker_api_staff_workers__post = {
    method: "POST";
    path: "/api/staff/workers/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.WorkerCreate;
    };
    responses: {
      201: Schemas.WorkerRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_worker_api_staff_workers__id__get = {
    method: "GET";
    path: "/api/staff/workers/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      200: Schemas.WorkerRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type put_Update_worker_api_staff_workers__id__put = {
    method: "PUT";
    path: "/api/staff/workers/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };

      body: Schemas.WorkerCreate;
    };
    responses: {
      200: Schemas.WorkerRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type delete_Remove_worker_api_staff_workers__id__delete = {
    method: "DELETE";
    path: "/api/staff/workers/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_tickets_api_staff_tickets__get = {
    method: "GET";
    path: "/api/staff/tickets/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query?: Partial<{
        exhibition_ids: Array<number>;
        categories: Array<"Дорослий" | "Студент" | "Дитячий" | "Пільговий">;
        issued_by_ids: Array<number>;
        statuses: Array<"purchased" | "used" | "refunded">;
        min_price: number | string | null;
        max_price: number | string | null;
        purchased_from: string | null;
        purchased_to: string | null;
        page: number;
        page_size: number;
        sort:
          | "exhibition_id"
          | "category"
          | "issued_by"
          | "price"
          | "purchased_at"
          | "status";
        direction: "asc" | "desc";
      }>;
    };
    responses: {
      200: Schemas.TicketsPage;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  /**
   * Issue a ticket. Must have permission to do that.
   */
  export type post_Post_ticket_api_staff_tickets__post = {
    method: "POST";
    path: "/api/staff/tickets/";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      body: Schemas.TicketCreate;
    };
    responses: {
      201: Schemas.TicketRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_ticket_price_api_staff_tickets_price_get = {
    method: "GET";
    path: "/api/staff/tickets/price";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query: {
        exhibition_id?: number | null;
        category: "Дорослий" | "Студент" | "Дитячий" | "Пільговий";
      };
    };
    responses: {
      200: Schemas.TicketPriceModel;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_ticket_by_id_api_staff_tickets__id__get = {
    method: "GET";
    path: "/api/staff/tickets/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      200: Schemas.TicketRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type post_Activate_ticket_by_id_api_staff_tickets__id__activate_post =
    {
      method: "POST";
      path: "/api/staff/tickets/{id}/activate";
      requestFormat: "json";
      responseFormat: "json";
      parameters: {
        path: { id: number };
      };
      responses: {
        204: unknown;
        403: unknown;
        404: unknown;
        409: unknown;
        422: Schemas.HTTPValidationError;
        500: unknown;
      };
    };
  export type post_Refund_ticket_by_id_api_staff_tickets__id__refund_post = {
    method: "POST";
    path: "/api/staff/tickets/{id}/refund";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_files_api_staff_files_get = {
    method: "GET";
    path: "/api/staff/files";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query?: Partial<{
        mime: Array<string>;
        uploaded_by: Array<number>;
        original_name: string | null;
        is_public: boolean | null;
        size_bytes_min: number | null;
        size_bytes_max: number | null;
        uploaded_at_min: string | null;
        uploaded_at_max: string | null;
        page: number;
        page_size: number;
        sort: "id" | "name" | "size" | "uploaded_at";
        direction: "asc" | "desc";
      }>;
    };
    responses: {
      200: Schemas.FilesPage;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type post_Create_upload_file_api_staff_files_image_post = {
    method: "POST";
    path: "/api/staff/files/image";
    requestFormat: "form-data";
    responseFormat: "json";
    parameters: {
      body: Schemas.Body_create_upload_file_api_staff_files_image_post;
    };
    responses: {
      201: Schemas.FileRead;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  /**
   * This route allows authenticated users to change file visibility.
   */
  export type patch_Update_file_visibility_api_staff_files__id__visibility_patch =
    {
      method: "PATCH";
      path: "/api/staff/files/{id}/visibility";
      requestFormat: "json";
      responseFormat: "json";
      parameters: {
        path: { id: number };

        body: Schemas.FileVisibilityUpdate;
      };
      responses: {
        200: Schemas.FileVisibilityUpdate;
        403: unknown;
        404: unknown;
        409: unknown;
        422: Schemas.HTTPValidationError;
        500: unknown;
      };
    };
  /**
   * Everyone can access file, if it is public. But not all files are public...
   */
  export type get_Get_file_api_files__id__get = {
    method: "GET";
    path: "/api/files/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      200: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type delete_Delete_file_api_staff_files__id__delete = {
    method: "DELETE";
    path: "/api/staff/files/{id}";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      path: { id: number };
    };
    responses: {
      204: unknown;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  /**
   * Публічно доступний запит для пошуку експонатів.
   */
  export type get_Get_exhibits_api_exhibits_get = {
    method: "GET";
    path: "/api/exhibits";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query?: Partial<{
        name: string | null;
        description: string | null;
        period: string | null;
        condition:
          | ("Потребує реставрації" | "Задовільний" | "Хороший" | "Відмінний")
          | null;
        hall_id: number | null;
        responsible_id: number | null;
        page: number;
        page_size: number;
        sort: "name" | "period" | "condition" | "hall_id";
        direction: "asc" | "desc";
      }>;
    };
    responses: {
      200: Schemas.PublicExhibitPage;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Get_exhibitions_api_exhibitions_get = {
    method: "GET";
    path: "/api/exhibitions";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query?: Partial<{
        title: string | null;
        description: string | null;
        start_date: string | null;
        end_date: string | null;
        responsible_id: number | null;
        page: number;
        page_size: number;
        sort: "title" | "start_date" | "end_date" | "responsible_id";
        direction: "asc" | "desc";
      }>;
    };
    responses: {
      200: Schemas.ExhibitionPage;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };
  export type get_Finance_statistics_api_staff_statistics_finance_general_get =
    {
      method: "GET";
      path: "/api/staff/statistics/finance/general";
      requestFormat: "json";
      responseFormat: "json";
      parameters: {
        query: { start: string; end: string };
      };
      responses: {
        200: Schemas.FinanceStatistics;
        403: unknown;
        404: unknown;
        409: unknown;
        422: Schemas.HTTPValidationError;
        500: unknown;
      };
    };
  export type get_Sells_dynamics_api_staff_statistics_finance_dynamics_get = {
    method: "GET";
    path: "/api/staff/statistics/finance/dynamics";
    requestFormat: "json";
    responseFormat: "json";
    parameters: {
      query: {
        start: string;
        end: string;
        sampling: "day" | "week" | "month" | "year";
      };
    };
    responses: {
      200: Schemas.SalesDynamics;
      403: unknown;
      404: unknown;
      409: unknown;
      422: Schemas.HTTPValidationError;
      500: unknown;
    };
  };

  // </Endpoints>
}

// <EndpointByMethod>
export type EndpointByMethod = {
  get: {
    "/api/health": Endpoints.get_Health_api_health_get;
    "/api/staff/exhibitions/": Endpoints.get_Get_exhibitions_api_staff_exhibitions__get;
    "/api/staff/exhibitions/{id}": Endpoints.get_Get_exhibition_by_id_api_staff_exhibitions__id__get;
    "/api/staff/auth/validate": Endpoints.get_Check_session_api_staff_auth_validate_get;
    "/api/staff/auth/me": Endpoints.get_Get_my_profile_api_staff_auth_me_get;
    "/api/staff/exhibits/": Endpoints.get_Get_exhibits_api_staff_exhibits__get;
    "/api/staff/exhibits/{id}": Endpoints.get_Get_exhibit_by_id_api_staff_exhibits__id__get;
    "/api/staff/accounts/": Endpoints.get_Get_accounts_api_staff_accounts__get;
    "/api/staff/positions/": Endpoints.get_Get_all_positions_api_staff_positions__get;
    "/api/staff/positions/{id}": Endpoints.get_Get_position_api_staff_positions__id__get;
    "/api/staff/halls/": Endpoints.get_Get_halls_api_staff_halls__get;
    "/api/staff/halls/{id}": Endpoints.get_Get_hall_api_staff_halls__id__get;
    "/api/staff/workers/": Endpoints.get_Get_workers_api_staff_workers__get;
    "/api/staff/workers/{id}": Endpoints.get_Get_worker_api_staff_workers__id__get;
    "/api/staff/tickets/": Endpoints.get_Get_tickets_api_staff_tickets__get;
    "/api/staff/tickets/price": Endpoints.get_Get_ticket_price_api_staff_tickets_price_get;
    "/api/staff/tickets/{id}": Endpoints.get_Get_ticket_by_id_api_staff_tickets__id__get;
    "/api/staff/files": Endpoints.get_Get_files_api_staff_files_get;
    "/api/files/{id}": Endpoints.get_Get_file_api_files__id__get;
    "/api/exhibits": Endpoints.get_Get_exhibits_api_exhibits_get;
    "/api/exhibitions": Endpoints.get_Get_exhibitions_api_exhibitions_get;
    "/api/staff/statistics/finance/general": Endpoints.get_Finance_statistics_api_staff_statistics_finance_general_get;
    "/api/staff/statistics/finance/dynamics": Endpoints.get_Sells_dynamics_api_staff_statistics_finance_dynamics_get;
  };
  post: {
    "/api/staff/exhibitions/": Endpoints.post_Create_exhibition_api_staff_exhibitions__post;
    "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}": Endpoints.post_Add_exhibit_to_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__post;
    "/api/staff/auth/login": Endpoints.post_Login_api_staff_auth_login_post;
    "/api/staff/auth/logout": Endpoints.post_Logout_api_staff_auth_logout_post;
    "/api/staff/exhibits/": Endpoints.post_Create_exhibit_api_staff_exhibits__post;
    "/api/staff/accounts/": Endpoints.post_Create_account_api_staff_accounts__post;
    "/api/staff/positions/": Endpoints.post_Create_position_api_staff_positions__post;
    "/api/staff/halls/": Endpoints.post_Create_hall_api_staff_halls__post;
    "/api/staff/workers/": Endpoints.post_Create_worker_api_staff_workers__post;
    "/api/staff/tickets/": Endpoints.post_Post_ticket_api_staff_tickets__post;
    "/api/staff/tickets/{id}/activate": Endpoints.post_Activate_ticket_by_id_api_staff_tickets__id__activate_post;
    "/api/staff/tickets/{id}/refund": Endpoints.post_Refund_ticket_by_id_api_staff_tickets__id__refund_post;
    "/api/staff/files/image": Endpoints.post_Create_upload_file_api_staff_files_image_post;
  };
  put: {
    "/api/staff/exhibitions/{id}": Endpoints.put_Edit_exhibition_api_staff_exhibitions__id__put;
    "/api/staff/exhibits/{id}": Endpoints.put_Update_exhibit_api_staff_exhibits__id__put;
    "/api/staff/accounts/me/password": Endpoints.put_Change_my_password_api_staff_accounts_me_password_put;
    "/api/staff/accounts/{id}": Endpoints.put_Update_account_api_staff_accounts__id__put;
    "/api/staff/positions/{id}": Endpoints.put_Update_position_api_staff_positions__id__put;
    "/api/staff/halls/{id}": Endpoints.put_Update_hall_api_staff_halls__id__put;
    "/api/staff/workers/{id}": Endpoints.put_Update_worker_api_staff_workers__id__put;
  };
  delete: {
    "/api/staff/exhibitions/{id}": Endpoints.delete_Remove_exhibition_api_staff_exhibitions__id__delete;
    "/api/staff/exhibitions/{exhibition_id}/exhibits/{exhibit_id}": Endpoints.delete_Remove_exhibit_from_exhibition_api_staff_exhibitions__exhibition_id__exhibits__exhibit_id__delete;
    "/api/staff/exhibits/{id}": Endpoints.delete_Remove_exhibit_api_staff_exhibits__id__delete;
    "/api/staff/accounts/{id}": Endpoints.delete_Remove_account_api_staff_accounts__id__delete;
    "/api/staff/positions/{id}": Endpoints.delete_Remove_position_api_staff_positions__id__delete;
    "/api/staff/halls/{id}": Endpoints.delete_Remove_hall_api_staff_halls__id__delete;
    "/api/staff/workers/{id}": Endpoints.delete_Remove_worker_api_staff_workers__id__delete;
    "/api/staff/files/{id}": Endpoints.delete_Delete_file_api_staff_files__id__delete;
  };
  patch: {
    "/api/staff/files/{id}/visibility": Endpoints.patch_Update_file_visibility_api_staff_files__id__visibility_patch;
  };
};

// </EndpointByMethod>

// <EndpointByMethod.Shorthands>
export type GetEndpoints = EndpointByMethod["get"];
export type PostEndpoints = EndpointByMethod["post"];
export type PutEndpoints = EndpointByMethod["put"];
export type DeleteEndpoints = EndpointByMethod["delete"];
export type PatchEndpoints = EndpointByMethod["patch"];
// </EndpointByMethod.Shorthands>
