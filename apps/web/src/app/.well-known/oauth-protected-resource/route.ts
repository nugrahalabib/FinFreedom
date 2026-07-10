import { NextResponse } from "next/server";

export async function GET() {
  const metadata = {
    resource: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    authorization_servers: [process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"],
    scopes_supported: ["finance:read", "finance:write", "finance:admin"],
    bearer_methods_supported: ["header"],
  };

  return NextResponse.json(metadata, {
    headers: { "Content-Type": "application/json" },
  });
}
