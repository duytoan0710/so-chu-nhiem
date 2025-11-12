import React, { useState } from 'react';
import { Handbook, Student, SubjectTeacher, UserRole } from '../../types';
import { ChevronDownIcon, EditIcon, SaveIcon } from '../icons';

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

const GeneralInfoSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleTeacherChange = (id: number, field: keyof SubjectTeacher, value: any) => {
    const updatedTeachers = handbook.subjectTeachers.map(t => t.id === id ? { ...t, [field]: value } : t);
    onUpdate({ ...handbook, subjectTeachers: updatedTeachers });
  };

  return (
    <div className="printable-section">
      <Section title="1. Danh sách học sinh" isEditable={false} defaultOpen>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['STT', 'Họ tên', 'Ngày sinh', 'Họ tên cha', 'Nghề nghiệp', 'Họ tên mẹ', 'Nghề nghiệp', 'Địa chỉ', 'Liên lạc'].map(h => 
                  <th key={h} className="px-4 py-3 text-left text-sm font-medium text-slate-500 uppercase tracking-wider">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {handbook.students.map((student, idx) => (
                <tr key={student.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{idx + 1}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900">{student.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{student.dob}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{student.parents.fatherName}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{student.parents.fatherJob}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{student.parents.motherName}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{student.parents.motherJob}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{student.address}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{student.contact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section 
        title="2. Danh sách giáo viên bộ môn"
        isEditable={role === 'teacher'}
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing(!isEditing)}
        defaultOpen
      >
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['Bộ môn', 'Họ tên - Địa chỉ', 'Những thay đổi'].map(h => 
                  <th key={h} className="px-4 py-3 text-left text-sm font-medium text-slate-500 uppercase tracking-wider">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {handbook.subjectTeachers.map(teacher => (
                <tr key={teacher.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900">{teacher.subject}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{teacher.name} - {teacher.address}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{isEditing ? <input type="text" value={teacher.changes} onChange={e => handleTeacherChange(teacher.id, 'changes', e.target.value)} className="w-full bg-slate-50 px-2 py-1 border rounded-md focus:outline-none focus:border-sky-500"/> : teacher.changes || 'Không'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
};

export default GeneralInfoSection;