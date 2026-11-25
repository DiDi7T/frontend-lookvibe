import { ClientError } from 'graphql-request';
import { GraphQLError } from 'graphql';
import { describe, expect, it } from 'vitest';
import { HttpError } from '../../../../shared/infrastructure/http-client';
import { translateGraphQLError } from './graphql-error.mapper';

function createClientError(code: string, status = 200): ClientError {
  return new ClientError(
    {
      status,
      headers: new Headers(),
      body: '',
      errors: [
        new GraphQLError('GraphQL resolver error', {
          extensions: { code },
        }),
      ],
    },
    { query: 'query { appointments { id } }' },
  );
}

describe('translateGraphQLError', () => {
  it.each([
    ['UNAUTHENTICATED', 401],
    ['FORBIDDEN', 403],
    ['NOT_FOUND', 404],
    ['CONFLICT', 409],
    ['BAD_USER_INPUT', 400],
    ['INTERNAL_SERVER_ERROR', 500],
  ])('maps GraphQL code %s to HTTP status %i', (code, status) => {
    const originalError = createClientError(code);

    const translated = translateGraphQLError(originalError);

    expect(translated).toBeInstanceOf(HttpError);
    if (!(translated instanceof HttpError)) {
      throw new Error('Expected the GraphQL error to become an HttpError.');
    }

    expect(translated.status).toBe(status);
        expect(translated.body).toMatchObject({
      errors: originalError.response.errors,
      message: 'GraphQL resolver error',
    });
  });

  it('uses the HTTP status when GraphQL returns a non-success status', () => {
    const originalError = createClientError('UNKNOWN', 503);

    expect(translateGraphQLError(originalError)).toMatchObject({
      status: 503,
    });
  });

  it('keeps non-GraphQL errors unchanged', () => {
    const error = new TypeError('Network failure');

    expect(translateGraphQLError(error)).toBe(error);
  });
});
