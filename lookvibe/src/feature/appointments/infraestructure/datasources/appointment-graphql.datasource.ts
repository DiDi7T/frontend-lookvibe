import { GraphQLClient } from "graphql-request";
import type {
  AppointmentDto,
  AppointmentListDto,
} from "../dtos/appointment.dto";
import {
  APPOINTMENTS_QUERY,
  APPOINTMENT_DETAIL_QUERY,
  type AppointmentDetailVariables,
  type AppointmentsVariables,
} from "./appointment-graphql.operations";
import {
  CANCEL_APPOINTMENT_MUTATION,
  COMPLETE_APPOINTMENT_MUTATION,
  CREATE_APPOINTMENT_MUTATION,
  UPDATE_APPOINTMENT_MUTATION,
  type UpdateAppointmentVariables,
} from "./appointment-graphql.operations";
import type { UpdateAppointmentRequestDto } from "../dtos/appointment-requests.dto";

export interface GetTokenFn {
  (): string | null | undefined | Promise<string | null | undefined>;
}


export function resolveGraphqlUrl(baseUrl?: string): string {
  if (process.env.NEXT_PUBLIC_GRAPHQL_URL) {
    return process.env.NEXT_PUBLIC_GRAPHQL_URL;
  }
  const normalizedBase = (
    baseUrl ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:3000"
  ).replace(/\/+$/, "");
  return normalizedBase.endsWith("/graphql")
    ? normalizedBase
    : `${normalizedBase}/graphql`;
}

export class AppointmentGraphQLDatasource {
  constructor(
    private readonly endpoint: string,
    private readonly getToken: GetTokenFn,
  ) {}

  private async createClient(): Promise<GraphQLClient> {
    const token = await this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return new GraphQLClient(this.endpoint, { headers });
  }

  async request<T>(
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<T> {
    const client = await this.createClient();
    return client.request<T, Record<string, unknown>>(query, variables ?? {});
  }

  async findAll(): Promise<AppointmentListDto[]> {
    const client = await this.createClient();
    const data = await client.request<
      { appointments: AppointmentListDto[] },
      AppointmentsVariables
    >(APPOINTMENTS_QUERY, {});
    return data.appointments;
  }

async create(input: Record<string, unknown>): Promise<AppointmentDto> {
    const data = await this.request<{ createAppointment: AppointmentDto }>(
      CREATE_APPOINTMENT_MUTATION,
      { input },
    );
    return data.createAppointment;
  }


async complete(id: string, completed = true): Promise<AppointmentDto> {
    const data = await this.request<{ completeAppointment: AppointmentDto }>(
      COMPLETE_APPOINTMENT_MUTATION,
      { id, completed },
    );
    return data.completeAppointment;
  }

  async cancel(id: string, motivo?: string | null): Promise<boolean> {
    const data = await this.request<{ cancelAppointment: boolean }>(
      CANCEL_APPOINTMENT_MUTATION,
      { id, motivo },
    );
    return data.cancelAppointment;
  }

  


  
  async findById(id: string): Promise<AppointmentDto | null> {
    const client = await this.createClient();
    const data = await client.request<
      { appointment: AppointmentDto | null },
      AppointmentDetailVariables
    >(APPOINTMENT_DETAIL_QUERY, { id });
    return data.appointment;
  }
  
    async update(id: string, input: UpdateAppointmentRequestDto): Promise<AppointmentListDto> {
    const client = await this.createClient();
    const data = await client.request<
      { updateAppointment: AppointmentListDto },
      UpdateAppointmentVariables
    >(UPDATE_APPOINTMENT_MUTATION, { id, input });
    return data.updateAppointment;
  }

  
}
