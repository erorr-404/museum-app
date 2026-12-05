from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt, SecretStr

from app.models.worker_brief import WorkerBrief

Password = Annotated[SecretStr, Field(min_length=1, max_length=1024)]
AccountSort = Literal[
    "is_active",
    "can_manage_workers",
    "can_manage_positions",
    "can_manage_accounts",
    "can_manage_halls",
    "can_manage_exhibits",
    "can_manage_exhibitions",
    "can_manage_tickets",
    "can_manage_files",
]


class AccountBase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    login: str = Field(max_length=32)
    worker_id: NonNegativeInt

    can_manage_workers: bool = False
    can_manage_positions: bool = False
    can_manage_accounts: bool = False
    can_manage_halls: bool = False
    can_manage_exhibits: bool = False
    can_manage_exhibitions: bool = False
    can_manage_tickets: bool = False
    can_manage_files: bool = False


class AccountWrite(AccountBase):
    login: str = Field(min_length=1, max_length=32)
    is_active: bool = True


class AccountCreate(AccountWrite):
    password: Password


class AccountUpdate(AccountWrite):
    password: Password | None = None


class AccountPasswordChange(BaseModel):
    model_config = ConfigDict(extra="forbid")

    current_password: Password
    new_password: Password


class AccountRead(AccountBase):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
    is_active: bool = False
    worker: WorkerBrief


class AccountQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")

    login: str | None = Field(default=None, min_length=1, max_length=32)
    worker_id: NonNegativeInt | None = None
    is_active: bool | None = None
    can_manage_workers: bool | None = None
    can_manage_positions: bool | None = None
    can_manage_accounts: bool | None = None
    can_manage_halls: bool | None = None
    can_manage_exhibits: bool | None = None
    can_manage_exhibitions: bool | None = None
    can_manage_tickets: bool | None = None
    can_manage_files: bool | None = None

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=25, ge=1, le=255)
    sort: AccountSort = "is_active"
    direction: Literal["asc", "desc"] = "desc"


class AccountPage(BaseModel):
    items: list[AccountRead]
    page: int
    page_size: int
    total: int


class AccountBrief(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: NonNegativeInt
    login: str = Field(max_length=32)
    is_active: bool
    worker: WorkerBrief
