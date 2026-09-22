const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;

export function getRequestId(request: Request): string {
  const supplied = request.headers.get('x-request-id');

  if (supplied !== null && REQUEST_ID_PATTERN.test(supplied)) {
    return supplied;
  }

  return crypto.randomUUID();
}
