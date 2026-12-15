import { NextResponse, type NextRequest } from "next/server";

import { loadCourse } from "@/lib/content";

// An unknown course step answers 404 before anything renders. With
// cacheComponents, dynamicParams = false is not available, so the page calls
// notFound() itself. Under load, Next.js can start streaming that page before
// it gets there, and then the status is already 200 (seen in the e2e suite).
// Rewriting here to a path no route matches gives the app's own 404 page with
// status 404.
const stepIds = new Set(loadCourse().map((step) => step.id));

export function proxy(request: NextRequest) {
  let stepId: string;
  try {
    stepId = decodeURIComponent(
      request.nextUrl.pathname.slice("/kurs/".length),
    );
  } catch {
    stepId = ""; // A malformed escape such as %E0 is no step either.
  }
  if (stepIds.has(stepId)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_fant-ikke-siden", request.url));
}

export const config = {
  // One path segment under /kurs: the course steps only.
  matcher: "/kurs/:stepId",
};
