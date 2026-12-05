import { useContext, useEffect, useState } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import { H3 } from "../components/Headers";
import Input from "../components/Input";
import { AppContext } from "../features/AppContext";
import type { AccountRead, ApiClient } from "../api/generated/client";
import { useNavigate } from "react-router";

async function login(
  api: ApiClient,
  login: string,
  password: string,
): Promise<AccountRead> {
  const response = await api.post("/api/staff/auth/login", {
    body: { login, password },
    withResponse: true,
  });

  if (!response.ok) {
    throw new Error("Login failed.");
  }

  const account: AccountRead = await api.get("/api/staff/auth/me");

  if (!account) {
    throw new Error("Login successful, but failed to fetch account.");
  }

  return account;
}

function LoginPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const navigate = useNavigate();
  const { api, currentAccount, setCurrentAccount } = context;

  const [curLogin, setCurrLogin] = useState<string>("");
  const [curPwd, setCurrPwd] = useState<string>("");

  useEffect(() => {
    if (currentAccount !== null) {
      navigate("/staff/me", { replace: true });
    }
  }, [currentAccount, navigate]);

  // TODO: після логіну перекидати на якусь сторінку для працівників
  async function onLoginClick() {
    try {
      const myAcc = await login(api, curLogin, curPwd);
      if (myAcc) setCurrentAccount(myAcc);
      console.log("Login successful!");
    } catch (error) {
      alert("Не вдалося увійти.");
      console.error(error);
    }
  }

  return (
    <main className="w-full flex-1 flex flex-col justify-center content-center">
      <Card className="flex flex-col gap-3 px-20 py-20 mx-auto">
        <H3 className="text-center">Login</H3>
        <Input
          value={curLogin}
          onChange={(e) => {
            setCurrLogin(e.target.value);
          }}
          id={"login-input"}
          label="Логін"
          className={""}
        />
        <Input
          value={curPwd}
          onChange={(e) => {
            setCurrPwd(e.target.value);
          }}
          id={"pwd-input"}
          label="Пароль"
          type="password"
          className={""}
        />
        <Button
          className="mt-5"
          onClick={() => {
            onLoginClick();
          }}
        >
          Авторизуватися
        </Button>
      </Card>
    </main>
  );
}

export default LoginPage;
