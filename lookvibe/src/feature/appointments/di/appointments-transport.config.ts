import type { AppointmentsTransport } from '../infraestructure/appointments-transport';

function isAppointmentsTransport(value: unknown): value is AppointmentsTransport {
  return value === 'rest' || value === 'graphql';
}

export async function getAppointmentsTransport(): Promise<AppointmentsTransport> {
  const response = await fetch('/api/runtime-config', { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(
      `Could not load runtime configuration (HTTP ${response.status}).`,
    );
  }

  const config: unknown = await response.json();
  if (
    typeof config !== 'object' ||
    config === null ||
    !('appointmentsTransport' in config) ||
    !isAppointmentsTransport(config.appointmentsTransport)
  ) {
    throw new Error('Runtime configuration contains an invalid appointments transport.');
  }

  return config.appointmentsTransport;
}
