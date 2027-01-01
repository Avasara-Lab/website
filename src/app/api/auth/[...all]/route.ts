import { SERVICE_UNAVAILABLE } from "@/lib/app-labels";
import { getAuth } from "@/server/auth/auth";

async function handleAuth(request: Request) {
  try {
    const response = await getAuth().handler(request);
    if (response.status >= 500) {
      return Response.json({ message: SERVICE_UNAVAILABLE, error: SERVICE_UNAVAILABLE }, { status: 503 });
    }
    return response;
  } catch (error) {
    console.error(error);
    return Response.json({ message: SERVICE_UNAVAILABLE, error: SERVICE_UNAVAILABLE }, { status: 503 });
  }
}

export function GET(request: Request) {
  return handleAuth(request);
}

export function POST(request: Request) {
  return handleAuth(request);
}
