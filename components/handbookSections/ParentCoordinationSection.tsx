import React, { useState } from 'react';
import { Handbook, UserRole } from '../../types';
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
}> = ({ title, children, defaultOpen = true, isEditable = true, isEditing, onToggleEdit }) => {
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

const ParentCoordinationSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleAttendanceChange = (studentId: number, meeting: 'meeting1' | 'meeting2' | 'meeting3' | 'meeting4', checked: boolean) => {
    const updatedAttendance = handbook.parentTeacherCoordination.attendance.map(att =>
      att.studentId === studentId ? { ...att, [meeting]: checked } : att
    );
    onUpdate({
      ...handbook,
      parentTeacherCoordination: {
        ...handbook.parentTeacherCoordination,
        attendance: updatedAttendance,
      },
    });
  };

  const handleNotesChange = (meeting: 'meeting1' | 'meeting2' | 'meeting3' | 'meeting4', notes: string) => {
    onUpdate({
      ...handbook,
      parentTeacherCoordination: {
        ...handbook.parentTeacherCoordination,
        meetingNotes: {
          ...handbook.parentTeacherCoordination.meetingNotes,
          [meeting]: notes,
        },
      },
    });
  };
  
  const meetingHeaders = [
    { key: 'meeting1' as const, label: 'Lần I' },
    { key: 'meeting2' as const, label: 'Lần II' },
    { key: 'meeting3' as const, label: 'Lần III' },
    { key: 'meeting4' as const, label: 'Lần IV' },
  ];

  return (
    <div className="printable-section">
      <Section title="KẾT HỢP VỚI PHỤ HUYNH VÀ GIÁO VIÊN" isEditable={role === 'teacher'} isEditing={isEditing} onToggleEdit={() => setIsEditing(!isEditing)}>
        
        <h3 className="text-md font-bold text-slate-700 mb-4 text-center uppercase">Theo dõi các lần họp Phụ huynh</h3>

        {/* Attendance Table */}
        <div className="overflow-x-auto mb-8">
          <table className="min-w-full border-collapse border border-slate-400 text-sm">
            <thead className="bg-slate-100">
              <tr className="divide-x divide-slate-300 text-slate-600">
                <th className="p-2 border border-slate-300 w-12 font-semibold">STT</th>
                <th className="p-2 border border-slate-300 font-semibold">Họ và tên Phụ huynh (PH)</th>
                {meetingHeaders.map(header => (
                  <th key={header.key} className="p-2 border border-slate-300 font-semibold w-20">{header.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {handbook.students.map((student, index) => {
                const attendance = handbook.parentTeacherCoordination.attendance.find(a => a.studentId === student.id);
                const parentName = student.parents.fatherName || student.parents.motherName || `PH em ${student.name}`;
                return (
                  <tr key={student.id} className="divide-x divide-slate-300 hover:bg-slate-50">
                    <td className="p-2 border border-slate-300 text-center font-medium bg-slate-50">{index + 1}</td>
                    <td className="p-2 border border-slate-300 font-medium text-slate-800">{parentName}</td>
                    {meetingHeaders.map(header => (
                      <td key={header.key} className="p-2 border border-slate-300 text-center align-middle">
                        <input
                          type="checkbox"
                          checked={attendance ? attendance[header.key] : false}
                          onChange={e => handleAttendanceChange(student.id, header.key, e.target.checked)}
                          disabled={!isEditing}
                          className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500 cursor-pointer disabled:cursor-not-allowed"
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Meeting Notes */}
        <h3 className="text-md font-bold text-slate-700 mb-4 text-center uppercase">Nội dung các lần họp</h3>
        <div className="grid md:grid-cols-2 gap-6">
            {meetingHeaders.map(header => (
                <div key={header.key} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <label className="font-bold text-slate-700 block mb-2">Nội dung họp {header.label}</label>
                    {isEditing ? (
                        <textarea
                            value={handbook.parentTeacherCoordination.meetingNotes[header.key]}
                            onChange={e => handleNotesChange(header.key, e.target.value)}
                            className="w-full p-2 text-sm border border-slate-300 rounded-md h-40 focus:outline-none focus:ring-1 focus:ring-sky-500 bg-white"
                            placeholder={`Nội dung cuộc họp ${header.label}...`}
                        />
                    ) : (
                        <div className="text-slate-700 text-sm whitespace-pre-wrap min-h-[10rem] p-2 bg-white rounded-md border border-transparent">
                            {handbook.parentTeacherCoordination.meetingNotes[header.key].trim() ? handbook.parentTeacherCoordination.meetingNotes[header.key] : <p className="italic text-slate-400">Chưa có nội dung</p>}
                        </div>
                    )}
                </div>
            ))}
        </div>
      </Section>
    </div>
  );
};

export default ParentCoordinationSection;