import { tokensCss } from "@/lib/exports";
import { getBrand, listBrands } from "@/lib/store";

export const dynamic = "force-static";

export async function generateStaticParams() {
  return (await listBrands()).map((b) => ({ brand: b.slug }));
}

export async function GET(_req: Request, ctx: RouteContext<"/[brand]/tokens.css">) {
  const b = await getBrand((await ctx.params).brand);
  if (!b) return new Response("Not found", { status: 404 });
  return new Response(tokensCss(b), { headers: { "Content-Type": "text/css; charset=utf-8" } });
}
