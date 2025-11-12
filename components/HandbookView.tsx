import React, { useState } from 'react';
import { Handbook, UserRole } from '../types';
import { EditIcon, SaveIcon, PrintIcon, ArrowLeftIcon, InformationCircleIcon, UserGroupIcon, ClipboardDocumentListIcon, ChartBarIcon, DocumentCheckIcon, ChatBubbleLeftRightIcon, CurrencyDollarIcon, CalendarCheckIcon } from './icons';
import GeneralInfoSection from './handbookSections/GeneralInfoSection';
import ClassOrganizationSection from './handbookSections/ClassOrganizationSection';
import EducationalPlanSection from './handbookSections/EducationalPlanSection';
import StudentMonitoringSection from './handbookSections/StudentMonitoringSection';
import ParentCoordinationSection from './handbookSections/ParentCoordinationSection';
import PrincipalReviewSection from './handbookSections/PrincipalReviewSection';
import ClassBudgetSection from './handbookSections/ClassBudgetSection';
import EndOfYearSection from './handbookSections/EndOfYearSection';


interface HandbookViewProps {
  handbook: Handbook;
  onUpdate: (updatedHandbook: Handbook) => void;
  onBack: () => void;
  role: UserRole;
}

type SectionKey = 'info' | 'organization' | 'plan' | 'monitoring' | 'budget' | 'coordination' | 'endOfYear' | 'review';

const HandbookView: React.FC<HandbookViewProps> = ({ handbook, onUpdate, onBack, role }) => {
  const [activeSection, setActiveSection] = useState<SectionKey>('info');
  
  const navItems: { key: SectionKey; label: string; icon: React.FC<any> }[] = [
    { key: 'info', label: 'Thông tin chung', icon: InformationCircleIcon },
    { key: 'organization', label: 'Tổ chức lớp', icon: UserGroupIcon },
    { key: 'plan', label: 'Kế hoạch giáo dục', icon: ClipboardDocumentListIcon },
    { key: 'monitoring', label: 'Theo dõi học sinh', icon: ChartBarIcon },
    { key: 'budget', label: 'Dự toán kinh phí', icon: CurrencyDollarIcon },
    { key: 'coordination', label: 'Phối hợp PH & GV', icon: ChatBubbleLeftRightIcon },
    { key: 'endOfYear', label: 'Tổng kết năm học', icon: CalendarCheckIcon },
    { key: 'review', label: 'Hiệu trưởng ký duyệt', icon: DocumentCheckIcon },
  ];
  
  const renderSection = () => {
    switch(activeSection) {
      case 'info':
        return <GeneralInfoSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      case 'organization':
          return <ClassOrganizationSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      case 'plan':
          return <EducationalPlanSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      case 'monitoring':
          return <StudentMonitoringSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      case 'budget':
          return <ClassBudgetSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      case 'coordination':
          return <ParentCoordinationSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      case 'endOfYear':
          return <EndOfYearSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      case 'review':
          return <PrincipalReviewSection handbook={handbook} onUpdate={onUpdate} role={role} />;
      default:
        return <GeneralInfoSection handbook={handbook} onUpdate={onUpdate} role={role} />;
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col">
        <div className="h-16 flex items-center px-4 border-b border-slate-200">
           <button onClick={onBack} className="flex items-center gap-2 text-slate-600 hover:text-sky-600 transition" aria-label="Back to dashboard">
              <ArrowLeftIcon className="w-5 h-5" />
              <span className="font-semibold">Bảng điều khiển</span>
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map(item => (
            <button 
              key={item.key} 
              onClick={() => setActiveSection(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeSection === item.key 
                ? 'bg-sky-100 text-sky-700' 
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-slate-200">
           <div className="h-16 px-6 flex justify-between items-center">
               <div>
                  <h1 className="text-xl font-bold text-slate-800">Lớp {handbook.className}</h1>
                  <p className="text-sm text-slate-500">Năm học: {handbook.schoolYear} - GVCN: {handbook.teacherName}</p>
               </div>
               <div className="flex items-center gap-2">
                    <button onClick={() => window.print()} className="p-2 text-slate-600 hover:text-sky-600 hover:bg-slate-200 rounded-full transition" aria-label="Print handbook">
                        <PrintIcon className="w-6 h-6" />
                    </button>
                </div>
           </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
            {/* Cover Page (only for printing) */}
            <div className="print-only hidden p-8 text-center mb-8 border-4 border-slate-300">
                <p className="text-lg font-semibold">{handbook.departmentName}</p>
                <p className="text-lg font-bold mb-12">{handbook.schoolName}</p>
                <h1 className="text-5xl font-bold my-16 tracking-wider">SỔ CHỦ NHIỆM</h1>
                <div className="text-left max-w-md mx-auto space-y-4">
                     <p className="text-xl"><strong>Họ tên GVCN:</strong> {handbook.teacherName}</p>
                     <p className="text-xl"><strong>Lớp:</strong> {handbook.className}</p>
                </div>
                <p className="mt-24 text-xl font-semibold">Năm học {handbook.schoolYear}</p>
            </div>
            {renderSection()}
        </main>
      </div>
       <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-only, .printable-section, .printable-section * {
              visibility: visible;
            }
            .print-only {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .printable-section {
               position: absolute;
               left: 0;
               top: 0;
               width: 100%;
               padding: 2rem;
            }
            aside, header {
              display: none;
            }
            main {
              padding: 0 !important;
              overflow: visible !important;
            }
          }
        `}</style>
    </div>
  );
};

export default HandbookView;