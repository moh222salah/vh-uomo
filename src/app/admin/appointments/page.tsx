import { requireCan } from '@/lib/auth';
import { adminUpdateAppointmentAction } from '@/app/actions';
import { listAppointments } from '@/lib/appointments';
import { getLocale, t } from '@/lib/i18n';

export default async function AdminAppointmentsPage() {
  await requireCan('appointments');
  const locale = await getLocale();
  const appointments = await listAppointments(200);

  return (
    <div>
      <h1 className="text-2xl">{t(locale, 'admin.appointments')}</h1>
      <p className="mt-2 text-sm text-ink/60">Two clients per slot. Confirm by phone, then mark completed.</p>

      {appointments.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">No appointments yet.</p>
      ) : (
        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone text-left text-[11px] uppercase tracking-[0.16em] text-ink/50">
              <th className="py-2">Slot</th>
              <th className="py-2">Client</th>
              <th className="py-2">Type</th>
              <th className="py-2">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="border-b border-stone/60 align-top">
                <td className="py-3">{appointment.slot.replace('T', ' · ')}</td>
                <td className="py-3">
                  {appointment.name}
                  <span className="block text-[11px] text-ink/45">{appointment.phone} · {appointment.email}</span>
                </td>
                <td className="py-3 text-ink/60">{appointment.kind}</td>
                <td className="py-3 text-brass">{appointment.status}</td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-2">
                    {(['confirmed', 'completed', 'cancelled'] as const)
                      .filter((status) => status !== appointment.status)
                      .map((status) => (
                        <form key={status} action={adminUpdateAppointmentAction}>
                          <input type="hidden" name="id" value={appointment.id} />
                          <input type="hidden" name="status" value={status} />
                          <button type="submit" className="border border-stone px-2 py-1 text-[10px] uppercase tracking-[0.14em] hover:border-ink">
                            {status}
                          </button>
                        </form>
                      ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
