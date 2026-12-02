import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { aspirasiFormSchema } from "@/lib/aspirasi-schema";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const memoryRateStore = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function hashIp(ip: string): string {
  const salt =
    process.env.TURNSTILE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "bemu-samudra-baswara-rate-limit";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

function checkMemoryRateLimit(ipHash: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const existing = (memoryRateStore.get(ipHash) ?? []).filter((ts) => ts >= cutoff);

  if (existing.length >= RATE_MAX_REQUESTS) {
    memoryRateStore.set(ipHash, existing);
    return false;
  }

  existing.push(now);
  memoryRateStore.set(ipHash, existing);
  return true;
}

async function verifyTurnstileToken(token: string, remoteIp: string): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return false;
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: token,
  });

  if (remoteIp !== "unknown") {
    body.set("remoteip", remoteIp);
  }

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    return false;
  }

  const outcome = (await response.json()) as { success?: boolean };
  return outcome.success === true;
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Format permintaan tidak valid (JSON diperlukan)." },
      { status: 400 }
    );
  }

  const parsed = aspirasiFormSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "umum");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Periksa kembali isian formulir Anda.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  // Lapisan 1: Honeypot (balas sukses semu tanpa menyimpan)
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, message: "Aspirasi Anda berhasil diterima." },
      { status: 200 }
    );
  }

  // Lapisan 2: Rate limiting per IP (maks 5 kiriman per 15 menit)
  const clientIp = getClientIp(request);
  const ipHash = hashIp(clientIp);
  const serviceClient = createSupabaseServiceClient();

  let allowed = true;
  if (serviceClient) {
    const { data: rpcData, error: rpcError } = await serviceClient.rpc(
      "check_and_record_aspirasi_rate_limit",
      {
        p_ip_hash: ipHash,
        p_window_seconds: Math.floor(RATE_WINDOW_MS / 1000),
        p_max_requests: RATE_MAX_REQUESTS,
      }
    );

    if (!rpcError && typeof rpcData === "boolean") {
      allowed = rpcData;
    } else {
      allowed = checkMemoryRateLimit(ipHash);
    }
  } else {
    allowed = checkMemoryRateLimit(ipHash);
  }

  if (!allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Terlalu banyak kiriman dari jaringan Anda. Coba kembali dalam 15 menit.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.floor(RATE_WINDOW_MS / 1000)),
        },
      }
    );
  }

  // Lapisan 3: Cloudflare Turnstile
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (turnstileSecret) {
    if (!parsed.data.turnstileToken.trim()) {
      return NextResponse.json(
        {
          ok: false,
          message: "Selesaikan verifikasi keamanan Turnstile terlebih dahulu.",
          fieldErrors: {
            turnstileToken: "Verifikasi keamanan wajib diselesaikan.",
          },
        },
        { status: 400 }
      );
    }

    const isHuman = await verifyTurnstileToken(parsed.data.turnstileToken, clientIp);
    if (!isHuman) {
      return NextResponse.json(
        {
          ok: false,
          message: "Verifikasi keamanan gagal atau kedaluwarsa. Silakan ulangi.",
          fieldErrors: {
            turnstileToken: "Verifikasi keamanan tidak valid.",
          },
        },
        { status: 400 }
      );
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      {
        ok: false,
        message: "Proteksi anti-spam Turnstile belum dikonfigurasi di server.",
      },
      { status: 503 }
    );
  }

  if (!serviceClient) {
    return NextResponse.json(
      {
        ok: false,
        message: "Penyimpanan aspirasi (SUPABASE_SERVICE_ROLE_KEY) belum dikonfigurasi di server.",
      },
      { status: 503 }
    );
  }

  const isAnonim = parsed.data.anonim;
  const namaPengirim = isAnonim ? null : parsed.data.nama_pengirim || null;
  const kontakPengirim = isAnonim ? null : parsed.data.kontak_pengirim || null;

  const { error: insertError } = await serviceClient.from("aspirasi").insert({
    kategori: parsed.data.kategori,
    isi: parsed.data.isi,
    anonim: isAnonim,
    nama_pengirim: namaPengirim,
    kontak_pengirim: kontakPengirim,
    status: "baru",
  });

  if (insertError) {
    return NextResponse.json(
      {
        ok: false,
        message: "Terjadi gangguan saat menyimpan aspirasi. Silakan coba beberapa saat lagi.",
      },
      { status: 500 }
    );
  }

  revalidatePath("/admin");
  revalidatePath("/admin/aspirasi");

  return NextResponse.json(
    {
      ok: true,
      message: "Aspirasi Anda berhasil dikirim dan diteruskan ke Kementerian Dalam Negeri.",
    },
    { status: 201 }
  );
}
