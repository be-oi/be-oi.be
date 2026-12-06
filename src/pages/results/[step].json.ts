import type { APIRoute, GetStaticPaths } from 'astro';
import { getResultsDetail, resultsStepIds } from '../../data/results';

export const getStaticPaths: GetStaticPaths = () =>
  resultsStepIds().map((step) => ({ params: { step } }));

/** Anonymous aggregate detail payload, emitted statically from the single source file. */
export const GET: APIRoute = ({ params }) => {
  const detail = getResultsDetail(params.step ?? '');
  if (!detail) return new Response(null, { status: 404 });
  return new Response(JSON.stringify(detail), {
    headers: { 'Content-Type': 'application/json' },
  });
};
