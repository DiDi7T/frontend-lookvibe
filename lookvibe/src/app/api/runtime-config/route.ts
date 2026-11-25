import { connection } from 'next/server';
import type { AppointmentsTransport } from '../../../feature/appointments/infraestructure/appointments-transport';

function resolveAppointmentsTransport(): AppointmentsTransport {
  const configuredTransport = process.env.APPOINTMENTS_TRANSPORT ?? 'graphql';

  if (configuredTransport !== 'rest' && configuredTransport !== 'graphql') {
    throw new Error(
      'APPOINTMENTS_TRANSPORT must be either "rest" or "graphql".',
    );
  }

  return configuredTransport;
}

export async function GET() {
  await connection();

  return Response.json(
    { appointmentsTransport: resolveAppointmentsTransport() },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
