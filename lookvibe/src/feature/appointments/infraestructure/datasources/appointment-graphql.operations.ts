import type { UpdateAppointmentRequestDto } from '../dtos/appointment-requests.dto';

export type AppointmentsVariables = Record<string, never>;

export interface AppointmentDetailVariables {
  readonly id: string;
}

export const APPOINTMENTS_QUERY = `
  query Appointments {
    appointments {
      id
      usuario {
        id
        nombre
      }
      negocio {
        id
        nombre
        direccion
      }
      estilista {
        id
        fotoUrl
        especialidad
        estadoAfiliacion
      }
      servicio {
        id
        nombre
        precio
        duracionMin
      }
      fechaHora
      duracionMin
      precioBase
      descuentoBienvenida
      beneficioBienvenidaAplicado
      precioTotal
      estado
      nota
      createdAt
      updatedAt
    }
  }
`;

export const APPOINTMENT_DETAIL_QUERY = `
  query AppointmentDetail($id: ID!) {
    appointment(id: $id) {
      id
      usuario {
        id
        nombre
        email
        roles
      }
      negocio {
        id
        nombre
        direccion
      }
      estilista {
        id
        fotoUrl
        especialidad
        estadoAfiliacion
        negocio {
          id
          nombre
          direccion
        }
      }
      servicio {
        id
        nombre
        precio
        duracionMin
      }
      fechaHora
      duracionMin
      precioBase
      descuentoBienvenida
      beneficioBienvenidaAplicado
      precioTotal
      estado
      nota
      createdAt
      updatedAt
    }
  }
`;
export const CREATE_APPOINTMENT_MUTATION = `
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      id
      usuario {
        id
        nombre
      }
      negocio {
        id
        nombre
        direccion
      }
      estilista {
        id
        fotoUrl
        especialidad
        estadoAfiliacion
      }
      servicio {
        id
        nombre
        precio
        duracionMin
      }
      fechaHora
      duracionMin
      precioBase
      descuentoBienvenida
      beneficioBienvenidaAplicado
      precioTotal
      estado
      nota
      createdAt
      updatedAt
    }
  }
`;
export const COMPLETE_APPOINTMENT_MUTATION = `
  mutation CompleteAppointment($id: ID!, $completed: Boolean = true) {
    completeAppointment(id: $id, completed: $completed) {
      id
      usuario {
        id
        nombre
      }
      negocio {
        id
        nombre
        direccion
      }
      estilista {
        id
        fotoUrl
        especialidad
        estadoAfiliacion
      }
      servicio {
        id
        nombre
        precio
        duracionMin
      }
      fechaHora
      duracionMin
      precioBase
      descuentoBienvenida
      beneficioBienvenidaAplicado
      precioTotal
      estado
      nota
      createdAt
      updatedAt
    }
  }
`;
//cancelarla como en el back
export const CANCEL_APPOINTMENT_MUTATION = `
  mutation CancelAppointment($id: ID!, $motivo: String) {
    cancelAppointment(id: $id, motivo: $motivo)
  }
`;

export interface UpdateAppointmentVariables {
  readonly id: string;
  readonly input: UpdateAppointmentRequestDto;
}

export const UPDATE_APPOINTMENT_MUTATION = `
  mutation UpdateAppointment($id: ID!, $input: UpdateAppointmentInput!) {
    updateAppointment(id: $id, input: $input) {
      id
      usuario {
        id
        nombre
      }
      negocio {
        id
        nombre
        direccion
      }
      estilista {
        id
        fotoUrl
        especialidad
        estadoAfiliacion
      }
      servicio {
        id
        nombre
        precio
        duracionMin
      }
      fechaHora
      duracionMin
      precioBase
      descuentoBienvenida
      beneficioBienvenidaAplicado
      precioTotal
      estado
      nota
      createdAt
      updatedAt
    }
  }
`;