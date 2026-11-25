import { describe, expect, it, vi } from 'vitest';
import { anAppointment } from '../../testing/in-memory-appointment.repository';
import type { AppointmentsTransport } from '../appointments-transport';
import { AppointmentGraphQLDatasource } from '../datasources/appointment-graphql.datasource';
import { createHttpClient } from '../../../../shared/infrastructure/http-client';
import { GraphQLAppointmentRepository } from './graphql-appointment.repository';
import { HttpAppointmentRepository } from './http-appointment.repository';
import { SelectableAppointmentRepository } from './selectable-appointment.repository';

describe('SelectableAppointmentRepository', () => {
  function createRepositories(getTransport: () => Promise<AppointmentsTransport>) {
    const httpRepository = new HttpAppointmentRepository(
      createHttpClient({
        baseUrl: 'http://localhost:3000',
        getToken: () => null,
      }),
    );
    const datasource = new AppointmentGraphQLDatasource(
      'http://localhost:3000/graphql',
      () => null,
    );
    const graphqlRepository = new GraphQLAppointmentRepository(
      datasource,
      httpRepository,
    );

    return {
      httpRepository,
      graphqlRepository,
      repository: new SelectableAppointmentRepository(
        httpRepository,
        graphqlRepository,
        getTransport,
      ),
    };
  }

  it('uses REST for reads when the runtime transport is rest', async () => {
    const appointment = anAppointment();
    const getTransport = vi.fn().mockResolvedValue('rest');
    const { httpRepository, graphqlRepository, repository } =
      createRepositories(getTransport);
    const restFindAll = vi
      .spyOn(httpRepository, 'findAll')
      .mockResolvedValue([appointment]);
    const graphqlFindAll = vi
      .spyOn(graphqlRepository, 'findAll')
      .mockResolvedValue([]);

    await expect(repository.findAll()).resolves.toEqual([appointment]);

    expect(getTransport).toHaveBeenCalledOnce();
    expect(restFindAll).toHaveBeenCalledOnce();
    expect(graphqlFindAll).not.toHaveBeenCalled();
  });

  it('uses GraphQL for reads when the runtime transport is graphql', async () => {
    const appointment = anAppointment();
    const getTransport = vi.fn().mockResolvedValue('graphql');
    const { httpRepository, graphqlRepository, repository } =
      createRepositories(getTransport);
    const restFindById = vi
      .spyOn(httpRepository, 'findById')
      .mockResolvedValue(null);
    const graphqlFindById = vi
      .spyOn(graphqlRepository, 'findById')
      .mockResolvedValue(appointment);

    await expect(repository.findById(appointment.id)).resolves.toEqual(appointment);

    expect(getTransport).toHaveBeenCalledOnce();
    expect(graphqlFindById).toHaveBeenCalledWith(appointment.id);
    expect(restFindById).not.toHaveBeenCalled();
  });

  it('keeps writes on REST regardless of the runtime transport', async () => {
    const getTransport = vi.fn().mockResolvedValue('graphql');
    const { httpRepository, graphqlRepository, repository } =
      createRepositories(getTransport);
    const restCancel = vi
      .spyOn(httpRepository, 'cancel')
      .mockResolvedValue(undefined);
    const graphqlCancel = vi
      .spyOn(graphqlRepository, 'cancel')
      .mockResolvedValue(undefined);

    await repository.cancel('appointment-1', 'Cambio de planes');

    expect(restCancel).toHaveBeenCalledWith(
      'appointment-1',
      'Cambio de planes',
    );
    expect(graphqlCancel).not.toHaveBeenCalled();
    expect(getTransport).not.toHaveBeenCalled();
  });
});
