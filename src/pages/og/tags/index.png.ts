import type { APIRoute } from "astro";

import { createFaviconOgResponse } from "../../../lib/og";

export const prerender = true;

export const GET: APIRoute = async () => createFaviconOgResponse();
