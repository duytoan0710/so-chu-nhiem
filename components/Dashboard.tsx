import React, { useMemo, useState, useEffect } from 'react';
import { Handbook, UserRole } from '../types';
import { BookOpenIcon, CreateIcon } from './icons';

interface DashboardProps {
    handbooks: Handbook[];
    role: UserRole;
    setCurrentUserRole: (role: UserRole) => void;
    onSelectHandbook: (id: string) => void;
    onStartCreating: () => void;
}

const HandbookCard: React.FC<{handbook: Handbook, onSelect: (id: string) => void}> = ({ handbook, onSelect }) => (
    <div onClick={() => onSelect(handbook.id)} className="bg-white rounded-xl shadow-md border border-slate-200 hover:shadow-lg hover:border-sky-300 cursor-pointer transition-all duration-300 overflow-hidden flex flex-col">
        <div className="p-6 flex-grow">
            <span className="inline-block bg-sky-100 text-sky-800 text-xs font-bold uppercase tracking-wider rounded-full px-3 py-1">{handbook.schoolYear}</span>
            <h3 className="text-xl font-bold text-slate-800 mt-2">Lớp {handbook.className}</h3>
            <p className="text-slate-500 text-sm mt-1">GVCN: {handbook.teacherName}</p>
        </div>
        <div className="bg-slate-50 px-6 py-3 text-sm font-medium text-sky-700 hover:text-sky-800">
            Xem chi tiết
        </div>
    </div>
);


const Dashboard: React.FC<DashboardProps> = ({ handbooks, role, setCurrentUserRole, onSelectHandbook, onStartCreating }) => {
    const [selectedYear, setSelectedYear] = useState<string | null>(null);

    const availableYears = useMemo(() => {
        if (role === 'teacher') return [];
        const years = [...new Set(handbooks.map(hb => hb.schoolYear))];
        // FIX: Add explicit string types to the sort method's callback parameters to resolve an issue where TypeScript inferred them as 'unknown'.
        return years.sort((a: string, b: string) => b.localeCompare(a)); // Sắp xếp giảm dần, năm mới nhất lên đầu
    }, [handbooks, role]);

    useEffect(() => {
        if (role !== 'teacher' && availableYears.length > 0 && !selectedYear) {
            setSelectedYear(availableYears[0]);
        }
    }, [availableYears, role, selectedYear]);
    
    const handbooksByGrade = useMemo(() => {
        if (role === 'teacher' || !selectedYear) return {};

        const handbooksForSelectedYear = handbooks.filter(hb => hb.schoolYear === selectedYear);
        
        return handbooksForSelectedYear.reduce((acc, handbook) => {
            const gradeMatch = handbook.className.match(/^(\d+)/);
            const grade = gradeMatch ? gradeMatch[1] : 'Khác';
            if (!acc[grade]) {
                acc[grade] = [];
            }
            acc[grade].push(handbook);
            return acc;
        }, {} as Record<string, Handbook[]>);

    }, [handbooks, role, selectedYear]);

    const renderTeacherView = () => (
        <>
            {handbooks.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-200">
                    <h2 className="text-2xl font-semibold text-slate-700">Chưa có Sổ Chủ Nhiệm nào</h2>
                    <p className="text-slate-500 mt-2 mb-6">Hãy bắt đầu bằng cách tạo một sổ mới cho lớp bạn chủ nhiệm.</p>
                    <button
                        onClick={onStartCreating}
                        className="flex items-center mx-auto justify-center gap-2 px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 transition-transform transform hover:scale-105"
                    >
                        <CreateIcon className="w-5 h-5" />
                        <span>Tạo Sổ Chủ Nhiệm đầu tiên</span>
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {handbooks.map(hb => (
                        <HandbookCard key={hb.id} handbook={hb} onSelect={onSelectHandbook} />
                    ))}
                </div>
            )}
        </>
    );

    const renderPrincipalView = () => {
        if (!selectedYear || Object.keys(handbooksByGrade).length === 0) {
            return (
                 <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-200">
                    <h2 className="text-2xl font-semibold text-slate-700">Chưa có dữ liệu Sổ Chủ Nhiệm</h2>
                    <p className="text-slate-500 mt-2">{selectedYear ? `Không có dữ liệu cho năm học ${selectedYear}.` : 'Hệ thống chưa ghi nhận sổ chủ nhiệm nào.'}</p>
                </div>
            )
        }
        
        return (
            <div>
                 <div className="flex items-baseline gap-4 mb-6 border-b-2 border-sky-500 pb-2">
                    <label htmlFor="school-year-select" className="text-2xl font-bold text-slate-700">
                        NĂM HỌC:
                    </label>
                    <select
                        id="school-year-select"
                        value={selectedYear || ''}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="appearance-none bg-transparent text-2xl font-bold text-slate-700 focus:outline-none cursor-pointer"
                        aria-label="Chọn năm học"
                    >
                        {availableYears.map(year => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="space-y-8">
                    {Object.keys(handbooksByGrade).sort((a, b) => a.localeCompare(b)).map(grade => (
                        <div key={grade}>
                            <h3 className="text-xl font-semibold text-slate-600 mb-4">KHỐI {grade}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {handbooksByGrade[grade].map(hb => (
                                    <HandbookCard key={hb.id} handbook={hb} onSelect={onSelectHandbook} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
            <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <BookOpenIcon className="w-8 h-8 text-sky-600" />
                        <div>
                            <h1 className="text-xl font-bold">Sổ Chủ Nhiệm</h1>
                            <p className="text-sm text-slate-500">Bảng điều khiển</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-4">
                        <div className="flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg">
                            {(['teacher', 'principal', 'clerk'] as const).map(r => {
                                const label = r === 'teacher' ? 'Giáo viên' : r === 'principal' ? 'Hiệu trưởng' : 'Văn thư';
                                return (
                                    <button
                                        key={r}
                                        onClick={() => setCurrentUserRole(r)}
                                        className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 ${
                                            role === r
                                                ? 'bg-white text-sky-700 shadow-sm'
                                                : 'text-slate-500 hover:bg-white/60'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                        {role === 'teacher' && (
                            <button
                                onClick={onStartCreating}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 transition-transform transform hover:scale-105"
                            >
                                <CreateIcon className="w-5 h-5" />
                                <span>Tạo Sổ Mới</span>
                            </button>
                        )}
                    </div>
                </div>
            </header>
            <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {role === 'teacher' ? renderTeacherView() : renderPrincipalView()}
            </main>
        </div>
    );
};

export default Dashboard;