import React, { useState } from 'react';
import { Handbook, YearPlan, YearPlanSection, ClassSituationTimePoint, MonthlyPlan, WeeklyReview, UserRole } from '../../types';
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


const EditableField: React.FC<{ isEditing: boolean, value: string | number, onChange: (value: any) => void, type?: 'text' | 'number' | 'textarea', placeholder?: string, className?: string }> = ({ isEditing, value, onChange, type = 'text', placeholder, className = '' }) => {
    const commonClasses = `w-full p-2 border rounded-md bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none text-sm ${className}`;
    if (isEditing) {
        if (type === 'textarea') {
            return <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${commonClasses} h-24 bg-slate-50`} />;
        }
        return <input type={type} value={value} min={type === 'number' ? 0 : undefined} onChange={e => onChange(type === 'number' ? (e.target.valueAsNumber || 0) : e.target.value)} placeholder={placeholder} className={`${commonClasses} bg-slate-50`} />;
    }
    const displayValue = value || (placeholder || 'Chưa có thông tin');
    return <p className={`text-slate-700 whitespace-pre-wrap p-2 ${!value ? 'italic text-slate-400' : ''}`}>{displayValue}</p>;
};

const MonthlyPlanItem: React.FC<{
  monthPlan: MonthlyPlan;
  index: number;
  onUpdateMonth: (index: number, updatedData: Partial<MonthlyPlan>) => void;
  role: UserRole;
}> = ({ monthPlan, index, onUpdateMonth, role }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [editedPlan, setEditedPlan] = useState(monthPlan.plan);
  const [editedReviews, setEditedReviews] = useState<WeeklyReview[]>(() => JSON.parse(JSON.stringify(monthPlan.weeklyReviews)));


  const handleToggleEdit = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (isEditing) {
      onUpdateMonth(index, { plan: editedPlan, weeklyReviews: editedReviews });
    } else {
      setEditedPlan(monthPlan.plan);
      setEditedReviews(JSON.parse(JSON.stringify(monthPlan.weeklyReviews)));
    }
    setIsEditing(!isEditing);
  };

  const handleReviewChange = (weekIndex: number, field: keyof Omit<WeeklyReview, 'week'>, value: string | number) => {
    const newReviews = [...editedReviews];
    (newReviews[weekIndex] as any)[field] = value;
    setEditedReviews(newReviews);
  };

  const reviewFields: { key: keyof Omit<WeeklyReview, 'week' | 'classRating'>, label: string }[] = [
    { key: 'late', label: 'Số học sinh đi muộn' },
    { key: 'poorPerformance', label: 'Số bị dưới 5,0 hoặc nhận xét loại: yếu, kém' },
    { key: 'goodDeeds', label: 'Số điểm tốt' },
    { key: 'praised', label: 'HS được khen' },
    { key: 'critiques', label: 'HS bị phê bình' },
    { key: 'goodSelfManagementPeriods', label: 'Số tiết tự quản tốt' },
  ];

  const classRatingField = { key: 'classRating' as const, label: 'Xếp loại cả lớp' };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div 
        className="w-full flex justify-between items-center text-left bg-sky-50 px-6 py-3 transition-colors"
      >
        <div 
          onClick={() => setIsOpen(!isOpen)} 
          className="flex-1 cursor-pointer group"
        >
            <h3 className="text-lg font-bold text-sky-800 group-hover:text-sky-900 transition-colors">
              Kế hoạch Tháng {monthPlan.month}/{monthPlan.year}
            </h3>
        </div>
        <div className="flex items-center gap-4 pl-4">
            {role === 'teacher' && (
              <button
                  onClick={handleToggleEdit}
                  className={`flex items-center justify-center gap-2 w-28 px-3 py-1.5 rounded-md font-semibold text-xs transition-colors ${
                      isEditing 
                      ? 'bg-green-500 hover:bg-green-600 text-white' 
                      : 'bg-white text-sky-700 hover:bg-slate-100 shadow-sm border border-slate-200'
                  }`}
              >
                  {isEditing ? <SaveIcon className="w-4 h-4" /> : <EditIcon className="w-4 h-4" />}
                  <span>{isEditing ? 'Lưu' : 'Chỉnh sửa'}</span>
              </button>
            )}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-900"
                aria-expanded={isOpen}
            >
                <span>{isOpen ? 'Thu gọn' : 'Mở rộng'}</span>
                <ChevronDownIcon className={`w-5 h-5 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
        </div>
      </div>
      <div className={`transition-all duration-500 ease-in-out grid ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
            <div className="p-6">
                <h4 className="text-center font-bold text-slate-800 text-base uppercase mb-4">
                    Kế hoạch tháng {monthPlan.month} và nội dung sinh hoạt tuần
                </h4>

                <div className="border border-slate-400 p-4 mb-6">
                    {isEditing ? (
                        <textarea
                            value={editedPlan}
                            onChange={e => setEditedPlan(e.target.value)}
                            className="w-full p-2 border border-slate-300 rounded-md h-32 bg-slate-50 focus:ring-1 focus:ring-sky-500 focus:outline-none text-slate-700 text-sm"
                            placeholder="Nhập kế hoạch tháng..."
                        />
                    ) : (
                        <div className="text-slate-700 text-sm whitespace-pre-wrap min-h-[5rem]">
                            {monthPlan.plan.trim() ? monthPlan.plan : <p className="italic text-slate-400">Chưa có kế hoạch</p>}
                        </div>
                    )}
                </div>

                <h4 className="text-center font-bold text-slate-800 text-base uppercase mb-4">
                    Sơ kết hàng tuần
                </h4>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-400 text-sm">
                        <thead>
                            <tr className="bg-slate-100">
                                <th className="border border-slate-300 p-2 w-1/3">Nội dung</th>
                                {[1, 2, 3, 4].map(week => <th key={week} className="border border-slate-300 p-2 font-semibold">Tuần {week}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {reviewFields.map(field => (
                                <tr key={field.key}>
                                    <td className="border border-slate-300 p-2 font-semibold">{field.label}</td>
                                    {editedReviews.map((review, weekIndex) => (
                                        <td key={weekIndex} className="border border-slate-300 p-1">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    value={(review[field.key] as number) || ''}
                                                    onChange={e => handleReviewChange(weekIndex, field.key, e.target.valueAsNumber || 0)}
                                                    className="w-full text-center bg-slate-50 border-slate-200 rounded p-1 focus:outline-none focus:ring-1 focus:ring-sky-500"
                                                />
                                            ) : (
                                                <span className="block text-center">{review[field.key]}</span>
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                            <tr>
                                <td className="border border-slate-300 p-2 font-semibold">{classRatingField.label}</td>
                                {editedReviews.map((review, weekIndex) => (
                                    <td key={weekIndex} className="border border-slate-300 p-1">
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={review[classRatingField.key]}
                                                onChange={e => handleReviewChange(weekIndex, classRatingField.key, e.target.value)}
                                                className="w-full text-center bg-slate-50 border-slate-200 rounded p-1 focus:outline-none focus:ring-1 focus:ring-sky-500"
                                            />
                                        ) : (
                                            <span className="block text-center">{review[classRatingField.key]}</span>
                                        )}
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};


const EducationalPlanSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);

  const toggleEdit = (key: string) => {
    setEditingKey(prevKey => (prevKey === key ? null : key));
  };

  const handleMonthUpdate = (index: number, updatedData: Partial<MonthlyPlan>) => {
    const newPlans = [...handbook.monthlyPlans];
    newPlans[index] = { ...newPlans[index], ...updatedData };
    onUpdate({ ...handbook, monthlyPlans: newPlans });
  };


  const handleCharacteristicsChange = (field: keyof Handbook['classCharacteristics'], value: string) => {
    onUpdate({
      ...handbook,
      classCharacteristics: {
        ...handbook.classCharacteristics,
        [field]: value,
      },
    });
  };

  const handleYearPlanChange = (section: keyof YearPlan, field: keyof YearPlanSection, value: string) => {
    onUpdate({
        ...handbook,
        yearPlan: {
            ...handbook.yearPlan,
            [section]: {
                ...handbook.yearPlan[section],
                [field]: value,
            },
        },
    });
  };

  const handleSituationByTimeChange = (index: number, field: keyof Omit<ClassSituationTimePoint, 'time' | 'familyChars'>, value: string) => {
    const updatedSituation = handbook.classSituationByTime.map((item, i) => {
        if (i === index) {
            return { ...item, [field]: value };
        }
        return item;
    });
    onUpdate({ ...handbook, classSituationByTime: updatedSituation });
  };

  const handleFamilyCharChange = (index: number, field: keyof ClassSituationTimePoint['familyChars'], value: string) => {
      const updatedSituation = handbook.classSituationByTime.map((item, i) => {
          if (i === index) {
              return {
                  ...item,
                  familyChars: {
                      ...item.familyChars,
                      [field]: value
                  }
              };
          }
          return item;
      });
      onUpdate({ ...handbook, classSituationByTime: updatedSituation });
  };
  
  const yearPlanConfig: { key: keyof YearPlan; label: string }[] = [
    { key: 'conduct', label: 'Hạnh kiểm' },
    { key: 'academics', label: 'Học tập' },
    { key: 'careerEducation', label: 'Giáo dục hướng nghiệp' },
    { key: 'lifeSkillsEducation', label: 'Giáo dục ngoài giờ lên lớp, Giáo dục kỹ năng sống' },
  ];

  const EditableCell: React.FC<{isEditing: boolean, value: string | number, onChange: (value: string) => void, isNote?: boolean}> = ({ isEditing, value, onChange, isNote = false }) => {
      const commonClasses = "w-full bg-transparent p-1 focus:outline-none focus:ring-1 focus:ring-sky-500 rounded";
      if (isEditing) {
          return (
              <input 
                  type="text"
                  value={value}
                  onChange={e => onChange(e.target.value)}
                  className={`${commonClasses} ${isNote ? 'text-left' : 'text-center'} border border-slate-300 bg-white`}
              />
          );
      }
      return <span className={`text-slate-700 px-1 ${!value && 'italic text-slate-400'}`}>{value || ''}</span>;
  };

  return (
    <div className="printable-section">
      <Section title="1. Đặc điểm tình hình lớp" isEditable={role === 'teacher'} isEditing={editingKey === 'characteristics'} onToggleEdit={() => toggleEdit('characteristics')}>
        <div className="space-y-6">
            <div>
                <h3 className="text-md font-bold text-slate-700 mb-3 text-center uppercase">Tình hình lớp: Số lượng</h3>
                 <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse border border-slate-400 text-sm">
                        <thead className="bg-slate-100 text-center font-semibold text-slate-600">
                           <tr>
                                <th rowSpan={2} className="border border-slate-300 p-2 align-middle">Thời điểm</th>
                                <th rowSpan={2} className="border border-slate-300 p-2 align-middle">Tổng số</th>
                                <th rowSpan={2} className="border border-slate-300 p-2 align-middle">Nữ</th>
                                <th rowSpan={2} className="border border-slate-300 p-2 align-middle">Đoàn viên</th>
                                <th rowSpan={2} className="border border-slate-300 p-2 align-middle">Lưu ban</th>
                                <th rowSpan={2} className="border border-slate-300 p-2 align-middle">Trái tuyến</th>
                                <th colSpan={6} className="border border-slate-300 p-2">Đặc điểm gia đình</th>
                                <th rowSpan={2} className="border border-slate-300 p-2 align-middle">Ghi chú</th>
                           </tr>
                           <tr>
                               <th className="border border-slate-300 p-2">Con TB</th>
                               <th className="border border-slate-300 p-2">Con LS</th>
                               <th className="border border-slate-300 p-2">Con BB</th>
                               <th className="border border-slate-300 p-2 w-24">Con của người được hưởng chế độ như TB</th>
                               <th className="border border-slate-300 p-2 w-24">Con CĐ có công với CM</th>
                               <th className="border border-slate-300 p-2">Đặc biệt</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-300">
                          {handbook.classSituationByTime.map((row, index) => (
                            <tr key={index} className="divide-x divide-slate-300">
                                <td className="p-2 font-semibold text-slate-700 border border-slate-300 bg-slate-50">{row.time}</td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.total} onChange={val => handleSituationByTimeChange(index, 'total', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.female} onChange={val => handleSituationByTimeChange(index, 'female', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.unionMembers} onChange={val => handleSituationByTimeChange(index, 'unionMembers', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.heldBack} onChange={val => handleSituationByTimeChange(index, 'heldBack', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.outOfZone} onChange={val => handleSituationByTimeChange(index, 'outOfZone', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.familyChars.conTB} onChange={val => handleFamilyCharChange(index, 'conTB', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.familyChars.conLS} onChange={val => handleFamilyCharChange(index, 'conLS', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.familyChars.conBB} onChange={val => handleFamilyCharChange(index, 'conBB', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.familyChars.conCheDoTB} onChange={val => handleFamilyCharChange(index, 'conCheDoTB', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.familyChars.conCoCongCM} onChange={val => handleFamilyCharChange(index, 'conCoCongCM', val)} /></td>
                                <td className="p-1 border border-slate-300 w-16 text-center"><EditableCell isEditing={editingKey === 'characteristics'} value={row.familyChars.dacBiet} onChange={val => handleFamilyCharChange(index, 'dacBiet', val)} /></td>
                                <td className="p-1 border border-slate-300"><EditableCell isEditing={editingKey === 'characteristics'} value={row.notes} onChange={val => handleSituationByTimeChange(index, 'notes', val)} isNote /></td>
                            </tr>
                          ))}
                        </tbody>
                    </table>
                </div>
            </div>
             <div>
                <h3 className="text-md font-bold text-slate-700 mb-2">Đặc điểm của lớp</h3>
                <div className="space-y-4">
                    <div>
                        <label className="font-semibold text-slate-600">Thuận lợi:</label>
                        <EditableField isEditing={editingKey === 'characteristics'} value={handbook.classCharacteristics.advantages} onChange={(val) => handleCharacteristicsChange('advantages', val)} type="textarea" placeholder="Nêu những điểm mạnh của lớp..." />
                    </div>
                    <div>
                        <label className="font-semibold text-slate-600">Khó khăn:</label>
                        <EditableField isEditing={editingKey === 'characteristics'} value={handbook.classCharacteristics.disadvantages} onChange={(val) => handleCharacteristicsChange('disadvantages', val)} type="textarea" placeholder="Nêu những tồn tại, khó khăn của lớp..." />
                    </div>
                </div>
            </div>
        </div>
      </Section>

      <Section title="2. Kế hoạch năm học" isEditable={role === 'teacher'} isEditing={editingKey === 'yearPlan'} onToggleEdit={() => toggleEdit('yearPlan')}>
         <div className="overflow-x-auto">
            <table className="min-w-full bg-white border-collapse border border-slate-300">
                <thead className="bg-slate-100">
                    <tr>
                        <th className="px-4 py-3 text-center text-sm font-bold text-slate-600 uppercase tracking-wider w-1/6 border border-slate-300">Nội dung</th>
                        <th className="px-4 py-3 text-center text-sm font-bold text-slate-600 uppercase tracking-wider w-2/5 border border-slate-300">Chỉ tiêu</th>
                        <th className="px-4 py-3 text-center text-sm font-bold text-slate-600 uppercase tracking-wider w-2/5 border border-slate-300">Biện pháp chính</th>
                    </tr>
                </thead>
                <tbody>
                    {yearPlanConfig.map(item => (
                        <tr key={item.key}>
                            <td className="px-4 py-3 font-semibold text-slate-700 align-top border border-slate-300">{item.label}</td>
                            <td className="px-4 py-3 align-top border border-slate-300">
                                <EditableField 
                                    isEditing={editingKey === 'yearPlan'}
                                    value={handbook.yearPlan[item.key].target} 
                                    onChange={(val) => handleYearPlanChange(item.key, 'target', val)} 
                                    type="textarea" 
                                    placeholder="Nhập chỉ tiêu..." 
                                />
                            </td>
                             <td className="px-4 py-3 align-top border border-slate-300">
                                <EditableField 
                                    isEditing={editingKey === 'yearPlan'}
                                    value={handbook.yearPlan[item.key].measures} 
                                    onChange={(val) => handleYearPlanChange(item.key, 'measures', val)} 
                                    type="textarea" 
                                    placeholder="Nhập biện pháp..." 
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
      </Section>
      
      <Section title="3. KẾ HOẠCH THÁNG & NỘI DUNG SINH HOẠT TUẦN" isEditable={false}>
        <div className="space-y-4">
          {handbook.monthlyPlans.map((monthPlan, index) => (
            <MonthlyPlanItem
              key={`${monthPlan.year}-${monthPlan.month}`}
              index={index}
              monthPlan={monthPlan}
              onUpdateMonth={handleMonthUpdate}
              role={role}
            />
          ))}
        </div>
      </Section>
    </div>
  );
};

export default EducationalPlanSection;