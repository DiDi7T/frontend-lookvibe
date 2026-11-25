import type {
  AppointmentRepository,
  NewAppointment,
  RescheduleAppointment,
} from '../../application/repositories/appointment-repository';
import type { AppointmentsTransport } from '../appointments-transport';
import type { Appointment } from '../../domain/entities/appointment';
import type { GraphQLAppointmentRepository } from './graphql-appointment.repository';
import type { HttpAppointmentRepository } from './http-appointment.repository';

export class SelectableAppointmentRepository implements AppointmentRepository {
  constructor(
    private readonly httpRepository: HttpAppointmentRepository,
    private readonly graphqlRepository: GraphQLAppointmentRepository,
    private readonly getTransport: () => Promise<AppointmentsTransport>,
  ) {}

  async findAll(): Promise<Appointment[]> {
    const transport = await this.getTransport();
    return transport === 'graphql'
      ? this.graphqlRepository.findAll()
      : this.httpRepository.findAll();
  }

  async findById(id: string): Promise<Appointment | null> {
    const transport = await this.getTransport();
    return transport === 'graphql'
      ? this.graphqlRepository.findById(id)
      : this.httpRepository.findById(id);
  }

  async create(input: NewAppointment): Promise<Appointment> {
    const transport = await this.getTransport();
    return transport === 'graphql'
      ? this.graphqlRepository.create(input)
      : this.httpRepository.create(input);
  }

  async reschedule(
  id: string,
  changes: RescheduleAppointment,): Promise<Appointment> {
  const transport = await this.getTransport();
  return transport === 'graphql'
    ? this.graphqlRepository.reschedule(id, changes)
    : this.httpRepository.reschedule(id, changes);
}
  async cancel(id: string, reason?: string): Promise<void> {
    const transport = await this.getTransport();
    return transport === 'graphql'
      ? this.graphqlRepository.cancel(id, reason)
      : this.httpRepository.cancel(id, reason);
  }

async setCompletion(id: string, completed: boolean): Promise<Appointment> {
    const transport = await this.getTransport();
    return transport === 'graphql'
      ? this.graphqlRepository.setCompletion(id, completed)
      : this.httpRepository.setCompletion(id, completed);
  }
}
