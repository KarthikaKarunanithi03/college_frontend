// utils/auth.ts
import * as jwt_decode from "jwt-decode";

export const getToken = (): string | null => localStorage.getItem("token");

export const getRole = (): string | null => {
  const token = getToken();
  if (!token) return null;
  const decoded: any = (jwt_decode as any)(token); // cast to any to make callable
  return decoded.sub.split(":")[0];
};

export const getUserIdFromToken = (): number | null => {
  const token = getToken();
  if (!token) return null;
  const decoded: any = (jwt_decode as any)(token);
  return parseInt(decoded.sub.split(":")[1]);
};
