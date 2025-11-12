import React, { useState } from 'react';
import { Handbook, UserRole } from '../../types';
import { EditIcon, SaveIcon } from '../icons';

interface Props {
  handbook: Handbook;
  onUpdate: (handbook: Handbook) => void;
  role: UserRole;
}

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  isEditing?: boolean;
  onToggleEdit?: () => void;
  isEditable?: boolean;
}> = ({ title, children, isEditing, onToggleEdit, isEditable }) => {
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
        </div>
      </div>
      <div className="p-6 sm:p-8">
        {children}
      </div>
    </div>
  );
};

const EditableTextarea: React.FC<{
  isEditing: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}> = ({ isEditing, value, onChange, placeholder }) => {
  if (isEditing) {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-4 text-base border border-slate-300 rounded-md h-40 focus:outline-none focus:ring-1 focus:ring-sky-500 bg-slate-50"
      />
    );
  }
  return (
    <div className="text-slate-700 text-base whitespace-pre-wrap min-h-[10rem] p-4 bg-slate-50/50 rounded-md border border-slate-200">
      {value.trim() ? value : <p className="italic text-slate-400">{placeholder}</p>}
    </div>
  );
};


const EndOfYearSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleUpdate = (field: keyof Handbook['endOfYearActivities'], value: string) => {
    onUpdate({
      ...handbook,
      endOfYearActivities: {
        ...handbook.endOfYearActivities,
        [field]: value,
      },
    });
  };

  return (
    <div className="printable-section">
      <Section
        title="Sơ kết - Tổng kết - Chuẩn bị hè"
        isEditable={role === 'teacher'}
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing(!isEditing)}
      >
        <div className="space-y-10">
          <div>
            <h3 className="text-2xl font-bold text-center text-slate-800 mb-4 tracking-wider">SƠ KẾT HỌC KỲ II</h3>
            <EditableTextarea
              isEditing={isEditing}
              value={handbook.endOfYearActivities.semester2Review}
              onChange={(val) => handleUpdate('semester2Review', val)}
              placeholder="Nhập nội dung sơ kết học kỳ II..."
            />
          </div>

          <hr className="border-t-2 border-dashed border-slate-300 my-8" />

          <div>
            <h3 className="text-2xl font-bold text-center text-slate-800 mb-4 tracking-wider">TỔNG KẾT CẢ NĂM</h3>
             <EditableTextarea
              isEditing={isEditing}
              value={handbook.endOfYearActivities.yearEndSummary}
              onChange={(val) => handleUpdate('yearEndSummary', val)}
              placeholder="Nhập nội dung tổng kết cả năm..."
            />
          </div>

          <hr className="border-t-2 border-dashed border-slate-300 my-8" />
          
          <div>
            <h3 className="text-2xl font-bold text-center text-slate-800 mb-2 tracking-wider">CHUẨN BỊ HOẠT ĐỘNG HÈ</h3>
            <p className="text-center text-slate-500 mb-4">(Nội dung, phân công, thời gian)</p>
            <EditableTextarea
              isEditing={isEditing}
              value={handbook.endOfYearActivities.summerActivityPrep}
              onChange={(val) => handleUpdate('summerActivityPrep', val)}
              placeholder="Nhập nội dung chuẩn bị hoạt động hè..."
            />
          </div>
        </div>
      </Section>
    </div>
  );
};

export default EndOfYearSection;