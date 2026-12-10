import { NextResponse } from "next/server";

export function GET() {
  const response = NextResponse.redirect("http://127.0.0.1:3101/");

  response.cookies.delete("fixture-session");

  return response;
}
