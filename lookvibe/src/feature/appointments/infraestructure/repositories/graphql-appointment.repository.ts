import type {AppointmentRepository,NewAppointment,RescheduleAppointment,} from '../../application/repositories/appointment-repository';
import type { Appointment } from '../../domain/entities/appointment';
import { AppointmentGraphQLDatasource } from '../datasources/appointment-graphql.datasource';
import { translateGraphQLError } from '../mappers/graphql-error.mapper';
import { appointmentToDomain } from '../mappers/appointment.mapper';
import type { HttpAppointmentRepository } from './http-appointment.repository';
import { newAppointmentToDto, rescheduleToDto } from '../mappers/appointment.mapper';export class GraphQLAppointmentRepository implements AppointmentRepository {
  constructor(
    private readonly graphqlDatasource: AppointmentGraphQLDatasource,
    private readonly httpFallback: HttpAppointmentRepository,
  ) {}

  async findAll(): Promise<Appointment[]> {
    try {
      const appointments = await this.graphqlDatasource.findAll();
      return appointments.map(appointmentToDomain);
    } catch (error) {
      throw translateGraphQLError(error);
    }
  }

  async findById(id: string): Promise<Appointment | null> {
    try {
      const appointment = await this.graphqlDatasource.findById(id);
      return appointment ? appointmentToDomain(appointment) : null;
    } catch (error) {
      throw translateGraphQLError(error);
    }
  }

async create(input: NewAppointment): Promise<Appointment> {
    try {
      const dto = newAppointmentToDto(input);
      const created = await this.graphqlDatasource.create(
        dto as unknown as Record<string, unknown>,
      );
      return appointmentToDomain(created);
    } catch (error) {
      throw translateGraphQLError(error);
    }
  }

  async reschedule(id: string, changes: RescheduleAppointment): Promise<Appointment> {
  try {
    const updated = await this.graphqlDatasource.update(id, rescheduleToDto(changes));
    return appointmentToDomain(updated);
  } catch (error) {
    throw translateGraphQLError(error);
  }
}

async cancel(id: string, reason?: string): Promise<void> {
    try {
      await this.graphqlDatasource.cancel(id, reason);
    } catch (error) {
      throw translateGraphQLError(error);
    }
  }

async setCompletion(id: string, completed: boolean): Promise<Appointment> {
    try {
      const updated = await this.graphqlDatasource.complete(id, completed);
      return appointmentToDomain(updated);
    } catch (error) {
      throw translateGraphQLError(error);
    }
  }
}