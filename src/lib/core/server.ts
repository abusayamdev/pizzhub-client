import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { signAccessToken } from "@/lib/core/jwt";

// Server-side session helpers used by dashboard layouts (requireRole)
// and by lib/api modules when calling the protected Express APIs.
export const getSession = async () => {
  "use server";
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return session;
  } catch (error) {
    // A cold/slow database must not crash the whole page — treat it
    // like "not signed in" so guards send the user to sign-in, where
    // a refresh works once MongoDB is awake again.
    console.error("Get session failed:", error);
    return null;
  }
};

// Signs a short-lived JWT for the signed-in user. The Express API
// verifies this token instead of reading Better Auth's session collection.
export const getToken = async () => {
  const session = await getSession();
  if (!session || !session.user?.id) {
    redirect("/unauthorized");
  }
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not set; cannot sign API access token.");
    redirect("/unauthorized");
  }
  return signAccessToken({
    id: session.user.id,
    role: session.user.role as string | undefined,
  });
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
