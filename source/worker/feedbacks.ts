import type { WorkerEnvironment } from '#worker/shared.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { cachedJsonResponse } from '#worker/shared.ts';

export const FEEDBACKS_PATH = '/api/feedbacks';
const FEEDBACKS_QUERY =
  'SELECT city, country_division AS countryDivision, name, product_name AS productName, quantity, rating, text FROM feedbacks WHERE is_active = 1 ORDER BY sort_order, id';

export async function listFeedbacks(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'GET') {
    return cachedJsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.WRONG_METHOD);
  }
  if (environment.STORE_DATA_DATABASE == null) {
    return cachedJsonResponse(
      { error: 'store_data_database_unavailable' },
      HttpStatusCode.SERVICE_DOWN,
    );
  }
  const { results } = await environment.STORE_DATA_DATABASE.prepare(FEEDBACKS_QUERY).all();
  return cachedJsonResponse({ feedbacks: results }, HttpStatusCode.OK);
}
