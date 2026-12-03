import { revalidateTag } from "next/cache";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  revalidateTag("experience", "max");
  return Response.json({ revalidated: true });
}
