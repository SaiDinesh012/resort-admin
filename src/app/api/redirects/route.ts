import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Redirect from "@/lib/models/Redirect";
import { requireAdminApi } from "@/lib/auth";
import { normalizeInternalRedirectPath } from "@/lib/slug";

async function resolveFinalTargetAndCheckLoop(fromPath: string, toPath: string): Promise<string> {
  let finalTarget = toPath;
  const visited = new Set([fromPath]);
  for (let i = 0; i < 10; i++) {
    if (visited.has(finalTarget)) {
      throw new Error("Redirect loop detected (destination resolves back to source path).");
    }
    visited.add(finalTarget);
    const nextRule = (await Redirect.findOne({ fromPath: finalTarget, isActive: true }).lean()) as any;
    if (!nextRule || !nextRule.toPath) break;
    finalTarget = nextRule.toPath;
  }
  return finalTarget;
}

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("activeOnly") === "true";
    const query = activeOnly ? { isActive: true } : {};
    const rules = await Redirect.find(query).sort({ createdAt: -1 });
    return NextResponse.json(rules);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch redirects" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { fromPath, toPath, statusCode = 301, isActive = true, notes = "" } = await request.json();

    if (!fromPath || !toPath) {
      return NextResponse.json({ error: "Both fromPath and toPath are required." }, { status: 400 });
    }

    let cleanFrom: string;
    let cleanTo: string;
    try {
      cleanFrom = normalizeInternalRedirectPath(fromPath);
      cleanTo = normalizeInternalRedirectPath(toPath);
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    if (cleanFrom === cleanTo) {
      return NextResponse.json(
        { error: "Source and destination paths cannot match (loop prevented)." },
        { status: 400 }
      );
    }

    let resolvedTarget: string;
    try {
      resolvedTarget = await resolveFinalTargetAndCheckLoop(cleanFrom, cleanTo);
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    const existing = await Redirect.findOne({ fromPath: cleanFrom });
    if (existing) {
      return NextResponse.json(
        { error: `A redirect rule for '${cleanFrom}' already exists.` },
        { status: 409 }
      );
    }

    await Redirect.updateMany(
      { toPath: cleanFrom, fromPath: { $ne: resolvedTarget } },
      { $set: { toPath: resolvedTarget } }
    );

    const parsedCode = Number(statusCode);
    const safeStatusCode: 301 | 302 | 307 | 308 =
      parsedCode === 302 || parsedCode === 307 || parsedCode === 308 ? parsedCode : 301;

    const rule = await Redirect.create({
      id: `redir-${Date.now()}`,
      fromPath: cleanFrom,
      toPath: resolvedTarget,
      statusCode: safeStatusCode,
      isActive: Boolean(isActive),
      source: "manual",
      notes,
    });

    return NextResponse.json(rule, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create redirect rule" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: "Redirect ID is required" }, { status: 400 });

    const existing = await Redirect.findOne({ id });
    if (!existing) return NextResponse.json({ error: "Redirect rule not found" }, { status: 404 });

    try {
      if (updates.fromPath) updates.fromPath = normalizeInternalRedirectPath(updates.fromPath);
      if (updates.toPath) updates.toPath = normalizeInternalRedirectPath(updates.toPath);
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    const nextFrom = updates.fromPath || existing.fromPath;
    const nextTo = updates.toPath || existing.toPath;

    if (nextFrom === nextTo) {
      return NextResponse.json({ error: "Source and destination cannot match." }, { status: 400 });
    }

    try {
      updates.toPath = await resolveFinalTargetAndCheckLoop(nextFrom, nextTo);
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    const updated = await Redirect.findOneAndUpdate({ id }, { $set: updates }, { new: true });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update redirect rule" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Redirect ID is required" }, { status: 400 });

    const deleted = await Redirect.findOneAndDelete({ id });
    if (!deleted) return NextResponse.json({ error: "Redirect rule not found" }, { status: 404 });

    return NextResponse.json({ success: true, message: "Redirect rule deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete redirect rule" }, { status: 500 });
  }
}
