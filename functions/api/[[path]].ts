
interface Env {}

export const onRequest: PagesFunction<Env> = async (context) => {
  const incomingUrl = new URL(context.request.url);

  // Fixed upstream: never derive the destination from user input.
  const upstreamUrl = new URL(
    `https://yatin-portfolio-api.onrender.com${incomingUrl.pathname}${incomingUrl.search}`
  );

  const headers = new Headers(context.request.headers);

  // Let the upstream server determine its own Host header.
  headers.delete("host");

  const upstreamRequest = new Request(upstreamUrl.toString(), {
    method: context.request.method,
    headers,
    body:
      context.request.method === "GET" ||
      context.request.method === "HEAD"
        ? undefined
        : context.request.body,
    redirect: "manual",
  });

  return fetch(upstreamRequest);
};
