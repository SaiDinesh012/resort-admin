import type { Model } from "mongoose";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function generateSlug(title: string, uniqueSuffix?: string): string {
  const base = String(title || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!base) {
    throw new Error("A valid title is required to generate a URL slug.");
  }

  return uniqueSuffix ? `${base}-${uniqueSuffix}` : base;
}

export function isValidSlug(slug: string): boolean {
  if (!slug || typeof slug !== "string") return false;
  return SLUG_REGEX.test(slug.trim()) && slug.trim().length <= 160;
}

export function normalizeInternalRedirectPath(
  input: string,
  siteUrl: string = process.env.NEXT_PUBLIC_SITE_URL || "https://royalgrandin.com"
): string {
  if (!input || typeof input !== "string") {
    throw new Error("Redirect path is required.");
  }

  let raw = input.trim();
  if (/[\r\n\0\\]/.test(raw)) {
    throw new Error("Invalid characters in redirect path.");
  }
  if (/^(javascript|data|vbscript):/i.test(raw)) {
    throw new Error("Unsafe redirect scheme rejected.");
  }

  const origin = String(siteUrl || "").replace(/\/+$/, "");
  if (origin && (raw.startsWith(`${origin}/`) || raw === origin)) {
    raw = raw.slice(origin.length) || "/";
  }

  if (/^https?:\/\//i.test(raw) || raw.startsWith("//")) {
    throw new Error(
      "External or protocol-relative redirect destinations are not permitted (internal paths only)."
    );
  }

  const normalized = (raw.startsWith("/") ? raw : `/${raw}`).replace(/\/{2,}/g, "/");
  return normalized.length > 1 ? normalized.replace(/\/+$/, "") : normalized;
}

export async function generateUniqueSlug(
  model: Model<any>,
  titleOrSlug: string,
  excludeId?: string | null
): Promise<string> {
  const baseSlug = generateSlug(titleOrSlug);

  const buildQuery = (candidate: string) => {
    const query: Record<string, any> = { slug: candidate };
    if (excludeId) {
      if (/^[0-9a-fA-F]{24}$/.test(String(excludeId))) {
        query._id = { $ne: excludeId };
      } else {
        query.id = { $ne: excludeId };
      }
    }
    return query;
  };

  const existing = await model.findOne(buildQuery(baseSlug)).lean();
  if (!existing) return baseSlug;

  let counter = 2;
  while (counter < 100) {
    const candidate = `${baseSlug}-${counter}`;
    const clash = await model.findOne(buildQuery(candidate)).lean();
    if (!clash) return candidate;
    counter += 1;
  }

  return `${baseSlug}-${Date.now().toString().slice(-6)}`;
}

export async function createWithUniqueSlug<T = any>(
  model: Model<any>,
  titleOrSlug: string,
  buildDocFn: (slug: string) => Record<string, any>
): Promise<T> {
  let attempt = 0;
  let lastError: any = null;
  while (attempt < 5) {
    const seed = attempt === 0 ? titleOrSlug : `${titleOrSlug}-${attempt + 1}`;
    const slug = await generateUniqueSlug(model, seed);
    try {
      return (await model.create(buildDocFn(slug))) as T;
    } catch (err: any) {
      const isSlugDup =
        err &&
        err.code === 11000 &&
        (err.keyPattern?.slug || String(err.message || "").includes("slug"));
      if (isSlugDup) {
        attempt += 1;
        lastError = err;
        continue;
      }
      throw err;
    }
  }
  throw lastError || new Error("Failed to create record with a unique slug after retries.");
}

export async function upsertAutoSlugRedirect(
  RedirectModel: Model<any>,
  oldPath: string,
  newPath: string
) {
  const cleanOld = normalizeInternalRedirectPath(oldPath);
  const cleanNew = normalizeInternalRedirectPath(newPath);
  if (cleanOld === cleanNew) return null;

  await RedirectModel.updateMany(
    { toPath: cleanOld, fromPath: { $ne: cleanNew } },
    { $set: { toPath: cleanNew, isActive: true } }
  );

  await RedirectModel.deleteMany({ fromPath: cleanNew });

  return RedirectModel.findOneAndUpdate(
    { fromPath: cleanOld },
    {
      id: `redir-auto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromPath: cleanOld,
      toPath: cleanNew,
      statusCode: 301,
      isActive: true,
      source: "auto_slug",
    },
    { upsert: true, new: true }
  );
}

export async function syncEntityRedirectState(
  RedirectModel: Model<any>,
  routePrefix: string,
  currentSlug: string,
  previousSlugs: string[] = [],
  opts: { isPublished?: boolean; isDeleted?: boolean } = {}
) {
  const prefix = routePrefix.replace(/\/+$/, "");
  const allPaths = [currentSlug, ...(Array.isArray(previousSlugs) ? previousSlugs : [])]
    .filter(Boolean)
    .map((s) => `${prefix}/${s}`);

  if (allPaths.length === 0) return;

  if (opts.isDeleted) {
    await RedirectModel.deleteMany({
      source: "auto_slug",
      $or: [{ fromPath: { $in: allPaths } }, { toPath: { $in: allPaths } }],
    });
    return;
  }

  await RedirectModel.updateMany(
    {
      source: "auto_slug",
      toPath: `${prefix}/${currentSlug}`,
    },
    { $set: { isActive: opts.isPublished !== false } }
  );
}
