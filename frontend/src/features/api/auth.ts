import type { AccountRead } from "../../api/generated/client";

async function login(login: String, password: String): Promise<boolean> {
  const reqBody = {
    login,
    password,
  };

  try {
    const response: Response = await fetch("/api/staff/auth/login", {
      method: "post",
      body: JSON.stringify(reqBody),
    });

    if (response.ok) {
      console.log("Successfully logged in!");
      return true;
    } else if (response.status == 422) {
      console.warn("Invalid credentials.");
      return false;
    } else {
      console.error(`Request failed with code ${response.status}.`);
      return false;
    }
  } catch (error) {
    console.error(error);
    return false;
  }
}

async function logout() {
  try {
    const response = await fetch("/api/staff/auth/logout");

    if (response.ok) {
      console.log("Logged out.");
      return;
    } else {
      console.error(`Logout failed with code ${response.status}.`);
      return;
    }
  } catch (error) {
    console.error(error);
  }
}

// TODO: get my account
// async function getMyAccount(): Promise<AccountRead | null> {
//   const response = await fetch("/api/staff/auth/me");

//   if (response.status === 401) {
//     return null;
//   }

//   if (!response.ok) {
//     throw new Error(
//       `GET /api/staff/auth/me failed with code ${response.status}`,
//     );
//   }

//   const raw = await response.json();
//   return AccountReadSchema.parse(raw);
// }
