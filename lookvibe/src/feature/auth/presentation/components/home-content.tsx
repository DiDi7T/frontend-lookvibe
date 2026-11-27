'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useCurrentSession } from '../hooks/use-current-session';
import { canBookAppointments } from '../../../appointments/domain/value-objects/booking-access';

type Audience = 'businesses' | 'users';

const promotionalVideoSrc: string | null = null;

const benefits = {
  businesses: [
    {
      title: 'Perfil del negocio',
      description: 'Crear y administrar el perfil del negocio con descripción y ubicación.',
      image: null,
    },
    {
      title: 'Presencia en búsquedas y mapa',
      description: 'Mostrar el negocio en búsquedas y en el mapa cuando esté listo para operar.',
      image: null,
    },
    {
      title: 'Publicación de servicios',
      description: 'Publicar servicios con sus precios y duración.',
      image: null,
    },
    {
      title: 'Equipo de estilistas',
      description: 'Agregar estilistas al equipo o aceptar solicitudes de afiliación.',
      image: null,
    },
    {
      title: 'Portafolios con fotos',
      description: 'Compartir fotos del negocio y del trabajo de sus estilistas en portafolios.',
      image: null,
    },
    {
      title: 'Reseñas de clientes',
      description: 'Recibir reseñas para conocer la experiencia de sus clientes.',
      image: null,
    },
    {
      title: 'Reporte de reseñas',
      description: 'Reportar reseñas para que puedan ser revisadas por administración.',
      image: null,
    },
  ],
  users: [
    {
      title: 'Negocios cercanos',
      description: 'Encontrar negocios cercanos según su ubicación.',
      image: null,
    },
    {
      title: 'Búsqueda por servicios',
      description: 'Buscar peluquerías o barberías por los servicios que ofrecen.',
      image: null,
    },
    {
      title: 'Información para elegir',
      description: 'Consultar precios, duración de los servicios y perfiles de estilistas.',
      image: null,
    },
    {
      title: 'Fotos de trabajos anteriores',
      description: 'Ver fotos de trabajos anteriores antes de elegir.',
      image: null,
    },
    {
      title: 'Agenda y estado de citas',
      description: 'Agendar citas y consultar su estado.',
      image: null,
    },
    {
      title: 'Reseñas después de tu cita',
      description: 'Dejar reseñas después de completar una cita.',
      image: null,
    },
    {
      title: 'Opciones para comparar',
      description: 'Comparar opciones para elegir un servicio que se ajuste a sus preferencias.',
      image: null,
    },
  ],
} satisfies Record<Audience, { title: string; description: string; image: string | null }[]>;

const roleCopy: Record<string, { title: string; description: string }> = {
  cliente: {
    title: 'Tu próximo momento de cuidado empieza aquí.',
    description: 'Encuentra servicios de belleza y agenda con el negocio y el horario que mejor se ajusten a ti.',
  },
  negocio: {
    title: 'Haz crecer la experiencia de tu negocio.',
    description: 'LookVibe conecta los negocios de belleza con las personas que buscan su próximo servicio.',
  },
  estilista: {
    title: 'Tu talento merece ser descubierto.',
    description: 'LookVibe acerca tu trabajo a las personas que buscan profesionales de belleza.',
  },
  admin: {
    title: 'Bienvenido a LookVibe.',
    description: 'Administra y acompaña la experiencia de belleza desde tu espacio de trabajo.',
  },
};

export function HomeContent() {
  const session = useCurrentSession();

  if (!session) {
    return <PublicLanding />;
  }

  const role = session?.roles[0] ?? '';
  const copy = roleCopy[role] ?? {
    title: 'Tu próximo momento de cuidado empieza aquí.',
    description: 'Descubre servicios de belleza y encuentra un horario que se ajuste a ti.',
  };
  const canBook = canBookAppointments(session?.roles);

  return (
    <main className="relative flex flex-1 items-center overflow-hidden bg-[#0f172a] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-32 size-[32rem] rounded-full bg-[#f59e0b]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-24 size-[30rem] rounded-full bg-[#10b981]/10 blur-3xl" />
      <section className="relative mx-auto grid w-full max-w-7xl items-center gap-16 px-6 py-20 sm:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-4 py-2 text-sm font-semibold text-amber-200">
            <span className="size-2 rounded-full bg-[#10b981]" />
            Belleza, bienestar y estilo
          </p>
          <h1 className="mt-7 max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl">
            Hola, {session.nombre || 'bienvenido'}.
            <span className="mt-2 block text-[#f9c784]">{copy.title}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{copy.description}</p>

          {canBook ? (
            <Link href="/appointments/new" className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#f59e0b] px-6 py-4 font-display font-bold text-[#0f172a] shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300">
              Reservar una cita <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <p className="mt-9 inline-flex rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm text-slate-200">
              Tu espacio está personalizado para el rol de {role || 'usuario'}.
            </p>
          )}
          <p className="mt-8 text-sm text-slate-400">Un solo lugar para descubrir, conectar y reservar.</p>
        </div>

        <div className="hidden lg:block">
          <div className="rounded-[2rem] border border-white/10 bg-[#172033] p-6 shadow-2xl shadow-black/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-sm text-slate-400">Tu próxima experiencia</p>
                <p className="mt-1 font-display text-xl font-semibold">Un momento para ti</p>
              </div>
              <span className="rounded-full bg-[#10b981]/15 px-3 py-1 text-xs font-semibold text-emerald-300">LookVibe</span>
            </div>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-white/5 bg-[#0f172a] p-5">
                <div className="flex items-center gap-4">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[#f59e0b]/15 text-xl text-[#f9c784]">✦</span>
                  <div><p className="font-display font-semibold">Descubre servicios</p><p className="mt-1 text-sm text-slate-400">Encuentra algo ideal para ti</p></div>
                </div>
              </div>
              <div className="rounded-2xl border border-white/5 bg-[#0f172a] p-5">
                <div className="flex items-center gap-4">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[#10b981]/15 text-xl text-emerald-300">◷</span>
                  <div><p className="font-display font-semibold">Elige tu horario</p><p className="mt-1 text-sm text-slate-400">Consulta disponibilidad actualizada</p></div>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#10b981]" /></div>
              <p className="text-right text-xs text-slate-500">Tu próxima cita está a unos pasos</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function PublicLanding() {
  const [audience, setAudience] = useState<Audience>('users');
  const audienceBenefits = benefits[audience];

  return (
    <main className="flex-1 bg-[#0f172a] text-white">
      <section className="mx-auto grid w-full max-w-[90rem] items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-14 lg:py-32">
        <div className="relative">
          <div className="px-2 py-8 text-center sm:px-6 sm:py-12">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-300">
              El problema en Cali
            </p>
            <span aria-hidden="true" className="mt-8 block font-display text-6xl font-bold leading-none text-[#F59E0B]">
              “
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl xl:text-5xl">
              “Elegir dónde cortarse el pelo en Cali sigue siendo una apuesta”
            </h1>
            <div aria-hidden="true" className="mx-auto mt-7 h-1 w-12 bg-[#F59E0B]" />
            <p className="mt-6 text-base leading-7 text-slate-300 sm:text-lg">
              Sin evidencia visual ni agendas claras, probar un nuevo local genera incertidumbre.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/register" className="inline-flex items-center gap-3 rounded-xl bg-[#f59e0b] px-6 py-4 font-display font-bold text-[#0f172a] shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300">
              Crear una cuenta <span aria-hidden="true">→</span>
            </Link>
            <Link href="/login" className="inline-flex items-center rounded-xl border border-white/20 px-6 py-4 font-display font-semibold text-white transition hover:bg-white/10">
              Iniciar sesión
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-[#F59E0B]/25 bg-[#172033] shadow-2xl shadow-black/30">
          <div aria-hidden="true" className="absolute right-8 top-8 z-10 h-px w-24 bg-[#F59E0B]" />
          <div aria-hidden="true" className="absolute right-8 top-8 z-10 h-16 w-px bg-[#F59E0B]/70" />
          <div className="aspect-video">
            {promotionalVideoSrc ? (
              <video
                className="h-full w-full object-cover"
                controls
                playsInline
                aria-label="Video promocional de LookVibe"
              >
                <source src={promotionalVideoSrc} type="video/mp4" />
                Tu navegador no admite la reproducción de video.
              </video>
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_rgba(245,158,11,0.2),_transparent_65%)] px-6 text-center">
                <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full border border-amber-200/40 bg-amber-400/10 text-2xl text-amber-200">
                  ▶
                </span>
                <p className="mt-5 font-display text-xl font-semibold">Muy pronto</p>
                <p className="mt-2 text-sm text-slate-400">Aquí podrás ver nuestro video promocional</p>
              </div>
            )}
          </div>
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
        </div>
      </section>

      <section id="beneficios" className="border-t border-[#F59E0B]/20 bg-[#111a2b]">
        <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent" />
        <div className="mx-auto w-full max-w-[90rem] px-6 py-20 sm:px-10 lg:px-14 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex max-w-sm items-center gap-4">
              <span aria-hidden="true" className="h-px flex-1 bg-[#F59E0B]/70" />
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">LookVibe para ti</p>
              <span aria-hidden="true" className="h-px flex-1 bg-[#F59E0B]/70" />
            </div>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {audience === 'businesses' ? 'Beneficios para negocios' : 'Beneficios para clientes'}
            </h2>
            <p className="mt-4 text-slate-300">Elige tu perfil y descubre cómo LookVibe puede ayudarte.</p>

            <div role="group" aria-label="Selecciona tu perfil" className="mt-8 inline-flex rounded-xl border border-white/10 bg-[#0f172a] p-1.5">
              <button
                type="button"
                aria-pressed={audience === 'businesses'}
                onClick={() => setAudience('businesses')}
                className={`rounded-lg px-6 py-3 text-sm font-semibold transition ${audience === 'businesses' ? 'bg-[#f59e0b] text-[#0f172a]' : 'text-slate-300 hover:text-white'}`}
              >
                Negocios
              </button>
              <button
                type="button"
                aria-pressed={audience === 'users'}
                onClick={() => setAudience('users')}
                className={`rounded-lg px-6 py-3 text-sm font-semibold transition ${audience === 'users' ? 'bg-[#f59e0b] text-[#0f172a]' : 'text-slate-300 hover:text-white'}`}
              >
                Usuarios
              </button>
            </div>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
            {audienceBenefits.map((benefit) => (
              <article key={benefit.title} className="flex min-h-36 items-center gap-5 rounded-2xl border border-white/10 border-l-2 border-l-[#F59E0B] bg-[#172033] p-6 shadow-[0_0_22px_rgba(245,158,11,0.12)] transition hover:border-[#F59E0B]/50 hover:bg-[#1a263b] hover:shadow-[0_0_30px_rgba(245,158,11,0.24)] lg:p-7">
                {benefit.image ? (
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-white/5">
                    <Image
                      src={benefit.image}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#F59E0B]/15 text-lg text-[#F59E0B]">
                    ✓
                  </span>
                )}
                <div>
                  <h3 className="font-display text-lg font-semibold">{benefit.title}</h3>
                  <p className="mt-2 leading-7 text-slate-300">{benefit.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
