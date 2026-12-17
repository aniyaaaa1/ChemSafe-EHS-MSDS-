import { useState } from 'react';
import { FileCheck2, FileText, Upload, X } from 'lucide-react';
import type { ComputedEmployeeCheckup, HealthCheckup } from '../types/ehs';
import { calculateExpiryDate, getTodayDateInfo } from '../utils/checkupStatus';

interface PdfUploadModalProps {
  target: ComputedEmployeeCheckup | null;
  onClose: () => void;
  onSaveCheckup: (employeeId: string, updated: Partial<HealthCheckup>) => void;
}

export function PdfUploadModal({
  target,
  onClose,
  onSaveCheckup,
}: PdfUploadModalProps) {
  const [checkupDate, setCheckupDate] = useState<string>(
    target?.checkup?.checkupDate ?? getTodayDateInfo().isoDate
  );
  const [hospitalName, setHospitalName] = useState<string>(
    target?.checkup?.hospitalName && target.checkup.hospitalName !== '-'
      ? target.checkup.hospitalName
      : '서울산업보건의원'
  );
  const [judgment, setJudgment] = useState<HealthCheckup['judgment']>(
    target?.checkup?.judgment && target.checkup.judgment !== '미검진'
      ? target.checkup.judgment
      : '정상(A)'
  );
  const [fileName, setFileName] = useState<string | null>(
    target?.checkup?.certificateFileName ?? null
  );
  const [fileSize, setFileSize] = useState<number | null>(
    target?.checkup?.certificateFileSize ?? null
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    target?.checkup?.certificateUrl ?? null
  );
  const [isDragging, setIsDragging] = useState(false);

  if (!target) return null;

  const computedExpiry = calculateExpiryDate(checkupDate);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setFileSize(file.size);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkupDate) return;

    onSaveCheckup(target.employee.employeeId, {
      checkupDate,
      hospitalName: hospitalName.trim() || '지정 특수검진기관',
      judgment,
      certificateFileName:
        fileName ?? `${target.employee.name}_특수검진진단서_${checkupDate.replace(/-/g, '')}.pdf`,
      certificateFileSize: fileSize ?? 384200,
      certificateUrl: previewUrl,
      uploadedAt: getTodayDateInfo().timestampStr,
      uploadedBy: '박은서',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
    >
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="pdf-modal-title" className="text-base font-bold text-slate-900">
              특수건강검진 진단서 PDF 등록 · 갱신
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {target.employee.name} ({target.employee.employeeId}) · {target.employee.department}
            </p>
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

        <form onSubmit={handleSubmit} className="space-y-4 p-5 text-xs sm:text-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                검진 실시일
              </label>
              <input
                type="date"
                required
                value={checkupDate}
                onChange={(e) => setCheckupDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                유효 만료일 (자동 +1년)
              </label>
              <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-blue-700">
                {computedExpiry ?? '-'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                검진 의료기관
              </label>
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="예: 서울산업보건의원"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                건강관리구분 판정
              </label>
              <select
                value={judgment}
                onChange={(e) => setJudgment(e.target.value as HealthCheckup['judgment'])}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="정상(A)">정상 (A)</option>
                <option value="요관찰(C1)">직업병 요관찰자 (C1)</option>
                <option value="유소견(D1)">직업병 유소견자 (D1)</option>
              </select>
            </div>
          </div>

          {/* Drag & Drop PDF Zone */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              진단서 PDF 파일 첨부
            </label>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileSelected(e.dataTransfer.files[0]);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-5 text-center transition-colors ${
                isDragging
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-300 bg-slate-50 hover:border-slate-400'
              }`}
            >
              <input
                type="file"
                accept=".pdf,application/pdf,image/*"
                className="sr-only"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
              />
              {fileName ? (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <FileCheck2 className="h-5 w-5 shrink-0" />
                  <span>{fileName}</span>
                  {fileSize && (
                    <span className="font-mono text-[11px] text-slate-500">
                      ({Math.round(fileSize / 1024)} KB)
                    </span>
                  )}
                </div>
              ) : (
                <>
                  <Upload className="h-6 w-6 text-slate-400" />
                  <span className="mt-2 text-xs font-medium text-slate-700">
                    PDF 진단서 파일을 드래그하거나 클릭하여 선택
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500">
                    등록 즉시 공장 출입 제한 여부가 재산정됩니다.
                  </span>
                </>
              )}
            </label>

            {previewUrl && (
              <div className="mt-2 flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <FileText className="h-3.5 w-3.5 text-blue-600" />
                  첨부된 파일 미리보기 준비됨
                </span>
                <a
                  href={previewUrl}
                  download={fileName ?? '특수건강검진_진단서.pdf'}
                  className="font-semibold text-blue-700 hover:underline"
                >
                  파일 확인/다운로드
                </a>
              </div>
            )}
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
              className="rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              진단서 저장 및 출입판정 갱신
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
