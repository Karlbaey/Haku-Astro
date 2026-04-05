import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";

import { createFaviconOgResponse } from "../../../lib/og";
import { getAllTags } from "../../../lib/tags";

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () =>
  getAllTags(await getCollection("articles")).map((tag) => ({
    params: { tag: decodeURIComponent(tag.slug) },
  }));

export const GET: APIRoute = async () => createFaviconOgResponse();
