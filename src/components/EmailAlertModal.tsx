import { useState } from 'react';
import { CheckCircle2, Mail, Send, X } from 'lucide-react';
import type { ComputedEmployeeCheckup, EmailAlertLog } from '../types/ehs';
import { getTodayDateInfo, STATUS_META } from '../utils/checkupStatus';
import { CheckupStatusBadge } from './StatusIndicator';

interface EmailAlertModalProps {
  recipients: ComputedEmployeeCheckup[];
  onClose: () => void;
  onDispatchAlerts: (log: EmailAlertLog) => void;
}

function buildDefaultBody(recipients: ComputedEmployeeCheckup[]): string {
  const summaryLines = recipients
    .slice(0, 8)
    .map((r) => {
      const expiryLabel = r.expiryDate ?? '검진기록 없음';
      const reason = r.retestReason ?? STATUS_META[r.status].label;
      const accessLabel =
        r.accessCode === 'RESTRICTED'
          ? '공장 출입 제한 대상'
          : r.accessCode === 'WARNING'
            ? '만료 임박(재진단 예약 필수)'
            : '출입 가능(추적관찰)';
      return `- ${r.employee.name}(${r.employee.employeeId}, ${r.employee.department}) | 만료일: ${expiryLabel} | 사유: ${reason} | 출입판정: ${accessLabel}`;
    })
    .join('\n');

  const extraNote =
    recipients.length > 8 ? `\n... 외 ${recipients.length - 8}명 포함 (총 ${recipients.length}명)` : '';

  return (
    `안녕하십니까, 안전보건관리자 박은서입니다.\n\n` +
    `산업안전보건법 제130조 및 당사 유해화학물질 취급자 출입관리 기준에 따라 특수건강검진 재진단·유효기간 갱신 대상자 현황을 안내드립니다.\n\n` +
    `[대상자 및 조치 안내]\n${summaryLines}${extraNote}\n\n` +
    `• 유효기간 만료 또는 미실시 인원은 검진 진단서 등록 전까지 유해화학물질 취급 공정 및 공장 출입이 제한됩니다.\n` +
    `• 지정 특수건강검진 기관에서 재진단 수검 후 발급받은 진단서 PDF를 EHS 담당자에게 제출해 주시기 바랍니다.`
  );
}

export function EmailAlertModal({
  recipients,
  onClose,
  onDispatchAlerts,
}: EmailAlertModalProps) {
  const hasExpired = recipients.some((r) => r.accessCode === 'RESTRICTED');
  const hasRetest = recipients.some((r) => r.retestRequired);

  const [subject, setSubject] = useState<string>(
    hasExpired
      ? '[긴급/공장출입제한] 특수건강검진 만료·재진단 대상자 안내 및 진단서 제출 요청'
      : hasRetest
        ? '[재진단 안내] 특수건강검진 추적검사·만료 예정 대상자 수검 요청'
        : '[안내] 특수건강검진 유효기간 만료 예정 사전 통보 및 수검 요청'
  );

  const [body, setBody] = useState<string>(() => buildDefaultBody(recipients));
  const [sentSuccess, setSentSuccess] = useState(false);

  if (recipients.length === 0) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: EmailAlertLog = {
      logId: `MAIL-${Date.now()}`,
      sentAt: getTodayDateInfo().timestampStr,
      recipientCount: recipients.length,
      recipients: recipients.map((r) => ({
        employeeId: r.employee.employeeId,
        name: r.employee.name,
        email: r.employee.email,
        status: r.status,
      })),
      subject,
      messagePreview: body.replace(/\n+/g, ' ').slice(0, 140) + '...',
      sentBy: '안전보건관리자 박은서',
    };
    onDispatchAlerts(newLog);
    setSentSuccess(true);
    setTimeout(() => {
      onClose();
    }, 950);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
    >
      <div className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-blue-600" />
            <h2 id="email-modal-title" className="text-base font-bold text-slate-900">
              재진단 · 검진 만료 안내 이메일 발송
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sentSuccess ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="mt-3 text-sm font-bold text-slate-900">
              총 {recipients.length}명에게 안내 이메일이 발송되었습니다.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              발송 내역은 통계 &gt; 검진 현황 하단 발송 이력에 기록되었습니다.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4 p-5 text-xs sm:text-sm">
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">
                수신 대상자 ({recipients.length}명)
              </div>
              <div className="max-h-36 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 divide-y divide-slate-200">
                {recipients.map((r) => (
                  <div
                    key={r.employee.employeeId}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900">{r.employee.name}</span>
                      <span className="ml-1.5 font-mono text-[11px] text-slate-500">
                        ({r.employee.email})
                      </span>
                      {r.retestReason && (
                        <div className="mt-0.5 text-[11px] text-orange-700 truncate">
                          사유: {r.retestReason}
                        </div>
                      )}
                    </div>
                    <CheckupStatusBadge status={r.status} remainingDays={r.remainingDays} />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                이메일 제목
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                안내 본문
              </label>
              <textarea
                rows={5}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Send className="h-3.5 w-3.5" />
                알림 메일 즉시 발송
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
