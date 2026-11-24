from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt

Permission = bool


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


class AccountCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    password_hash: str = Field(max_length=255)


class AccountRead(AccountBase):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    id: NonNegativeInt
    is_active: bool = False
