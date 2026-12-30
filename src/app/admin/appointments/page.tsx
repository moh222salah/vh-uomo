import { requireCan } from '@/lib/auth';
import { adminUpdateAppointmentAction } from '@/app/actions';
import { listAppointments } from '@/lib/appointments';
import { listFabrics } from '@/lib/catalog';
import { briefLines, readBrief } from '@/lib/fitting-brief';
import { getLocale, t } from '@/lib/i18n';

export default async function AdminAppointmentsPage() {
  await requireCan('appointments');
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const appointments = await listAppointments(200);
  const fabricNames = Object.fromEntries((await listFabrics()).map((f) => [f.slug, locale === 'ar' ? f.name_ar : f.name_en]));

  return (
    <div>
      <h1 className="text-2xl">{t(locale, 'admin.appointments')}</h1>
      <p className="mt-2 text-sm text-ink/60">{say('Two clients per slot. Confirm by phone, then mark completed.', 'عميلان لكل موعد. أكّد بالهاتف ثم علّم الموعد كمكتمل.')}</p>

      {appointments.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">{say('No appointments yet.', 'لا توجد مواعيد بعد.')}</p>
      ) : (
        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone text-start text-[11px] uppercase tracking-[0.16em] text-ink/50">
              <th className="py-2">{say('Slot', 'الموعد')}</th>
              <th className="py-2">{say('Client', 'العميل')}</th>
              <th className="py-2">{say('Type', 'النوع')}</th>
              <th className="py-2">{say('Status', 'الحالة')}</th>
              <th className="py-2">{say('Actions', 'الإجراءات')}</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="border-b border-stone/60 align-top">
                <td className="py-3">{appointment.slot.replace('T', ' · ')}</td>
                <td className="py-3">
                  {appointment.name}
                  <span className="block text-[11px] text-ink/45">{appointment.phone} · {appointment.email}</span>
                  {briefLines(readBrief(appointment.brief), locale, fabricNames).map((line) => (
                    <span key={line} className="block text-[11px] text-ink/70">{line}</span>
                  ))}
                  {appointment.notes ? <span className="block text-[11px] italic text-ink/50">{appointment.notes}</span> : null}
                </td>
                <td className="py-3 text-ink/60">{appointment.kind}</td>
                <td className="py-3 text-brass">{t(locale, `status.${appointment.status}`)}</td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-2">
                    {(['confirmed', 'completed', 'cancelled'] as const)
                      .filter((status) => status !== appointment.status)
                      .map((status) => (
                        <form key={status} action={adminUpdateAppointmentAction}>
                          <input type="hidden" name="id" value={appointment.id} />
                          <input type="hidden" name="status" value={status} />
                          <button type="submit" className="border border-stone px-2 py-1 text-[10px] uppercase tracking-[0.14em] hover:border-ink">
                            {t(locale, `status.${status}`)}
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
