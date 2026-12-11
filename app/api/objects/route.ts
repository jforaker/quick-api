import { getCloudflareContext } from '@opennextjs/cloudflare';
import { MAX_PAYLOAD_BYTES, MAX_PAYLOAD_KIB } from '../../../lib/payload';

const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};

const readHeaders = { ...headers, 'Access-Control-Allow-Origin': '*' };
const objectId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const sizeError = `JSON must be at most ${MAX_PAYLOAD_KIB} KiB.`;

function errorResponse(
  error: string,
  status: number,
  responseHeaders: HeadersInit = headers,
) {
  return Response.json({ error }, { headers: responseHeaders, status });
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id)
    return errorResponse('Query string must include an id.', 400, readHeaders);
  if (!objectId.test(id))
    return errorResponse('Endpoint not found.', 404, readHeaders);

  try {
    const { DB } = getCloudflareContext().env;
    const object = await DB.prepare('SELECT payload FROM objects WHERE id = ?')
      .bind(id)
      .first<{ payload: string }>();

    if (!object) return errorResponse('Endpoint not found.', 404, readHeaders);

    return new Response(object.payload, {
      headers: {
        ...readHeaders,
        'Content-Type': 'application/json; charset=utf-8',
      },
    });
  } catch {
    console.error('Could not read the endpoint');
    return errorResponse('Could not read the endpoint.', 500, readHeaders);
  }
}

async function readPayload(request: Request) {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let payload = '';
  let size = 0;

  try {
    for await (const chunk of request.body ?? []) {
      size += chunk.byteLength;
      if (size > MAX_PAYLOAD_BYTES) {
        return errorResponse(sizeError, 413);
      }
      payload += decoder.decode(chunk, { stream: true });
    }

    payload += decoder.decode();
    JSON.parse(payload);
    return payload;
  } catch {
    return errorResponse('Request body must be valid JSON.', 400);
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get('Origin');
  if (
    origin &&
    request.headers.get('Sec-Fetch-Site') !== 'same-origin' &&
    origin !== new URL(request.url).origin
  ) {
    return errorResponse('Cross-origin requests can only read endpoints.', 403);
  }

  const contentType = request.headers
    .get('Content-Type')
    ?.split(';', 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== 'application/json') {
    return errorResponse('Content-Type must be application/json.', 415);
  }

  if (Number(request.headers.get('Content-Length')) > MAX_PAYLOAD_BYTES) {
    return errorResponse(sizeError, 413);
  }

  try {
    const { DB, CREATE_RATE_LIMIT } = getCloudflareContext().env;
    const client = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const { success } = await CREATE_RATE_LIMIT.limit({ key: client });
    if (!success) {
      return errorResponse(
        'Too many submissions. Try again in a minute.',
        429,
        {
          ...headers,
          'Retry-After': '60',
        },
      );
    }

    const payload = await readPayload(request);
    if (typeof payload !== 'string') return payload;

    const id = crypto.randomUUID();
    await DB.prepare('INSERT INTO objects (id, payload) VALUES (?, ?)')
      .bind(id, payload)
      .run();

    return Response.json({ id }, { headers });
  } catch {
    console.error('Could not create the endpoint');
    return errorResponse('Could not create the endpoint.', 500);
  }
}

export function OPTIONS(request: Request) {
  const method = request.headers.get('Access-Control-Request-Method');
  if (method && method !== 'GET' && method !== 'HEAD') {
    return errorResponse('Cross-origin requests can only read endpoints.', 403);
  }

  return new Response(null, {
    status: 204,
    headers: {
      ...readHeaders,
      Allow: 'GET, HEAD, POST, OPTIONS',
      'Access-Control-Allow-Methods': 'GET, HEAD',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
