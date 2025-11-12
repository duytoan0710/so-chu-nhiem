import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Handbook, ClassOfficer, ParentRepresentative, StudentStatsByLocation, Student, UserRole } from '../../types';
import { TrashIcon, PlusCircleIcon, XIcon, SearchIcon, ChevronDownIcon, EditIcon, SaveIcon } from '../icons';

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

const SeatingChart: React.FC<{ handbook: Handbook; isEditing: boolean; onUpdate: (updatedHandbook: Handbook) => void;}> = ({ handbook, isEditing, onUpdate }) => {
    const [popoverState, setPopoverState] = useState<{ open: boolean; rowIndex: number; colIndex: number; target: HTMLElement | null }>({ open: false, rowIndex: 0, colIndex: 0, target: null });
    const [searchTerm, setSearchTerm] = useState('');
    const popoverRef = useRef<HTMLDivElement>(null);

    const assignedStudentIds = useMemo(() => {
        const ids = new Set<number>();
        handbook.classLayout.desks.flat().forEach(desk => {
            if (desk.studentId !== null) ids.add(desk.studentId);
        });
        return ids;
    }, [handbook.classLayout.desks]);

    const unassignedStudents = useMemo(() => {
        return handbook.students
            .filter(student => !assignedStudentIds.has(student.id))
            .filter(student => student.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [handbook.students, assignedStudentIds, searchTerm]);

    const studentMap = useMemo(() => {
        return new Map(handbook.students.map(s => [s.id, s]));
    }, [handbook.students]);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node) && popoverState.target && !popoverState.target.contains(event.target as Node)) {
                setPopoverState(prev => ({ ...prev, open: false }));
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [popoverState.target]);

    const handleDeskClick = (rowIndex: number, colIndex: number, event: React.MouseEvent<HTMLButtonElement>) => {
        if (!isEditing || handbook.classLayout.desks[rowIndex][colIndex].studentId !== null) return;
        setSearchTerm('');
        
        setPopoverState({ 
            open: true, 
            rowIndex, 
            colIndex, 
            target: event.currentTarget 
        });
    };

    const handleSelectStudent = (studentId: number) => {
        const { rowIndex, colIndex } = popoverState;
        const newDesks = handbook.classLayout.desks.map(row => row.map(desk => ({...desk})));
        newDesks[rowIndex][colIndex].studentId = studentId;
        onUpdate({ ...handbook, classLayout: { ...handbook.classLayout, desks: newDesks } });
        setPopoverState({ ...popoverState, open: false });
    };

    const handleUnassignStudent = (rowIndex: number, colIndex: number) => {
        if (!isEditing) return;
        const newDesks = handbook.classLayout.desks.map(row => row.map(desk => ({...desk})));
        newDesks[rowIndex][colIndex].studentId = null;
        onUpdate({ ...handbook, classLayout: { ...handbook.classLayout, desks: newDesks } });
    };

    const getPopoverStyle = (): React.CSSProperties => {
        if (!popoverState.target) return { display: 'none' };
        const rect = popoverState.target.getBoundingClientRect();
        return {
            position: 'fixed',
            top: `${rect.bottom + window.scrollY}px`,
            left: `${rect.left + window.scrollX}px`,
            zIndex: 50,
        };
    };
    
    const handleGroupChange = (colIndex: number, groupId: number | null) => {
        const columnGroups = [...(handbook.classLayout.columnGroups || Array(handbook.classLayout.cols).fill(null))];
        columnGroups[colIndex] = groupId;
        onUpdate({
            ...handbook,
            classLayout: { ...handbook.classLayout, columnGroups }
        });
    };

    const renderGroupSelector = (colIndex: number) => {
        const columnGroups = handbook.classLayout.columnGroups || Array(handbook.classLayout.cols).fill(null);
        const selectedGroup = columnGroups[colIndex];

        if (isEditing) {
            const assignedGroupsInOtherColumns = columnGroups.filter((groupId, index) => groupId !== null && index !== colIndex);
            const availableGroups = handbook.studentGroups.filter(group => !assignedGroupsInOtherColumns.includes(group.id));

            return (
                <div className="relative">
                    <select
                        value={selectedGroup ?? ''}
                        onChange={e => handleGroupChange(colIndex, e.target.value ? parseInt(e.target.value, 10) : null)}
                        className="w-full appearance-none bg-white border border-slate-300 rounded-md py-2 px-3 text-center font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 transition cursor-pointer"
                    >
                        <option value="">-- CHỌN TỔ --</option>
                        {availableGroups.map(group => (
                            <option key={group.id} value={group.id}>{group.name.toUpperCase()}</option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                </div>
            );
        }

        const groupName = selectedGroup 
            ? (handbook.studentGroups.find(g => g.id === selectedGroup)?.name || `Tổ ${selectedGroup}`).toUpperCase()
            : '\u00A0'; // non-breaking space for layout

        return (
            <div className="h-10 flex items-center justify-center bg-slate-100 rounded-md border border-slate-200">
                <p className="font-bold text-slate-600">{groupName}</p>
            </div>
        );
    };

    const renderDesk = (rowIndex: number, colIndex: number) => {
        const desk = handbook.classLayout.desks[rowIndex][colIndex];
        const student = desk.studentId ? studentMap.get(desk.studentId) : null;
        
        const deskContent = (
             <div className={`h-12 flex items-center justify-center p-1 text-center border border-black transition-all duration-200 relative ${
                isEditing && !student ? 'bg-gray-100 hover:bg-sky-100 cursor-pointer' : 'bg-white'
            }`}>
                 {student ? (
                    <>
                        <span className="text-sm font-medium text-black">{student.name}</span>
                        {isEditing && (
                            <button onClick={() => handleUnassignStudent(rowIndex, colIndex)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-700 transition opacity-75 hover:opacity-100">
                                <XIcon className="w-3 h-3"/>
                            </button>
                        )}
                    </>
                ) : null}
            </div>
        );

        return (
            <div key={`${rowIndex}-${colIndex}`}>
                {isEditing && !student ? (
                    <button onClick={(e) => handleDeskClick(rowIndex, colIndex, e)} className="w-full h-full">
                        {deskContent}
                    </button>
                ) : (
                    deskContent
                )}
            </div>
        );
    };

    return (
        <div className="relative font-serif">
          <div className="flex flex-col items-center p-4">
            <div className="w-full flex justify-start items-center mb-6 relative h-16">
                <div className="absolute left-0 p-1 border-2 border-black">
                    <div className="px-6 py-2 border border-black bg-white">
                        <p className="font-bold text-black tracking-widest">BÀN GIÁO VIÊN</p>
                    </div>
                </div>
            </div>
              
            <div className="w-full flex gap-x-12">
                {/* Left two columns */}
                <div className="flex-1 flex flex-col gap-y-2">
                    <div className="grid grid-cols-2 gap-2">
                        {renderGroupSelector(0)}
                        {renderGroupSelector(1)}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {handbook.classLayout.desks.map((_, rowIndex) => (
                            <React.Fragment key={`left-row-${rowIndex}`}>
                                {renderDesk(rowIndex, 0)}
                                {renderDesk(rowIndex, 1)}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
                {/* Right two columns */}
                <div className="flex-1 flex flex-col gap-y-2">
                    <div className="grid grid-cols-2 gap-2">
                        {renderGroupSelector(2)}
                        {renderGroupSelector(3)}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {handbook.classLayout.desks.map((_, rowIndex) => (
                            <React.Fragment key={`right-row-${rowIndex}`}>
                                {renderDesk(rowIndex, 2)}
                                {renderDesk(rowIndex, 3)}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>
          </div>

          {isEditing && popoverState.open && (
              <div ref={popoverRef} style={getPopoverStyle()} className="w-64 bg-white rounded-lg shadow-2xl border border-slate-300 overflow-hidden">
                  <div className="p-2 border-b border-slate-200">
                      <div className="relative">
                          <SearchIcon className="w-4 h-4 absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400" />
                          <input 
                              type="text"
                              placeholder="Tìm học sinh..."
                              value={searchTerm}
                              onChange={e => setSearchTerm(e.target.value)}
                              className="w-full pl-8 pr-2 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500"
                          />
                      </div>
                  </div>
                  <ul className="max-h-60 overflow-y-auto">
                      {unassignedStudents.length > 0 ? unassignedStudents.map(student => (
                          <li key={student.id}>
                              <button onClick={() => handleSelectStudent(student.id)} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-sky-100 transition">
                                  {student.name}
                              </button>
                          </li>
                      )) : (
                          <li className="px-3 py-4 text-sm text-center text-slate-500 italic">Không có học sinh nào.</li>
                      )}
                  </ul>
              </div>
          )}
        </div>
    );
};


const ClassOrganizationSection: React.FC<Props> = ({ handbook, onUpdate, role }) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);

  const toggleEdit = (key: string) => {
    setEditingKey(prevKey => (prevKey === key ? null : key));
  };

  const [studentPickerState, setStudentPickerState] = useState<{ open: boolean, index: number, target: HTMLElement | null, searchTerm: string }>({ open: false, index: -1, target: null, searchTerm: '' });
  const studentPickerRef = useRef<HTMLDivElement>(null);

  const CLASS_OFFICER_ROLES = useMemo(() => [
      'Lớp trưởng', 'P. Học tập', 'Bí thư', 'P. Lao động', 'Thủ quỹ', 
      'Tổ trưởng tổ 1', 'Tổ trưởng tổ 2', 'Tổ trưởng tổ 3', 'Tổ trưởng tổ 4'
  ], []);

  const assignedRoles = useMemo(() => 
      new Set(handbook.classOfficers.map(o => o.role).filter(Boolean)), 
      [handbook.classOfficers]
  );
  
  const assignedStudentNames = useMemo(() => 
      new Set(handbook.classOfficers.map(o => o.name).filter(Boolean)),
      [handbook.classOfficers]
  );
  
  const availableStudentsForPicker = useMemo(() => {
    if (!studentPickerState.open) return [];
    const currentOfficerName = handbook.classOfficers[studentPickerState.index]?.name || '';
    return handbook.students
        .filter(s => !assignedStudentNames.has(s.name) || s.name === currentOfficerName)
        .filter(s => s.name.toLowerCase().includes(studentPickerState.searchTerm.toLowerCase()));
  }, [handbook.students, assignedStudentNames, studentPickerState, handbook.classOfficers]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (studentPickerRef.current && !studentPickerRef.current.contains(event.target as Node) && studentPickerState.target && !studentPickerState.target.contains(event.target as Node)) {
            setStudentPickerState(prev => ({ ...prev, open: false }));
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [studentPickerState.target]);

  const getStudentPickerPopoverStyle = (): React.CSSProperties => {
    if (!studentPickerState.target) return { display: 'none' };
    const rect = studentPickerState.target.getBoundingClientRect();
    return {
        position: 'fixed',
        top: `${rect.bottom + 4}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        zIndex: 50,
    };
  };

  const handleSelectStudentForOfficer = (studentName: string) => {
    const { index } = studentPickerState;
    handleClassOfficerChange(index, 'name', studentName);
    setStudentPickerState({ open: false, index: -1, target: null, searchTerm: '' });
  };


  const handleClassOfficerChange = (index: number, field: keyof ClassOfficer, value: string) => {
    const updatedOfficers = [...handbook.classOfficers];
    updatedOfficers[index] = { ...updatedOfficers[index], [field]: value };
    onUpdate({ ...handbook, classOfficers: updatedOfficers });
  };

  const addClassOfficer = () => {
    onUpdate({ ...handbook, classOfficers: [...handbook.classOfficers, { role: '', name: '' }] });
  };

  const removeClassOfficer = (index: number) => {
    onUpdate({ ...handbook, classOfficers: handbook.classOfficers.filter((_, i) => i !== index) });
  };

  const handleParentRepChange = (index: number, field: keyof ParentRepresentative, value: string) => {
      const updatedReps = [...handbook.parentRepresentatives];
      updatedReps[index] = { ...updatedReps[index], [field]: value };
      onUpdate({ ...handbook, parentRepresentatives: updatedReps });
  };
  
  const addParentRep = () => {
      onUpdate({ ...handbook, parentRepresentatives: [...handbook.parentRepresentatives, { name: '', role: '', address: '', occupation: ''}] });
  };
  
  const removeParentRep = (index: number) => {
      onUpdate({ ...handbook, parentRepresentatives: handbook.parentRepresentatives.filter((_, i) => i !== index) });
  };
  
  const handleStatsChange = (index: number, field: keyof StudentStatsByLocation, value: string | number) => {
    const updatedStats = [...handbook.studentStatsByLocation];
    const currentStat = { ...updatedStats[index], [field]: value };

    if (field === 'male' || field === 'female') {
        const male = field === 'male' ? Number(value) : Number(currentStat.male);
        const female = field === 'female' ? Number(value) : Number(currentStat.female);
        currentStat.total = male + female;
    }

    updatedStats[index] = currentStat;
    onUpdate({ ...handbook, studentStatsByLocation: updatedStats });
  };
  
  const addStatRow = () => {
      onUpdate({ ...handbook, studentStatsByLocation: [...handbook.studentStatsByLocation, { location: '', male: 0, female: 0, ethnicity: 'Kinh', total: 0 }] });
  };

  const removeStatRow = (index: number) => {
      onUpdate({ ...handbook, studentStatsByLocation: handbook.studentStatsByLocation.filter((_, i) => i !== index) });
  };

  const inputClass = "w-full bg-slate-50 px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-sky-500 text-sm text-black font-medium";
  
  return (
    <div className="printable-section relative">
      <Section title="1. Sơ đồ lớp học" isEditable={role === 'teacher'} isEditing={editingKey === 'chart'} onToggleEdit={() => toggleEdit('chart')}>
          <SeatingChart handbook={handbook} isEditing={editingKey === 'chart' && role === 'teacher'} onUpdate={onUpdate} />
      </Section>

      <Section title="2. Danh sách cán bộ lớp" isEditable={role === 'teacher'} isEditing={editingKey === 'officers'} onToggleEdit={() => toggleEdit('officers')}>
        <div className="space-y-2">
            {handbook.classOfficers.map((officer, index) => (
                editingKey === 'officers' && role === 'teacher' ? (
                    <div key={index} className="flex items-center gap-2">
                        <select
                            value={officer.role}
                            onChange={e => handleClassOfficerChange(index, 'role', e.target.value)}
                            className={`${inputClass} w-1/3 ${!officer.role ? 'text-slate-400 font-normal' : ''}`}
                        >
                            <option value="" disabled>-- Chọn chức vụ --</option>
                            {CLASS_OFFICER_ROLES.map(role => (
                                (!assignedRoles.has(role) || role === officer.role) ?
                                <option key={role} value={role}>{role}</option> : null
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={(e) => setStudentPickerState({ open: true, index, target: e.currentTarget, searchTerm: '' })}
                            className={`${inputClass} w-2/3 text-left ${!officer.name ? 'text-slate-400 font-normal' : ''}`}
                        >
                            {officer.name || '-- Chọn học sinh --'}
                        </button>
                        <button onClick={() => removeClassOfficer(index)} className="text-slate-400 hover:text-red-600 p-1"><TrashIcon className="w-5 h-5"/></button>
                    </div>
                ) : (
                    <div key={officer.role} className="flex justify-between p-2 bg-slate-50 rounded-md text-sm">
                        <span className="font-medium text-slate-600">{officer.role}:</span>
                        <span className="text-slate-800 font-semibold">{officer.name}</span>
                    </div>
                )
            ))}
        </div>
        {editingKey === 'officers' && role === 'teacher' && <button onClick={addClassOfficer} className="mt-4 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline"><PlusCircleIcon className="w-5 h-5" />Thêm cán bộ lớp</button>}
        {editingKey !== 'officers' && handbook.classOfficers.length === 0 && <p className="text-sm text-slate-500 italic">Chưa cập nhật</p>}
      </Section>
      
      {editingKey === 'officers' && role === 'teacher' && studentPickerState.open && (
        <div ref={studentPickerRef} style={getStudentPickerPopoverStyle()} className="bg-white rounded-lg shadow-2xl border border-slate-300 overflow-hidden">
            <div className="p-2 border-b border-slate-200">
                <div className="relative">
                    <SearchIcon className="w-4 h-4 absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400" />
                    <input 
                        type="text"
                        placeholder="Tìm học sinh..."
                        value={studentPickerState.searchTerm}
                        onChange={e => setStudentPickerState(prev => ({ ...prev, searchTerm: e.target.value }))}
                        className="w-full pl-8 pr-2 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500"
                        autoFocus
                    />
                </div>
            </div>
            <ul className="max-h-60 overflow-y-auto">
                {availableStudentsForPicker.length > 0 ? availableStudentsForPicker.map(student => (
                    <li key={student.id}>
                        <button onClick={() => handleSelectStudentForOfficer(student.name)} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-sky-100 transition">
                            {student.name}
                        </button>
                    </li>
                )) : (
                    <li className="px-3 py-4 text-sm text-center text-slate-500 italic">Không tìm thấy học sinh.</li>
                )}
            </ul>
        </div>
      )}

      <Section title="3. Ban đại diện cha mẹ học sinh" isEditable={role === 'teacher'} isEditing={editingKey === 'parents'} onToggleEdit={() => toggleEdit('parents')}>
        <div className="space-y-3">
            {handbook.parentRepresentatives.map((rep, index) => (
            editingKey === 'parents' && role === 'teacher' ? (
                <div key={index} className="p-3 border rounded-lg bg-slate-50/50 space-y-2 relative">
                    <div className="flex gap-2">
                        <input type="text" placeholder="Họ tên" value={rep.name} onChange={e => handleParentRepChange(index, 'name', e.target.value)} className={inputClass} />
                        <input type="text" placeholder="Chức vụ" value={rep.role} onChange={e => handleParentRepChange(index, 'role', e.target.value)} className={inputClass} />
                    </div>
                    <input type="text" placeholder="Địa chỉ" value={rep.address} onChange={e => handleParentRepChange(index, 'address', e.target.value)} className={inputClass} />
                    <input type="text" placeholder="Nghề nghiệp" value={rep.occupation} onChange={e => handleParentRepChange(index, 'occupation', e.target.value)} className={inputClass} />
                        <button onClick={() => removeParentRep(index)} className="absolute top-1 right-1 text-slate-400 hover:text-red-600 p-1"><TrashIcon className="w-5 h-5"/></button>
                </div>
            ) : (
                <div key={rep.name} className="p-2 bg-slate-50 rounded-md text-sm">
                    <p><span className="font-medium text-slate-600">{rep.role}:</span> <span className="font-semibold text-slate-800">{rep.name}</span> ({rep.occupation})</p>
                    <p className="text-xs text-slate-500 mt-1">{rep.address}</p>
                </div>
            )
            ))}
        </div>
        {editingKey === 'parents' && role === 'teacher' && <button onClick={addParentRep} className="mt-4 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline"><PlusCircleIcon className="w-5 h-5" />Thêm đại diện</button>}
        {editingKey !== 'parents' && handbook.parentRepresentatives.length === 0 && <p className="text-sm text-slate-500 italic">Chưa cập nhật</p>}
      </Section>

      <Section title="4. Thống kê học sinh theo xã (TT)" isEditable={role === 'teacher'} isEditing={editingKey === 'stats'} onToggleEdit={() => toggleEdit('stats')}>
         <div className="overflow-x-auto">
          <table className="min-w-full bg-white divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['Địa bàn', 'Nam', 'Nữ', 'Dân tộc', 'Tổng số'].map(h => 
                  <th key={h} className="px-4 py-3 text-left text-sm font-medium text-slate-500 uppercase tracking-wider">{h}</th>)}
                {editingKey === 'stats' && role === 'teacher' && <th className="px-4 py-3"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {handbook.studentStatsByLocation.map((stat, index) => (
                editingKey === 'stats' && role === 'teacher' ? (
                  <tr key={index}>
                    <td className="p-1"><input type="text" value={stat.location} onChange={e => handleStatsChange(index, 'location', e.target.value)} className={inputClass} /></td>
                    <td className="p-1"><input type="number" value={stat.male} onChange={e => handleStatsChange(index, 'male', e.target.valueAsNumber)} className={`${inputClass} w-20`} /></td>
                    <td className="p-1"><input type="number" value={stat.female} onChange={e => handleStatsChange(index, 'female', e.target.valueAsNumber)} className={`${inputClass} w-20`} /></td>
                    <td className="p-1"><input type="text" value={stat.ethnicity} onChange={e => handleStatsChange(index, 'ethnicity', e.target.value)} className={`${inputClass} w-24`} /></td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700">{stat.total}</td>
                    <td className="p-1"><button onClick={() => removeStatRow(index)} className="text-slate-400 hover:text-red-600 p-1"><TrashIcon className="w-5 h-5"/></button></td>
                  </tr>
                ) : (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{stat.location}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{stat.male}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{stat.female}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{stat.ethnicity}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700">{stat.total}</td>
                  </tr>
                )
              ))}
            </tbody>
          </table>
          {editingKey === 'stats' && role === 'teacher' && <button onClick={addStatRow} className="mt-4 flex items-center gap-2 text-sm text-sky-600 font-semibold hover:underline"><PlusCircleIcon className="w-5 h-5" />Thêm địa bàn</button>}
          {editingKey !== 'stats' && handbook.studentStatsByLocation.length === 0 && <p className="text-sm text-slate-500 italic mt-4">Chưa có thống kê.</p>}
        </div>
      </Section>
    </div>
  );
};

export default ClassOrganizationSection;