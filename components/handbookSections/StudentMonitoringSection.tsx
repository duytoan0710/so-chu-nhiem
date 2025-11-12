import React, { useState, useMemo } from 'react';
import { Handbook, BeneficiaryStudent, Student, QualityRecord, UnderperformingStudent, FeeTracking, GiftedStudent, SpecialStudent, IndividualMonitoring, UserRole } from '../../types';
import { PlusCircleIcon, TrashIcon, ChevronDownIcon, EditIcon, SaveIcon, XMarkIcon } from '../icons';


interface Props {
  handbook: Handbook;
  onUpdate: (updatedHandbook: Handbook) => void;
  role: UserRole;
}

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  isEditable?: boolean;
  isEditing?: boolean;
  onToggleEdit?: () => void;
}> = ({ title, children, defaultOpen = false, isEditable = true, isEditing, onToggleEdit }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
      <div className="w-full relative flex justify-between items-center text-left bg-gradient-to-r from-sky-600 to-sky-700 text-white px-6 sm:px-8 py-3">
        <h2 className="text-lg font-bold uppercase tracking-wide flex-1">{title}</h2>
        <div className="flex items-center gap-4 ml-4">
          {isEditable && onToggleEdit && (
            <button 
              onClick={onToggleEdit}
              className={`flex items-center justify-center gap-2 w-32 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                isEditing 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'bg-white text-sky-700 hover:bg-slate-100 shadow-sm'
              }`}
            >
              {isEditing ? <SaveIcon className="w-5 h-5" /> : <EditIcon className="w-5 h-5" />}
              <span>{isEditing ? 'Lưu' : 'Chỉnh sửa'}</span>
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2"
            aria-expanded={isOpen}
          >
            <span className="text-xs font-medium uppercase hidden sm:inline">{isOpen ? 'Thu gọn' : 'Mở rộng'}</span>
            <ChevronDownIcon className={`w-6 h-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[9999px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="p-6 sm:p-8">
            {children}
        </div>
      </div>
    </div>
  );
};

const StudentSelector: React.FC<{
  students: Student[];
  onSelect: (studentId: number) => void;
  value: number;
  placeholder?: string;
  className?: string;
  disabledIds?: number[];
}> = ({ students, onSelect, value, placeholder = '-- Chọn học sinh --', className = '', disabledIds = [] }) => {
  const currentStudent = students.find(s => s.id === value);

  return (
    <select 
      value={value || 0}
      onChange={e => onSelect(parseInt(e.target.value, 10))}
      className={`w-full bg-slate-50 px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-sky-500 text-sm ${className}`}
    >
      <option value={0} disabled>{placeholder}</option>
      {currentStudent && <option value={currentStudent.id}>{currentStudent.name}</option>}
      {students
        .filter(s => !disabledIds.includes(s.id) || s.id === value)
        .map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  );
};

const EditableCell: React.FC<{isEditing: boolean, value: string | number, onChange: (val: any) => void, type?: 'text' | 'number', className?: string}> = ({ isEditing, value, onChange, type='text', className='' }) => {
  if (isEditing) {
    return (
      <input 
        type={type}
        value={value || ''}
        onChange={e => onChange(type === 'number' ? e.target.valueAsNumber || 0 : e.target.value)}
        className={`w-full bg-slate-50 p-1 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 text-center ${className}`}
      />
    );
  }
  return <span className="block text-center p-1">{value}</span>;
}

const StudentMonitoringSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);

  const toggleEdit = (key: string) => {
    setEditingKey(prevKey => (prevKey === key ? null : key));
  };
  
  const handleQualityChange = (index: number, type: 'conduct' | 'academics' | 'notes', field: string, value: any) => {
    const updatedQuality = [...handbook.classQuality];
    if (type === 'notes') {
        updatedQuality[index].notes = value;
    } else {
        (updatedQuality[index][type] as any)[field] = value;
    }
    onUpdate({ ...handbook, classQuality: updatedQuality });
  };
  
  const handleUnderperformingChange = (index: number, field: keyof UnderperformingStudent | 'progress', value: any, progressField?: keyof UnderperformingStudent['progress']) => {
    const updatedStudents = [...handbook.underperformingStudents];
    let student = { ...updatedStudents[index] };
    if (field === 'progress' && progressField) {
      student.progress[progressField] = value;
    } else if (field === 'id') {
      const studentId = Number(value);
      const studentInfo = handbook.students.find(s => s.id === studentId);
      student.id = studentId;
      student.name = studentInfo?.name || '';
    }
    updatedStudents[index] = student;
    onUpdate({ ...handbook, underperformingStudents: updatedStudents });
  };

  const addUnderperformingStudent = () => {
    onUpdate({ ...handbook, underperformingStudents: [...handbook.underperformingStudents, { id: 0, name: '', progress: { startOfYear: '', midTerm1: '', term1: '', midTerm2: '', term2: '' } }] });
  };

  const removeUnderperformingStudent = (index: number) => {
    onUpdate({ ...handbook, underperformingStudents: handbook.underperformingStudents.filter((_, i) => i !== index) });
  };
  
  const handleFeeListChange = (index: number, value: string) => {
    const newFeeList = [...handbook.feeList];
    newFeeList[index] = value;
    onUpdate({ ...handbook, feeList: newFeeList });
  };

  const addFee = () => {
    onUpdate({ ...handbook, feeList: [...handbook.feeList, `Khoản thu mới`] });
  };

  const removeFee = (index: number) => {
    onUpdate({ ...handbook, feeList: handbook.feeList.filter((_, i) => i !== index) });
  };

  const handleFeeTrackingChange = (studentId: number, feeName: string, value: boolean) => {
      const updatedTracking = handbook.feeTracking.map(track => {
          if (track.studentId === studentId) {
              const newFees = { ...track.fees, [feeName]: value };
              return { ...track, fees: newFees };
          }
          return track;
      });
      onUpdate({ ...handbook, feeTracking: updatedTracking });
  };

  const handleBeneficiaryChange = (index: number, field: keyof BeneficiaryStudent, value: any) => {
    const updatedBeneficiaries = [...handbook.beneficiaryStudents];
    const item = { ...updatedBeneficiaries[index] };
    
    if (field === 'studentId') {
      const studentId = parseInt(value, 10);
      const student = handbook.students.find(s => s.id === studentId);
      item.studentId = studentId;
      item.studentName = student ? student.name : '';
    } else {
      (item as any)[field] = value;
    }
    
    updatedBeneficiaries[index] = item;
    onUpdate({ ...handbook, beneficiaryStudents: updatedBeneficiaries });
  };
  
  const addBeneficiary = () => {
    onUpdate({ ...handbook, beneficiaryStudents: [...handbook.beneficiaryStudents, { studentId: 0, studentName: '', category: '', riceSubsidy: '', decree116: '', decree86: '', expenseSupport: '' }] });
  };
  
  const removeBeneficiary = (index: number) => {
    onUpdate({ ...handbook, beneficiaryStudents: handbook.beneficiaryStudents.filter((_, i) => i !== index) });
  };
  
  const handleStudentListChange = <T extends {id: number, name: string}>(list: T[], updatedItem: T, index: number, onListUpdate: (newList: T[]) => void) => {
    const newList = [...list];
    if (updatedItem.id && !updatedItem.name) {
      updatedItem.name = handbook.students.find(s => s.id === updatedItem.id)?.name || '';
    }
    newList[index] = updatedItem;
    onListUpdate(newList);
  };
  
  const addToList = <T,>(list: T[], newItem: T, onListUpdate: (newList: T[]) => void) => onListUpdate([...list, newItem]);
  const removeFromList = <T,>(list: T[], index: number, onListUpdate: (newList: T[]) => void) => onListUpdate(list.filter((_, i) => i !== index));

  const underperformingStudentIds = useMemo(() => handbook.underperformingStudents.map(s => s.id), [handbook.underperformingStudents]);
  const beneficiaryStudentIds = useMemo(() => handbook.beneficiaryStudents.map(s => s.studentId), [handbook.beneficiaryStudents]);
  const giftedStudentIds = useMemo(() => handbook.giftedStudents.map(s => s.id), [handbook.giftedStudents]);
  const specialStudentIds = useMemo(() => handbook.specialStudents.map(s => s.id), [handbook.specialStudents]);
  const individualMonitoringIds = useMemo(() => handbook.individualMonitoring.map(s => s.studentId), [handbook.individualMonitoring]);
  
  const EditableTextareaCell: React.FC<{
    isEditing: boolean;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    rows?: number;
  }> = ({ isEditing, value, onChange, placeholder, className = '', rows = 3 }) => {
    if (isEditing) {
      return (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full bg-slate-50 p-1 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-sky-500 text-sm ${className}`}
          rows={rows}
        />
      );
    }
    return <p className={`p-1 text-sm whitespace-pre-wrap min-h-[${rows * 1.25}rem] ${!value ? 'italic text-slate-400' : 'text-slate-700'}`}>{value || ''}</p>;
  };

  return (
    <div className="printable-section">
      <Section title="1. THEO DÕI CHẤT LƯỢNG CHUNG CỦA LỚP" isEditable={role === 'teacher'} isEditing={editingKey === 'quality'} onToggleEdit={() => toggleEdit('quality')}>
        <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-slate-400 text-sm">
                <thead className="bg-slate-100">
                    <tr className="divide-x divide-slate-300">
                        <th rowSpan={2} className="p-2 border border-slate-300 align-middle">Thời gian</th>
                        <th colSpan={4} className="p-2 border border-slate-300">Hạnh kiểm</th>
                        <th colSpan={5} className="p-2 border border-slate-300">Học lực</th>
                        <th rowSpan={2} className="p-2 border border-slate-300 align-middle">Ghi chú</th>
                    </tr>
                    <tr className="divide-x divide-slate-300">
                        {['T', 'K', 'TB', 'Y'].map(l => <th key={`hk-${l}`} className="p-2 border border-slate-300 font-semibold">{l}</th>)}
                        {['G', 'K', 'TB', 'Y', 'Kém'].map(l => <th key={`hl-${l}`} className="p-2 border border-slate-300 font-semibold">{l}</th>)}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                    {handbook.classQuality.map((record, index) => (
                        <tr key={index} className="divide-x divide-slate-300">
                            <td className="p-2 font-semibold border border-slate-300 bg-slate-50">{record.timeframe}</td>
                            {Object.keys(record.conduct).map(key => <td key={`conduct-${key}`} className="p-1 border border-slate-300"><EditableCell isEditing={editingKey === 'quality'} value={record.conduct[key as keyof typeof record.conduct]} onChange={val => handleQualityChange(index, 'conduct', key, val)} type="number" /></td>)}
                            {Object.keys(record.academics).map(key => <td key={`academics-${key}`} className="p-1 border border-slate-300"><EditableCell isEditing={editingKey === 'quality'} value={record.academics[key as keyof typeof record.academics]} onChange={val => handleQualityChange(index, 'academics', key, val)} type="number" /></td>)}
                            <td className="p-1 border border-slate-300"><EditableCell isEditing={editingKey === 'quality'} value={record.notes} onChange={val => handleQualityChange(index, 'notes', 'notes', val)} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </Section>
      
      <Section title="2. THEO DÕI HỌC SINH CHẬM TIẾN BỘ" isEditable={role === 'teacher'} isEditing={editingKey === 'underperforming'} onToggleEdit={() => toggleEdit('underperforming')}>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white divide-y divide-slate-200 border border-slate-300">
              <thead className="bg-slate-50">
                  <tr className="divide-x divide-slate-200">
                      {['STT', 'Họ tên', 'Đầu năm', 'Giữa HKI', 'Học kỳ I', 'Giữa HKII', 'Học kỳ II'].map(h => <th key={h} className="px-3 py-3 text-center text-sm font-medium text-slate-500 uppercase tracking-wider">{h}</th>)}
                      {editingKey === 'underperforming' && <th className="w-12"></th>}
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                  {handbook.underperformingStudents.map((student, index) => (
                      <tr key={index} className="divide-x divide-slate-200">
                          <td className="px-3 py-1 text-center text-sm">{index + 1}</td>
                          <td className="px-2 py-1 min-w-[150px]">{editingKey === 'underperforming' ? <StudentSelector students={handbook.students} value={student.id} onSelect={id => handleUnderperformingChange(index, 'id', id)} disabledIds={underperformingStudentIds} /> : student.name}</td>
                          {(['startOfYear', 'midTerm1', 'term1', 'midTerm2', 'term2'] as const).map(key => <td key={key} className="px-2 py-1"><EditableCell isEditing={editingKey === 'underperforming'} value={student.progress[key]} onChange={val => handleUnderperformingChange(index, 'progress', val, key)} /></td>)}
                          {editingKey === 'underperforming' && <td className="text-center"><button onClick={() => removeUnderperformingStudent(index)} className="text-slate-400 hover:text-red-600 p-1"><TrashIcon className="w-5 h-5"/></button></td>}
                      </tr>
                  ))}
                  {handbook.underperformingStudents.length === 0 && editingKey !== 'underperforming' && (
                      <tr><td colSpan={8} className="text-center italic text-slate-500 py-8">Không có học sinh nào trong danh sách.</td></tr>
                  )}
              </tbody>
          </table>
          {editingKey === 'underperforming' && <button onClick={addUnderperformingStudent} className="mt-4 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline"><PlusCircleIcon className="w-5 h-5" />Thêm học sinh</button>}
        </div>
      </Section>

      <Section title="3. THEO DÕI CÁC KHOẢN THU" isEditable={role === 'teacher'} isEditing={editingKey === 'fees'} onToggleEdit={() => toggleEdit('fees')}>
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white border-collapse border border-slate-300 text-sm">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-4 py-3 text-left font-medium text-slate-500 border border-slate-300">Họ tên học sinh</th>
                        {handbook.feeList.map((fee, index) => (
                            <th key={index} className="px-4 py-3 text-center font-medium text-slate-500 border border-slate-300 relative group">
                                {editingKey === 'fees' ? 
                                    <input type="text" value={fee} onChange={e => handleFeeListChange(index, e.target.value)} className="w-24 bg-transparent text-center font-medium focus:outline-none"/>
                                    : fee}
                                {editingKey === 'fees' && <button onClick={() => removeFee(index)} className="absolute top-0 right-0 text-red-500 opacity-0 group-hover:opacity-100 p-1"><XMarkIcon className="w-3 h-3"/></button>}
                            </th>
                        ))}
                        {editingKey === 'fees' && <th className="border border-slate-300 w-12"><button onClick={addFee} className="text-sky-600 p-2"><PlusCircleIcon className="w-5 h-5"/></button></th>}
                    </tr>
                </thead>
                <tbody>
                    {handbook.students.map(student => {
                        const feeData = handbook.feeTracking.find(ft => ft.studentId === student.id);
                        return (
                            <tr key={student.id} className="hover:bg-slate-50 border-t border-slate-200">
                                <td className="px-4 py-2 font-medium text-slate-800 border border-slate-300">{student.name}</td>
                                {handbook.feeList.map(fee => (
                                    <td key={fee} className="text-center border border-slate-300">
                                        <input 
                                            type="checkbox"
                                            checked={!!feeData?.fees[fee]}
                                            onChange={e => handleFeeTrackingChange(student.id, fee, e.target.checked)}
                                            disabled={editingKey !== 'fees'}
                                            className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500 cursor-pointer disabled:cursor-not-allowed"
                                        />
                                    </td>
                                ))}
                                {editingKey === 'fees' && <td className="border border-slate-300"></td>}
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
      </Section>
      
      <Section title="4. DANH SÁCH HỌC SINH HƯỞNG CHẾ ĐỘ" isEditable={role === 'teacher'} isEditing={editingKey === 'beneficiary'} onToggleEdit={() => toggleEdit('beneficiary')}>
         <div className="overflow-x-auto">
          <table className="min-w-full bg-white divide-y divide-slate-200 border border-slate-300">
            <thead className="bg-slate-50">
              <tr className="divide-x divide-slate-200">
                {['STT', 'Họ tên', 'Diện(nghèo, cận nghèo)', 'Cấp gạo', 'NĐ/116', 'NĐ/86', 'Hỗ trợ chi phí học tập'].map(h => 
                    <th key={h} className="px-3 py-3 text-center text-sm font-medium text-slate-500 uppercase tracking-wider">{h}</th>
                )}
                {editingKey === 'beneficiary' && <th className="w-12"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {handbook.beneficiaryStudents.map((student, index) => (
                  <tr key={index} className="divide-x divide-slate-200">
                    <td className="px-3 py-1 text-center text-sm">{index + 1}</td>
                    <td className="px-2 py-1 min-w-[150px]">{editingKey === 'beneficiary' ? <StudentSelector students={handbook.students} value={student.studentId} onSelect={id => handleBeneficiaryChange(index, 'studentId', id)} disabledIds={beneficiaryStudentIds} /> : student.studentName}</td>
                    <td className="px-2 py-1"><EditableCell isEditing={editingKey === 'beneficiary'} value={student.category} onChange={val => handleBeneficiaryChange(index, 'category', val)} /></td>
                    <td className="px-2 py-1"><EditableCell isEditing={editingKey === 'beneficiary'} value={student.riceSubsidy} onChange={val => handleBeneficiaryChange(index, 'riceSubsidy', val)} /></td>
                    <td className="px-2 py-1"><EditableCell isEditing={editingKey === 'beneficiary'} value={student.decree116} onChange={val => handleBeneficiaryChange(index, 'decree116', val)} /></td>
                    <td className="px-2 py-1"><EditableCell isEditing={editingKey === 'beneficiary'} value={student.decree86} onChange={val => handleBeneficiaryChange(index, 'decree86', val)} /></td>
                    <td className="px-2 py-1"><EditableCell isEditing={editingKey === 'beneficiary'} value={student.expenseSupport} onChange={val => handleBeneficiaryChange(index, 'expenseSupport', val)} /></td>
                    {editingKey === 'beneficiary' && <td className="text-center"><button onClick={() => removeBeneficiary(index)} className="text-slate-400 hover:text-red-600 p-1"><TrashIcon className="w-5 h-5"/></button></td>}
                  </tr>
              ))}
              {handbook.beneficiaryStudents.length === 0 && editingKey !== 'beneficiary' && (
                 <tr><td colSpan={8} className="text-center italic text-slate-500 py-8">Chưa có thông tin.</td></tr>
              )}
            </tbody>
          </table>
          {editingKey === 'beneficiary' && <button onClick={addBeneficiary} className="mt-4 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline"><PlusCircleIcon className="w-5 h-5" />Thêm học sinh</button>}
        </div>
      </Section>
      
       <Section title="5. DANH SÁCH HỌC SINH KHÁ, GIỎI" isEditable={role === 'teacher'} isEditing={editingKey === 'gifted'} onToggleEdit={() => toggleEdit('gifted')}>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border-collapse border border-slate-400 text-sm">
            <thead className="bg-slate-100">
              <tr className="divide-x divide-slate-300">
                <th rowSpan={2} className="p-2 border border-slate-300 align-middle w-12">TT</th>
                <th rowSpan={2} className="p-2 border border-slate-300 align-middle">Họ tên</th>
                <th rowSpan={2} className="p-2 border border-slate-300 align-middle">Đặc điểm cá nhân</th>
                <th rowSpan={2} className="p-2 border border-slate-300 align-middle">Đặc điểm gia đình</th>
                <th colSpan={2} className="p-2 border border-slate-300">Thành tích</th>
                {editingKey === 'gifted' && <th rowSpan={2} className="p-2 border border-slate-300 align-middle w-12"></th>}
              </tr>
              <tr className="divide-x divide-slate-300">
                <th className="p-2 border border-slate-300 font-semibold">HKI</th>
                <th className="p-2 border border-slate-300 font-semibold">HKII</th>
              </tr>
            </thead>
            <tbody>
              {handbook.giftedStudents.map((student, index) => (
                <tr key={index} className="divide-x divide-slate-300">
                  <td className="p-2 border border-slate-300 text-center align-top">{index + 1}</td>
                  <td className="p-1 border border-slate-300 align-top min-w-[180px]">
                    {editingKey === 'gifted' ? (
                      <StudentSelector
                        students={handbook.students}
                        value={student.id}
                        onSelect={id => handleStudentListChange(handbook.giftedStudents, {...student, id}, index, l => onUpdate({...handbook, giftedStudents: l}))}
                        disabledIds={giftedStudentIds}
                      />
                    ) : (
                      <p className="p-1 font-medium text-slate-800">{student.name}</p>
                    )}
                  </td>
                  <td className="p-1 border border-slate-300 align-top min-w-[250px]">
                    <EditableTextareaCell
                      isEditing={editingKey === 'gifted'}
                      value={student.personalTraits}
                      onChange={val => handleStudentListChange(handbook.giftedStudents, {...student, personalTraits: val}, index, l => onUpdate({...handbook, giftedStudents: l}))}
                      placeholder="Đặc điểm cá nhân..."
                      rows={3}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 align-top min-w-[250px]">
                    <EditableTextareaCell
                      isEditing={editingKey === 'gifted'}
                      value={student.familyBackground}
                      onChange={val => handleStudentListChange(handbook.giftedStudents, {...student, familyBackground: val}, index, l => onUpdate({...handbook, giftedStudents: l}))}
                      placeholder="Đặc điểm gia đình..."
                      rows={3}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 align-top min-w-[120px]">
                    <EditableTextareaCell
                      isEditing={editingKey === 'gifted'}
                      value={student.achievements.term1}
                      onChange={val => handleStudentListChange(handbook.giftedStudents, {...student, achievements: {...student.achievements, term1: val}}, index, l => onUpdate({...handbook, giftedStudents: l}))}
                      rows={2}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 align-top min-w-[120px]">
                    <EditableTextareaCell
                      isEditing={editingKey === 'gifted'}
                      value={student.achievements.term2}
                      onChange={val => handleStudentListChange(handbook.giftedStudents, {...student, achievements: {...student.achievements, term2: val}}, index, l => onUpdate({...handbook, giftedStudents: l}))}
                      rows={2}
                    />
                  </td>
                  {editingKey === 'gifted' && (
                    <td className="p-1 border border-slate-300 text-center align-middle">
                      <button onClick={() => removeFromList(handbook.giftedStudents, index, (l) => onUpdate({...handbook, giftedStudents: l}))} className="text-slate-400 hover:text-red-600 p-1">
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {handbook.giftedStudents.length === 0 && (
                <tr>
                  <td colSpan={editingKey === 'gifted' ? 7 : 6} className="text-center italic text-slate-500 py-8">
                    Chưa có thông tin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {editingKey === 'gifted' && (
            <button onClick={() => addToList(handbook.giftedStudents, {id:0, name:'', personalTraits:'', familyBackground:'', achievements: {term1:'', term2:''}}, l => onUpdate({...handbook, giftedStudents: l}))} className="mt-4 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline">
              <PlusCircleIcon className="w-5 h-5"/>
              Thêm HS khá, giỏi
            </button>
          )}
        </div>
       </Section>

       <Section title="6. DANH SÁCH HỌC SINH CÁ BIỆT" isEditable={role === 'teacher'} isEditing={editingKey === 'special'} onToggleEdit={() => toggleEdit('special')}>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border-collapse border border-slate-400 text-sm">
            <thead className="bg-slate-100">
              <tr className="divide-x divide-slate-300">
                <th className="p-2 border border-slate-300 align-middle w-12">TT</th>
                <th className="p-2 border border-slate-300 align-middle">Họ tên</th>
                <th className="p-2 border border-slate-300 align-middle">Đặc điểm cá nhân</th>
                <th className="p-2 border border-slate-300 align-middle">Đặc điểm gia đình</th>
                <th className="p-2 border border-slate-300 align-middle">Biện pháp giáo dục chính</th>
                {editingKey === 'special' && <th className="p-2 border border-slate-300 align-middle w-12"></th>}
              </tr>
            </thead>
            <tbody>
              {handbook.specialStudents.map((student, index) => (
                <tr key={index} className="divide-x divide-slate-300">
                  <td className="p-2 border border-slate-300 text-center align-top">{index + 1}</td>
                  <td className="p-1 border border-slate-300 align-top min-w-[180px]">
                    {editingKey === 'special' ? (
                      <StudentSelector
                        students={handbook.students}
                        value={student.id}
                        onSelect={id => handleStudentListChange(handbook.specialStudents, {...student, id}, index, l => onUpdate({...handbook, specialStudents: l}))}
                        disabledIds={specialStudentIds}
                      />
                    ) : (
                      <p className="p-1 font-medium text-slate-800">{student.name}</p>
                    )}
                  </td>
                  <td className="p-1 border border-slate-300 align-top min-w-[250px]">
                    <EditableTextareaCell
                      isEditing={editingKey === 'special'}
                      value={student.personalTraits}
                      onChange={val => handleStudentListChange(handbook.specialStudents, {...student, personalTraits: val}, index, l => onUpdate({...handbook, specialStudents: l}))}
                      placeholder="Đặc điểm cá nhân..."
                      rows={3}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 align-top min-w-[250px]">
                    <EditableTextareaCell
                      isEditing={editingKey === 'special'}
                      value={student.familyBackground}
                      onChange={val => handleStudentListChange(handbook.specialStudents, {...student, familyBackground: val}, index, l => onUpdate({...handbook, specialStudents: l}))}
                      placeholder="Đặc điểm gia đình..."
                      rows={3}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 align-top min-w-[250px]">
                    <EditableTextareaCell
                      isEditing={editingKey === 'special'}
                      value={student.educationalMeasures}
                      onChange={val => handleStudentListChange(handbook.specialStudents, {...student, educationalMeasures: val}, index, l => onUpdate({...handbook, specialStudents: l}))}
                      placeholder="Biện pháp giáo dục..."
                      rows={3}
                    />
                  </td>
                  {editingKey === 'special' && (
                    <td className="p-1 border border-slate-300 text-center align-middle">
                      <button onClick={() => removeFromList(handbook.specialStudents, index, (l) => onUpdate({...handbook, specialStudents: l}))} className="text-slate-400 hover:text-red-600 p-1">
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {handbook.specialStudents.length === 0 && (
                <tr>
                  <td colSpan={editingKey === 'special' ? 6 : 5} className="text-center italic text-slate-500 py-8">
                    Chưa có thông tin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {editingKey === 'special' && (
            <button onClick={() => addToList(handbook.specialStudents, {id:0, name:'', personalTraits:'', familyBackground:'', educationalMeasures:''}, l => onUpdate({...handbook, specialStudents: l}))} className="mt-4 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline">
              <PlusCircleIcon className="w-5 h-5"/>
              Thêm HS cá biệt
            </button>
          )}
        </div>
       </Section>

       <Section title="7. THEO DÕI MỌI MẶT TỪNG HỌC SINH" isEditable={role === 'teacher'} isEditing={editingKey === 'individual'} onToggleEdit={() => toggleEdit('individual')}>
        <div className="space-y-4">
          {handbook.individualMonitoring.map((item, index) => (
            <div key={index} className="p-3 border rounded-lg bg-slate-50/50 relative">
               {editingKey === 'individual' && <button onClick={() => removeFromList(handbook.individualMonitoring, index, (l) => onUpdate({...handbook, individualMonitoring: l}))} className="absolute top-1 right-1 text-slate-400 hover:text-red-600 p-1"><TrashIcon className="w-4 h-4"/></button>}
              <div className="font-semibold mb-2">
                 {editingKey === 'individual' ? <StudentSelector students={handbook.students} value={item.studentId} onSelect={id => handleStudentListChange(handbook.individualMonitoring, {...item, studentId: id}, index, l => onUpdate({...handbook, individualMonitoring: l}))} disabledIds={individualMonitoringIds}/> : item.studentName}
              </div>
              <textarea 
                disabled={editingKey !== 'individual'} 
                value={item.notes} 
                onChange={e => handleStudentListChange(handbook.individualMonitoring, {...item, notes: e.target.value}, index, l => onUpdate({...handbook, individualMonitoring: l}))} 
                placeholder="Ghi chú theo dõi..." 
                className="w-full text-sm p-2 border rounded disabled:bg-transparent disabled:border-none min-h-[80px] whitespace-pre-wrap" />
            </div>
          ))}
          {editingKey === 'individual' && <button onClick={() => addToList(handbook.individualMonitoring, {studentId:0, studentName:'', notes:''}, l => onUpdate({...handbook, individualMonitoring: l}))} className="mt-2 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline"><PlusCircleIcon className="w-5 h-5"/>Thêm ghi chú</button>}
        </div>
      </Section>
    </div>
  );
};

export default StudentMonitoringSection;