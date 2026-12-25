import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

type Cert = {
  name: string;
  issuer: string;
  category: string;
  issued: string | null;
  in_progress: boolean;
  verify_url: string | null;
};

export async function GET() {
  try {
    const raw = readFileSync(join(process.cwd(), "data", "certs.json"), "utf-8");
    const all: Cert[] = JSON.parse(raw);

    const issued = all.filter((c) => !c.in_progress);
    const inProgress = all.filter((c) => c.in_progress);

    const byCategory: Record<string, Cert[]> = {};
    for (const cert of all) {
      if (!byCategory[cert.category]) byCategory[cert.category] = [];
      byCategory[cert.category].push(cert);
    }

    return NextResponse.json(
      { count: issued.length, in_progress_count: inProgress.length, by_category: byCategory, in_progress: inProgress, all },
      { headers: { "Cache-Control": "public, max-age=3600" } }
    );
  } catch {
    return NextResponse.json({ count: 0, in_progress_count: 0, by_category: {}, in_progress: [], all: [] }, { status: 200 });
  }
}
