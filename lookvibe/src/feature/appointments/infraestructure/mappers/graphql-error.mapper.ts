import { ClientError } from 'graphql-request';
import { HttpError } from '../../../../shared/infrastructure/http-client';

const GRAPHQL_ERROR_STATUS: Record<string, number> = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  BAD_USER_INPUT: 400,
};

export function translateGraphQLError(error: unknown): unknown {
  if (!(error instanceof ClientError)) return error;

  const graphqlErrors = error.response.errors ?? [];
  const mappedStatus = graphqlErrors
    .map((graphqlError) => graphqlError.extensions?.code)
    .find(
      (code): code is string =>
        typeof code === 'string' && GRAPHQL_ERROR_STATUS[code] !== undefined,
    );
  const status =
    (mappedStatus ? GRAPHQL_ERROR_STATUS[mappedStatus] : undefined) ||
    (error.response.status >= 400 ? error.response.status : 500);

  return new HttpError(status, { ...error.response, message: graphqlErrors[0]?.message });}
