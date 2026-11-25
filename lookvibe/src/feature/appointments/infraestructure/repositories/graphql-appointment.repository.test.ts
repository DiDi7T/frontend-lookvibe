import { describe, expect, it, vi } from 'vitest';
import { GraphQLError } from 'graphql';
import { ClientError } from 'graphql-request';
import type { AppointmentDto } from '../dtos/appointment.dto';
import { AppointmentGraphQLDatasource } from '../datasources/appointment-graphql.datasource';
import { HttpAppointmentRepository } from './http-appointment.repository';
import { GraphQLAppointmentRepository } from './graphql-appointment.repository';
import { createHttpClient } from '../../../../shared/infrastructure/http-client';
import { HttpError } from '../../../../shared/infrastructure/http-client';
import { AppointmentDateTime } from '../../domain/value-objects/appointment-date-time';

describe('GraphQLAppointmentRepository', () => {
  const appointmentDto: AppointmentDto = {
    id: 'appointment-1',
    usuario: {
      id: 'client-1',
      nombre: 'Cliente',
      email: 'cliente@example.com',
      roles: ['cliente'],
    },
    negocio: {
      id: 'business-1',
      nombre: 'Salon',
      direccion: 'Cali',
    },
    estilista: null,
    servicio: {
      id: 'service-1',
      nombre: 'Corte',
      precio: '50000',
      duracionMin: 45,
    },
    fechaHora: '2026-11-25T10:00:00.000Z',
    duracionMin: 45,
    precioBase: '50000',
    descuentoBienvenida: '0',
    beneficioBienvenidaAplicado: false,
    precioTotal: '50000',
    estado: 'pendiente',
    nota: null,
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
  };

  function createRepository(datasource: AppointmentGraphQLDatasource) {
    const httpFallback = new HttpAppointmentRepository(
      createHttpClient({
        baseUrl: 'http://localhost:3000',
        getToken: () => null,
      }),
    );
    const restFindAll = vi.spyOn(httpFallback, 'findAll').mockResolvedValue([]);
    const restFindById = vi
      .spyOn(httpFallback, 'findById')
      .mockResolvedValue(null);
    return {
      repository: new GraphQLAppointmentRepository(datasource, httpFallback),
      restFindAll,
      restFindById,
    };
  }

  it('loads appointments from GraphQL and maps them to domain entities', async () => {
    const datasource = new AppointmentGraphQLDatasource(
      'http://localhost:3000/graphql',
      () => null,
    );
    const graphqlFindAll = vi
      .spyOn(datasource, 'findAll')
      .mockResolvedValue([appointmentDto]);
    const { repository, restFindAll } = createRepository(datasource);

    const result = await repository.findAll();

    expect(graphqlFindAll).toHaveBeenCalledOnce();
    expect(restFindAll).not.toHaveBeenCalled();
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: 'appointment-1',
      userId: 'client-1',
      clientName: 'Cliente',
      status: { value: 'pendiente' },
      businessSummary: {
        id: 'business-1',
        name: 'Salon',
        address: 'Cali',
      },
      serviceSummary: {
        id: 'service-1',
        name: 'Corte',
        price: 50000,
        durationMinutes: 45,
      },
    });
  });

  it('loads an appointment by ID from GraphQL and maps it to the domain', async () => {
    const datasource = new AppointmentGraphQLDatasource(
      'http://localhost:3000/graphql',
      () => null,
    );
    const graphqlFindById = vi
      .spyOn(datasource, 'findById')
      .mockResolvedValue(appointmentDto);
    const { repository, restFindById } = createRepository(datasource);

    const result = await repository.findById('appointment-1');

    expect(graphqlFindById).toHaveBeenCalledWith('appointment-1');
    expect(restFindById).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      id: 'appointment-1',
      userId: 'client-1',
      clientName: 'Cliente',
      status: { value: 'pendiente' },
      businessSummary: { id: 'business-1', name: 'Salon' },
    });
  });

  it('returns null when the GraphQL detail query finds no appointment', async () => {
    const datasource = new AppointmentGraphQLDatasource(
      'http://localhost:3000/graphql',
      () => null,
    );
    const graphqlFindById = vi
      .spyOn(datasource, 'findById')
      .mockResolvedValue(null);
    const { repository, restFindById } = createRepository(datasource);

    await expect(repository.findById('missing-appointment')).resolves.toBeNull();

    expect(graphqlFindById).toHaveBeenCalledWith('missing-appointment');
    expect(restFindById).not.toHaveBeenCalled();
  });

  it('translates GraphQL authorization errors and preserves the GraphQL response', async () => {
    const datasource = new AppointmentGraphQLDatasource(
      'http://localhost:3000/graphql',
      () => null,
    );
    const graphqlError = new ClientError(
      {
        status: 200,
        headers: new Headers(),
        body: '',
        errors: [
          new GraphQLError('Access denied', {
            extensions: { code: 'FORBIDDEN' },
          }),
        ],
      },
      { query: 'query { appointments { id } }' },
    );
    vi.spyOn(datasource, 'findAll').mockRejectedValue(graphqlError);
    const { repository, restFindAll } = createRepository(datasource);

    let thrown: unknown;
    try {
      await repository.findAll();
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(HttpError);
    if (!(thrown instanceof HttpError)) {
      throw new Error('Expected the GraphQL error to become an HttpError.');
    }
    expect(thrown.status).toBe(403);
    expect(thrown.body).toMatchObject({ errors: graphqlError.response.errors, message: 'Access denied' });    expect(graphqlError.response.errors).toHaveLength(1);
    expect(restFindAll).not.toHaveBeenCalled();
  });
});


describe('GraphQLAppointmentRepository.reschedule', () => {
  const updatedDto = {
    id: 'appointment-1',
    usuario: { id: 'client-1', nombre: 'Cliente' },
    negocio: { id: 'business-1', nombre: 'Salon', direccion: 'Cali' },
    estilista: null,
    servicio: { id: 'service-1', nombre: 'Corte', precio: '50000', duracionMin: 45 },
    fechaHora: '2026-12-01T15:00:00.000Z',
    duracionMin: 45,
    precioBase: '50000',
    descuentoBienvenida: '0',
    beneficioBienvenidaAplicado: false,
    precioTotal: '50000',
    estado: 'pendiente' as const,
    nota: 'Reprogramada',
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-11-24T10:00:00.000Z',
  };

  function setup() {
    const datasource = new AppointmentGraphQLDatasource('http://localhost:3000/graphql', () => null);
    const httpFallback = new HttpAppointmentRepository(
      createHttpClient({ baseUrl: 'http://localhost:3000', getToken: () => null }),
    );
    const restReschedule = vi.spyOn(httpFallback, 'reschedule');
    return {
      datasource,
      restReschedule,
      repository: new GraphQLAppointmentRepository(datasource, httpFallback),
    };
  }

  it('envía los cambios con la mutación y mapea la respuesta a la entidad', async () => {
    const { datasource, repository, restReschedule } = setup();
    const graphqlUpdate = vi.spyOn(datasource, 'update').mockResolvedValue(updatedDto);

    const result = await repository.reschedule('appointment-1', {
      startsAt: AppointmentDateTime.create('2026-12-01T15:00:00.000Z'),
      note: 'Reprogramada',
    });

    expect(graphqlUpdate).toHaveBeenCalledWith('appointment-1', {
      fechaHora: '2026-12-01T15:00:00.000Z',
      nota: 'Reprogramada',
    });
    expect(restReschedule).not.toHaveBeenCalled();
    expect(result).toMatchObject({ id: 'appointment-1', note: 'Reprogramada', status: { value: 'pendiente' } });
    expect(result.startsAt.toDate().toISOString()).toBe('2026-12-01T15:00:00.000Z');
  });

  it('traduce el conflicto de horario de GraphQL al mismo error HTTP 409 de REST', async () => {
    const { datasource, repository } = setup();
    const conflict = new ClientError(
      {
        status: 200,
        headers: new Headers(),
        body: '',
        errors: [
          new GraphQLError('El horario seleccionado ya no está disponible', {
            extensions: { code: 'CONFLICT' },
          }),
        ],
      },
      { query: 'mutation UpdateAppointment { updateAppointment { id } }' },
    );
    vi.spyOn(datasource, 'update').mockRejectedValue(conflict);

    const thrown = await repository
      .reschedule('appointment-1', { note: 'x' })
      .catch((error: unknown) => error);

    expect(thrown).toBeInstanceOf(HttpError);
    expect((thrown as HttpError).status).toBe(409);
  });
});
