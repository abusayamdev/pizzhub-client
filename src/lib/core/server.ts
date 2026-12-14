import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Server-side session helpers used by dashboard layouts (requireRole)
// and by lib/api modules when calling the protected Express APIs.
export const getSession = async () => {
  "use server";
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
};

export const getToken = async () => {
  const session = await getSession();
  if (!session || !session.session?.token) {
    redirect("/unauthorized");
  }
  return session.session.token;
};

export const authFetch = async (api: string) => {
  const token = await getToken();
  const res = await fetch(api, {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized");
  }
  return res;
};

export const protectedMutation = async (
  api: string,
  method: string,
  data?: unknown
) => {
  const token = await getToken();
  const res = await fetch(api, {
    method: method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: data ? JSON.stringify(data) : null,
  });
  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized");
  }
  return res;
};

export const requireRole = async (role: string) => {
  const session = await getSession();
  // Logged-out visitors belong on the sign-in page; a signed-in user
  // with the wrong role (or a blocked account) gets unauthorized.
  if (!session) {
    redirect("/sign-in");
  }
  if (
    (session.user?.role as string) !== role ||
    session.user?.isBlocked
  ) {
    redirect("/unauthorized");
  }
  return session;
};
