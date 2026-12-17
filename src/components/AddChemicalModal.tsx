import { useState } from 'react';
import { CheckSquare, FlaskConical, Square, X } from 'lucide-react';
import type {
  ChemicalMaster,
  Employee,
  ExposureHistory,
  HazardSeverity,
  MSDSInfo,
} from '../types/ehs';
import { getTodayDateInfo } from '../utils/checkupStatus';

interface AddChemicalModalProps {
  employees: Employee[];
  onClose: () => void;
  onAddChemicalRecord: (payload: {
    chemical: ChemicalMaster;
    msds: MSDSInfo;
    exposures: ExposureHistory[];
  }) => void;
}

const GHS_OPTIONS: {
  code: ChemicalMaster['ghsCodes'][number];
  label: string;
}[] = [
  { code: 'CORROSIVE', label: '부식성' },
  { code: 'TOXIC', label: '급성독성' },
  { code: 'FLAMMABLE', label: '인화성' },
  { code: 'HEALTH_HAZARD', label: '건강유해성' },
  { code: 'IRRITANT', label: '자극성' },
];

export function AddChemicalModal({
  employees,
  onClose,
  onAddChemicalRecord,
}: AddChemicalModalProps) {
  const [stepTab, setStepTab] = useState<'master' | 'msds' | 'exposure'>('master');

  // Chemical Master Fields
  const [nameKo, setNameKo] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [abbr, setAbbr] = useState('');
  const [casNo, setCasNo] = useState('');
  const [formula, setFormula] = useState('');
  const [hazardLevel, setHazardLevel] = useState<HazardSeverity>('HIGH');
  const [signalWord, setSignalWord] = useState<'위험' | '경고'>('위험');
  const [isSpecialManaged, setIsSpecialManaged] = useState(false);
  const [isAccidentPreparedness, setIsAccidentPreparedness] = useState(false);
  const [ghsCodes, setGhsCodes] = useState<ChemicalMaster['ghsCodes']>(['IRRITANT']);
  const [exposureLimitTwa, setExposureLimitTwa] = useState('자료 참조');
  const [exposureLimitStel, setExposureLimitStel] = useState('-');
  const [storageLocation, setStorageLocation] = useState('화공약품 옥외저장소');

  // MSDS 11 Fields
  const [composition, setComposition] = useState('');
  const [firstAid, setFirstAid] = useState(
    '• 눈/피부 접촉 시 즉시 다량의 흐르는 물로 15분 이상 세척 후 의료진 진료를 받으십시오.\n• 흡입 시 신선한 공기가 있는 곳으로 이동하고 안정을 취하십시오.'
  );
  const [fireFighting, setFireFighting] = useState(
    '• 분말소화약제, 이산화탄소, 내알코올 포말을 사용하여 진화하십시오.\n• 화재 진압 시 양압식 공기호흡기(SCBA)를 착용하십시오.'
  );
  const [accidentalRelease, setAccidentalRelease] = useState(
    '• 누출 구역 출입을 통제하고 환기를 유지한 상태에서 불활성 흡착제로 회수하십시오.'
  );
  const [handlingStorage, setHandlingStorage] = useState(
    '• 국소배기장치가 가동되는 환기 구역에서 취급하고, 직사광선을 피해 밀폐 보관하십시오.'
  );
  const [exposurePpe, setExposurePpe] = useState(
    '• 방독마스크, 화학물질용 밀폐 보안경, 내화학 보호장갑 및 보호앞치마 착용.'
  );
  const [stabilityReactivity, setStabilityReactivity] = useState(
    '• 상온·상압에서 안정적이나 강산화제, 강산/강염기와의 혼합 접촉을 피하십시오.'
  );
  const [toxicologicalInfo, setToxicologicalInfo] = useState(
    '• 흡입 및 피부 접촉 시 자극 또는 표적장기 손상을 유발할 수 있습니다.'
  );
  const [disposalInfo, setDisposalInfo] = useState(
    '• 폐기물관리법에 따라 지정폐기물 전문 처리업체에 위탁 처리하십시오.'
  );
  const [regulatoryInfo, setRegulatoryInfo] = useState(
    '• 산업안전보건법: 작업환경측정 및 특수건강검진 대상 유해인자 확인 필요.'
  );
  const [otherInfo, setOtherInfo] = useState(
    '• 안전보건관리자 박은서 등록 · 사내 비상연락망 내선 1190'
  );

  // Exposed Employees Mapping
  const [selectedEmpIds, setSelectedEmpIds] = useState<string[]>([]);
  const [processName, setProcessName] = useState('신규 취급공정');
  const [exposureLevel, setExposureLevel] = useState<ExposureHistory['exposureLevel']>('중노출');

  const toggleGhs = (code: ChemicalMaster['ghsCodes'][number]) => {
    setGhsCodes((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const toggleEmployee = (empId: string) => {
    setSelectedEmpIds((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameKo.trim() || !casNo.trim()) {
      setStepTab('master');
      return;
    }

    const chemicalId = `CHEM-${Date.now()}`;
    const cleanAbbr = abbr.trim() || formula.trim() || nameEn.trim() || nameKo.trim();

    const newChemical: ChemicalMaster = {
      chemicalId,
      casNo: casNo.trim(),
      abbr: cleanAbbr,
      nameKo: nameKo.trim(),
      nameEn: nameEn.trim() || cleanAbbr,
      formula: formula.trim() || cleanAbbr,
      hazardLevel,
      isSpecialManaged,
      isAccidentPreparedness,
      ghsCodes,
      signalWord,
      exposureLimitTwa: exposureLimitTwa.trim() || '-',
      exposureLimitStel: exposureLimitStel.trim() || '-',
      storageLocation: storageLocation.trim() || '지정 저장소',
    };

    const todayIso = getTodayDateInfo().isoDate;
    const newMsds: MSDSInfo = {
      msdsId: `MSDS-${Date.now()}`,
      chemicalId,
      revisionDate: todayIso,
      revisionNo: 'Rev. 1.0',
      composition:
        composition.trim() ||
        `• ${nameKo.trim()} (${nameEn.trim() || cleanAbbr}, CAS No. ${casNo.trim()}): 99% 이상`,
      firstAid: firstAid.trim(),
      fireFighting: fireFighting.trim(),
      accidentalRelease: accidentalRelease.trim(),
      handlingStorage: handlingStorage.trim(),
      exposurePpe: exposurePpe.trim(),
      stabilityReactivity: stabilityReactivity.trim(),
      toxicologicalInfo: toxicologicalInfo.trim(),
      disposalInfo: disposalInfo.trim(),
      regulatoryInfo: regulatoryInfo.trim(),
      otherInfo: otherInfo.trim(),
    };

    const newExposures: ExposureHistory[] = selectedEmpIds.map((empId, idx) => ({
      exposureId: `EXP-${Date.now()}-${idx}`,
      employeeId: empId,
      chemicalId,
      processName: processName.trim() || '신규 취급공정',
      exposureLevel,
      assignedDate: todayIso,
    }));

    onAddChemicalRecord({
      chemical: newChemical,
      msds: newMsds,
      exposures: newExposures,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-chem-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-slate-200 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 shrink-0">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-blue-600" />
            <div>
              <h2 id="add-chem-title" className="text-base font-bold text-slate-900">
                신규 화학물질 및 MSDS 등록
              </h2>
              <p className="text-xs text-slate-500">
                등록 즉시 통합 검색, MSDS 조회, 노출 근로자 특수건강검진 추적에 반영됩니다.
              </p>
            </div>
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

        {/* Step Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-5 shrink-0">
          {(
            [
              { key: 'master', label: '1. 물질 기본정보 · 규제' },
              { key: 'msds', label: '2. MSDS 11개 항목' },
              { key: 'exposure', label: `3. 노출 근로자 지정 (${selectedEmpIds.length}명)` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStepTab(tab.key)}
              className={`border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                stepTab === tab.key
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs sm:text-sm">
            {stepTab === 'master' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      한글 화학물질명 <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={nameKo}
                      onChange={(e) => setNameKo(e.target.value)}
                      placeholder="예: 질산 (Nitric Acid)"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      영문명
                    </label>
                    <input
                      type="text"
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      placeholder="예: Nitric Acid"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CAS No. <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={casNo}
                      onChange={(e) => setCasNo(e.target.value)}
                      placeholder="예: 7697-37-2"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      물질 약어
                    </label>
                    <input
                      type="text"
                      value={abbr}
                      onChange={(e) => setAbbr(e.target.value)}
                      placeholder="예: HNO3"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      화학식
                    </label>
                    <input
                      type="text"
                      value={formula}
                      onChange={(e) => setFormula(e.target.value)}
                      placeholder="예: HNO₃"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      위험등급
                    </label>
                    <select
                      value={hazardLevel}
                      onChange={(e) => setHazardLevel(e.target.value as HazardSeverity)}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="CRITICAL">CRITICAL (최고위험)</option>
                      <option value="HIGH">HIGH (고위험)</option>
                      <option value="MODERATE">MODERATE (일반관리)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      GHS 신호어
                    </label>
                    <select
                      value={signalWord}
                      onChange={(e) => setSignalWord(e.target.value as '위험' | '경고')}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="위험">위험 (Danger)</option>
                      <option value="경고">경고 (Warning)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      노출기준 (TWA)
                    </label>
                    <input
                      type="text"
                      value={exposureLimitTwa}
                      onChange={(e) => setExposureLimitTwa(e.target.value)}
                      placeholder="예: 2 ppm"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      단시간 노출기준 (STEL)
                    </label>
                    <input
                      type="text"
                      value={exposureLimitStel}
                      onChange={(e) => setExposureLimitStel(e.target.value)}
                      placeholder="예: 4 ppm"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      사내 보관위치 / 공정
                    </label>
                    <input
                      type="text"
                      value={storageLocation}
                      onChange={(e) => setStorageLocation(e.target.value)}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-700">법적 관리 구분 및 GHS 유해성</div>
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSpecialManaged}
                        onChange={(e) => setIsSpecialManaged(e.target.checked)}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>특별관리물질 (산안법)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAccidentPreparedness}
                        onChange={(e) => setIsAccidentPreparedness(e.target.checked)}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>사고대비물질 (화관법)</span>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {GHS_OPTIONS.map((opt) => {
                      const active = ghsCodes.includes(opt.code);
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => toggleGhs(opt.code)}
                          className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                            active
                              ? 'border-red-600 bg-red-50 text-red-800'
                              : 'border-slate-300 bg-white text-slate-600'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {stepTab === 'msds' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  기본 표준 안전 문구가 미리 채워져 있습니다. 물질 특성에 맞게 수정하세요.
                </p>
                {(
                  [
                    { label: '01. 구성성분의 명칭 및 함유량', val: composition, set: setComposition, ph: '미입력 시 CAS 번호 기준 99% 이상으로 자동 입력됩니다.' },
                    { label: '02. 응급조치요령', val: firstAid, set: setFirstAid },
                    { label: '03. 폭발·화재 시 대처방법', val: fireFighting, set: setFireFighting },
                    { label: '04. 누출사고 시 대처방법', val: accidentalRelease, set: setAccidentalRelease },
                    { label: '05. 취급 및 저장방법', val: handlingStorage, set: setHandlingStorage },
                    { label: '06. 노출방지 및 개인보호구', val: exposurePpe, set: setExposurePpe },
                    { label: '07. 안정성 및 반응성', val: stabilityReactivity, set: setStabilityReactivity },
                    { label: '08. 독성정보', val: toxicologicalInfo, set: setToxicologicalInfo },
                    { label: '09. 폐기 시 주의사항', val: disposalInfo, set: setDisposalInfo },
                    { label: '10. 법적 규제현황', val: regulatoryInfo, set: setRegulatoryInfo },
                    { label: '11. 기타 참고사항', val: otherInfo, set: setOtherInfo },
                  ] as { label: string; val: string; set: (v: string) => void; ph?: string }[]
                ).map((field) => (
                  <div key={field.label}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {field.label}
                    </label>
                    <textarea
                      rows={2}
                      value={field.val}
                      onChange={(e) => field.set(e.target.value)}
                      placeholder={field.ph}
                      className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {stepTab === 'exposure' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      취급 공정명
                    </label>
                    <input
                      type="text"
                      value={processName}
                      onChange={(e) => setProcessName(e.target.value)}
                      className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      노출 수준
                    </label>
                    <select
                      value={exposureLevel}
                      onChange={(e) =>
                        setExposureLevel(e.target.value as ExposureHistory['exposureLevel'])
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="고노출">고노출</option>
                      <option value="중노출">중노출</option>
                      <option value="저노출">저노출</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">
                    해당 물질 노출 근로자 선택 ({selectedEmpIds.length}명 선택됨)
                  </div>
                  <div className="max-h-60 overflow-y-auto rounded-md border border-slate-200 divide-y divide-slate-100">
                    {employees.map((emp) => {
                      const checked = selectedEmpIds.includes(emp.employeeId);
                      return (
                        <button
                          key={emp.employeeId}
                          type="button"
                          onClick={() => toggleEmployee(emp.employeeId)}
                          className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                            checked ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {checked ? (
                              <CheckSquare className="h-4 w-4 text-blue-600 shrink-0" />
                            ) : (
                              <Square className="h-4 w-4 text-slate-400 shrink-0" />
                            )}
                            <span className="font-mono text-slate-500">{emp.employeeId}</span>
                            <span className="font-semibold text-slate-900">{emp.name}</span>
                            <span className="text-slate-500">· {emp.department}</span>
                          </span>
                          <span className="text-[11px] text-slate-500">{emp.companyType}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3.5 shrink-0">
            <div className="text-[11px] text-slate-500">
              * 한글명과 CAS No.는 필수 입력 항목입니다.
            </div>
            <div className="flex items-center gap-2">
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
                화학물질 등록 완료
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
