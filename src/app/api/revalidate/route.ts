import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

function isSecretValid(provided: string, expected: string): boolean {
  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

/**
 * On-demand TMDB metadata catalog revalidation endpoint.
 * Note: This only refreshes public TMDB metadata cache and is distinct from
 * future authorized media/subtitle synchronization.
 */
export async function POST(request: Request) {
  const expectedSecret = process.env.REVALIDATION_SECRET?.trim();

  if (!expectedSecret) {
    return NextResponse.json(
      { ok: false, error: "Chưa cấu hình REVALIDATION_SECRET trên máy chủ." },
      {
        status: 503,
        headers: { "Cache-Control": "private, no-store, max-age=0" },
      },
    );
  }

  const providedSecret = request.headers.get("x-revalidation-secret")?.trim() ?? "";

  if (!providedSecret || !isSecretValid(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { ok: false, error: "Không có quyền làm mới danh mục." },
      {
        status: 401,
        headers: { "Cache-Control": "private, no-store, max-age=0" },
      },
    );
  }

  revalidateTag("tmdb-catalog");
  revalidatePath("/");

  return NextResponse.json(
    {
      ok: true,
      revalidatedTag: "tmdb-catalog",
      revalidatedAt: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    },
  );
}
